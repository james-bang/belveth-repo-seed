import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import type {
  CheckContext,
  CheckDiagnostic,
  RenderContext,
  SeedArtifact,
  SeedCheckResult,
  SeedPackage,
} from '../../../core/adoption/src/index.ts';
import { cleanGitEnv, spawnGit } from '../../../util/git/src/index.ts';

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

const VENDOR_LOCAL_STARTER = `# Local Vendored Source Rules

Host-owned third-party vendoring policy. Repo Seed never overwrites this file on upgrade.

## Rules
1. Document every vendored directory under \`vendor/<name>/\` in \`vendor/README.md\` with upstream repository URL, pinned commit/tag, license, and local patch summary.
2. Keep third-party attribution synchronized in root \`NOTICE\` (or \`THIRD_PARTY_NOTICES.md\`).
3. Never run prose rewrites or style-only formatting sweeps inside \`vendor/\`.
`;

/**
 * Verify `vendor/` entries are documented in `vendor/README.md` (or `vendor/AGENTS.md`)
 * and accompanied by root attribution (`NOTICE` or `THIRD_PARTY_NOTICES.md`).
 * Supports `--cached` to inspect the Git index so unstaged docs/NOTICE cannot satisfy pre-commit.
 */
export function checkRescopeVendor(ctx: CheckContext): SeedCheckResult {
  let subdirs: string[];
  let docRel: string | undefined;
  let docText: string | undefined;
  let hasRootNotice: boolean;

  if (ctx.cached) {
    const env = cleanGitEnv(ctx.repoRoot);
    const listed = spawnGit(['-C', ctx.repoRoot, 'ls-files', '-z'], { env });
    if (listed.error || listed.status !== 0) {
      return {
        checkId: 'rescope-vendor',
        status: 'findings',
        filesChecked: 0,
        diagnostics: [
          {
            file: 'vendor',
            line: 1,
            column: 1,
            code: 'vendor/git-index-unavailable',
            message: 'Unable to inspect Git index for --cached rescope-vendor check',
          },
        ],
      };
    }
    const indexPaths = listed.stdout
      .toString('utf8')
      .split('\0')
      .filter(Boolean)
      .map((p) => p.split(sep).join('/'));
    const indexSet = new Set(indexPaths);
    const vendorPaths = indexPaths.filter((p) => p.startsWith('vendor/'));
    if (vendorPaths.length === 0) {
      return {
        checkId: 'rescope-vendor',
        status: 'skipped',
        filesChecked: 0,
        diagnostics: [],
        summary: 'No staged vendor/ entries present',
      };
    }

    const subdirSet = new Set<string>();
    for (const vp of vendorPaths) {
      const rest = vp.slice('vendor/'.length);
      const slash = rest.indexOf('/');
      if (slash > 0) {
        const name = rest.slice(0, slash);
        if (!name.startsWith('.')) subdirSet.add(name);
      }
    }
    subdirs = [...subdirSet].sort();
    docRel = indexSet.has('vendor/README.md')
      ? 'vendor/README.md'
      : indexSet.has('vendor/AGENTS.md')
        ? 'vendor/AGENTS.md'
        : undefined;
    if (docRel) {
      const blob = spawnGit(['-C', ctx.repoRoot, 'show', `:${docRel}`], { env });
      docText = !blob.error && blob.status === 0 ? blob.stdout.toString('utf8') : '';
    }
    hasRootNotice = indexSet.has('NOTICE') || indexSet.has('THIRD_PARTY_NOTICES.md');
  } else {
    const vendorRoot = resolve(ctx.repoRoot, 'vendor');
    if (!existsSync(vendorRoot)) {
      return {
        checkId: 'rescope-vendor',
        status: 'skipped',
        filesChecked: 0,
        diagnostics: [],
        summary: 'No vendor/ directory present',
      };
    }
    subdirs = readdirSync(vendorRoot)
      .filter((name) => !name.startsWith('.'))
      .filter((name) => {
        try {
          return statSync(join(vendorRoot, name)).isDirectory();
        } catch {
          return false;
        }
      })
      .sort();
    docRel = existsSync(join(vendorRoot, 'README.md'))
      ? 'vendor/README.md'
      : existsSync(join(vendorRoot, 'AGENTS.md'))
        ? 'vendor/AGENTS.md'
        : undefined;
    if (docRel) {
      docText = readFileSync(resolve(ctx.repoRoot, docRel), 'utf8');
    }
    hasRootNotice =
      existsSync(resolve(ctx.repoRoot, 'NOTICE')) ||
      existsSync(resolve(ctx.repoRoot, 'THIRD_PARTY_NOTICES.md'));
  }

  const diagnostics: CheckDiagnostic[] = [];
  if (!docRel) {
    diagnostics.push({
      file: 'vendor/README.md',
      line: 1,
      column: 1,
      code: 'vendor/missing-manifest-doc',
      message: `vendor/ directory must include ${ctx.cached ? 'staged ' : ''}README.md (or AGENTS.md) documenting upstream sources and licenses`,
    });
  } else {
    const text = docText ?? '';
    for (const entry of subdirs) {
      const escaped = entry.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const entryRe = new RegExp(`(?:^|[^A-Za-z0-9._-])${escaped}(?=$|[^A-Za-z0-9._-])`);
      if (!entryRe.test(text)) {
        diagnostics.push({
          file: docRel,
          line: 1,
          column: 1,
          code: 'vendor/untracked-entry',
          message: `Vendored directory vendor/${entry}/ is not documented in ${docRel}`,
        });
      }
    }
  }

  if (subdirs.length > 0 && !hasRootNotice) {
    diagnostics.push({
      file: 'NOTICE',
      line: 1,
      column: 1,
      code: 'vendor/missing-notices',
      message: `Repositories with vendored sources must maintain ${ctx.cached ? 'staged ' : ''}root NOTICE or THIRD_PARTY_NOTICES.md`,
    });
  }

  return {
    checkId: 'rescope-vendor',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: subdirs.length + (docRel ? 1 : 0),
    diagnostics,
  };
}

export const releaseVendorPackage: SeedPackage = {
  id: 'release/vendor',
  title: 'Vendored upstream source tracking & notices',
  summary: 'Vendored source rules, rescope-vendor verifier, and pre-commit vendor manifest guard hook.',
  default: false,
  upstreamSyncedSha: SYNCED_SHA,
  render(_ctx: RenderContext): readonly SeedArtifact[] {
    return [
      {
        zone: 'host-owned',
        path: '.agents/local/vendor-rules.md',
        content: VENDOR_LOCAL_STARTER,
      },
    ];
  },
  checks: [{ id: 'rescope-vendor', run: checkRescopeVendor }],
  hooks: [
    {
      id: 'vendor-manifest-pre-commit',
      stage: 'pre-commit',
      name: 'vendor manifest guard',
      alwaysRun: true,
      command: 'repo-seed lint --check rescope-vendor --cached',
      description: 'Verify staged vendor/ entries stay tracked in staged vendor/README.md and NOTICE',
    },
  ],
};
