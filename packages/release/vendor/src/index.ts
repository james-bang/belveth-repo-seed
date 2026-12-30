import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type {
  CheckContext,
  CheckDiagnostic,
  RenderContext,
  SeedArtifact,
  SeedCheckResult,
  SeedPackage,
} from '../../../core/adoption/src/index.ts';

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
 */
export function checkRescopeVendor(ctx: CheckContext): SeedCheckResult {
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

  const subdirs = readdirSync(vendorRoot)
    .filter((name) => !name.startsWith('.'))
    .filter((name) => {
      try {
        return statSync(join(vendorRoot, name)).isDirectory();
      } catch {
        return false;
      }
    })
    .sort();

  const diagnostics: CheckDiagnostic[] = [];
  const docRel = existsSync(join(vendorRoot, 'README.md'))
    ? 'vendor/README.md'
    : existsSync(join(vendorRoot, 'AGENTS.md'))
      ? 'vendor/AGENTS.md'
      : undefined;

  if (!docRel) {
    diagnostics.push({
      file: 'vendor/README.md',
      line: 1,
      column: 1,
      code: 'vendor/missing-manifest-doc',
      message: 'vendor/ directory must include README.md (or AGENTS.md) documenting upstream sources and licenses',
    });
  } else {
    const docText = readFileSync(resolve(ctx.repoRoot, docRel), 'utf8');
    for (const entry of subdirs) {
      const escaped = entry.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const entryRe = new RegExp(`(?:^|[^A-Za-z0-9._-])${escaped}(?=$|[^A-Za-z0-9._-])`);
      if (!entryRe.test(docText)) {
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

  if (
    subdirs.length > 0 &&
    !existsSync(resolve(ctx.repoRoot, 'NOTICE')) &&
    !existsSync(resolve(ctx.repoRoot, 'THIRD_PARTY_NOTICES.md'))
  ) {
    diagnostics.push({
      file: 'NOTICE',
      line: 1,
      column: 1,
      code: 'vendor/missing-notices',
      message: 'Repositories with vendored sources must maintain root NOTICE or THIRD_PARTY_NOTICES.md',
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
      glob: 'vendor/**',
      command: 'repo-seed lint',
      description: 'Verify vendor/ entries stay tracked in vendor/README.md and NOTICE',
    },
  ],
};
