import { existsSync, globSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { parse as parseYaml } from 'yaml';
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

const SEED_TRANSLATE_DOCS_SKILL = `---
name: seed-translate-docs
description: "Translate and synchronize bilingual documentation pairs (.md and .zh.md) while preserving contractual precision, code blocks, links, and sidecar consistency records."
---

# Translating Documentation Pairs

Keep bilingual documentation pairs accurate and synchronized without dropping contractual details. Read host terminology in [.agents/local/i18n-rules.md](../../local/i18n-rules.md).

## Rules
1. Keep every translated file paired beside its source file (\`<name>.md\` and \`<name>.zh.md\`).
2. Never translate code identifiers, CLI flags, file paths, or exact command invocations.
3. Preserve every modality (\`must\`, \`may\`, \`never\`), precondition, default value, and failure mode from the source document.
4. Never edit frozen archived notes under \`.agents/notes/archived/\`.
5. Run \`repo-seed lint\` to verify \`translation-pairing\` and \`markdown-links\` after updating any bilingual pair.
`;

const I18N_LOCAL_STARTER = `# Local Documentation i18n Rules

Host-owned bilingual glossary and pairing rules read by \`seed-translate-docs\`.
Repo Seed never overwrites this file on upgrade.

## Terminology
- List domain terms that should stay in English or use a fixed translation across all \`.zh.md\` files.
`;

const I18N_EXCLUDES = [
  '**/node_modules/**',
  '**/.git/**',
  '.agents/notes/archived/**',
  '**/vendor/**',
] as const;

function isExcludedI18nPath(relPath: string): boolean {
  return (
    relPath.startsWith('.agents/notes/archived/') ||
    relPath.startsWith('vendor/') ||
    relPath.includes('/node_modules/') ||
    relPath.startsWith('node_modules/')
  );
}

/**
 * Verify bilingual `.zh.md` documents and `.i18n.yaml` sidecars stay paired with valid source docs
 * (DSH `verify-translation-pairing.ts` equivalent). Supports `--cached` to validate the Git index
 * rather than untracked working-tree files during pre-commit / pre-merge hooks.
 */
export function checkTranslationPairing(ctx: CheckContext): SeedCheckResult {
  let zhFiles: string[];
  let sidecars: string[];
  let hasPath: (relPath: string) => boolean;
  let readContent: (relPath: string) => string;

  if (ctx.cached) {
    const env = cleanGitEnv(ctx.repoRoot);
    const listed = spawnGit(['-C', ctx.repoRoot, 'ls-files', '-z'], { env });
    if (listed.error || listed.status !== 0) {
      return {
        checkId: 'translation-pairing',
        status: 'findings',
        filesChecked: 0,
        diagnostics: [
          {
            file: '.',
            line: 1,
            column: 1,
            code: 'i18n/git-index-unavailable',
            message: 'Unable to inspect Git index for --cached translation-pairing check',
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
    zhFiles = indexPaths.filter((p) => p.endsWith('.zh.md') && !isExcludedI18nPath(p)).sort();
    sidecars = indexPaths.filter((p) => p.endsWith('.i18n.yaml') && !isExcludedI18nPath(p)).sort();
    hasPath = (rel) => indexSet.has(rel);
    readContent = (rel) => {
      const blob = spawnGit(['-C', ctx.repoRoot, 'show', `:${rel}`], { env });
      if (blob.error || blob.status !== 0) {
        throw new Error(`Unable to read staged blob :${rel}`);
      }
      return blob.stdout.toString('utf8');
    };
  } else {
    zhFiles = globSync(['**/*.zh.md'], { cwd: ctx.repoRoot, exclude: [...I18N_EXCLUDES] })
      .map((m) => m.split(sep).join('/'))
      .sort();
    sidecars = globSync(['**/*.i18n.yaml'], { cwd: ctx.repoRoot, exclude: [...I18N_EXCLUDES] })
      .map((m) => m.split(sep).join('/'))
      .sort();
    hasPath = (rel) => existsSync(resolve(ctx.repoRoot, rel));
    readContent = (rel) => readFileSync(resolve(ctx.repoRoot, rel), 'utf8');
  }

  if (zhFiles.length === 0 && sidecars.length === 0) {
    return {
      checkId: 'translation-pairing',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: 'No bilingual .zh.md or .i18n.yaml files present',
    };
  }

  const diagnostics: CheckDiagnostic[] = [];

  for (const zhRel of zhFiles) {
    const enRel = zhRel.replace(/\.zh\.md$/, '.md');
    if (!hasPath(enRel)) {
      diagnostics.push({
        file: zhRel,
        line: 1,
        column: 1,
        code: 'i18n/orphan-translation',
        message: `Translated document ${zhRel} is missing its ${ctx.cached ? 'staged ' : ''}source counterpart ${enRel}`,
      });
    }
  }

  for (const sidecarRel of sidecars) {
    const base = sidecarRel.replace(/\.i18n\.yaml$/, '');
    const enRel = `${base}.md`;
    const zhRel = `${base}.zh.md`;
    if (!hasPath(enRel)) {
      diagnostics.push({
        file: sidecarRel,
        line: 1,
        column: 1,
        code: 'i18n/missing-source',
        message: `Sidecar ${sidecarRel} references missing ${ctx.cached ? 'staged ' : ''}source document ${enRel}`,
      });
    }
    if (!hasPath(zhRel)) {
      diagnostics.push({
        file: sidecarRel,
        line: 1,
        column: 1,
        code: 'i18n/missing-translation',
        message: `Sidecar ${sidecarRel} references missing ${ctx.cached ? 'staged ' : ''}translated document ${zhRel}`,
      });
    }
    try {
      const parsed: unknown = parseYaml(readContent(sidecarRel));
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        diagnostics.push({
          file: sidecarRel,
          line: 1,
          column: 1,
          code: 'i18n/invalid-sidecar',
          message: `Sidecar ${sidecarRel} must be a non-empty YAML mapping`,
        });
      } else if (Object.keys(parsed as Record<string, unknown>).length === 0) {
        diagnostics.push({
          file: sidecarRel,
          line: 1,
          column: 1,
          code: 'i18n/empty-sidecar',
          message: `Sidecar ${sidecarRel} mapping must not be empty`,
        });
      }
    } catch (error) {
      diagnostics.push({
        file: sidecarRel,
        line: 1,
        column: 1,
        code: 'i18n/invalid-sidecar',
        message: `Malformed YAML in ${sidecarRel}: ${error instanceof Error ? error.message : String(error)}`,
      });
    }
  }

  return {
    checkId: 'translation-pairing',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: zhFiles.length + sidecars.length,
    diagnostics,
  };
}

export const docsI18nPackage: SeedPackage = {
  id: 'docs/i18n',
  title: 'Bilingual documentation pairing & translation skill',
  summary: 'seed-translate-docs skill, translation-pairing check, and pre-commit/pre-merge bilingual hooks.',
  default: false,
  upstreamSyncedSha: SYNCED_SHA,
  render(_ctx: RenderContext): readonly SeedArtifact[] {
    return [
      {
        zone: 'managed',
        path: '.agents/skills/seed-translate-docs/SKILL.md',
        content: SEED_TRANSLATE_DOCS_SKILL,
        localExtension: '.agents/local/i18n-rules.md',
      },
      {
        zone: 'host-owned',
        path: '.agents/local/i18n-rules.md',
        content: I18N_LOCAL_STARTER,
      },
    ];
  },
  checks: [{ id: 'translation-pairing', run: checkTranslationPairing }],
  hooks: [
    {
      id: 'translation-pairing-pre-commit',
      stage: 'pre-commit',
      name: 'translation pairing',
      alwaysRun: true,
      command: 'repo-seed lint --check translation-pairing --cached',
      description: 'Verify staged bilingual documentation pairing (including source deletions) before commit',
    },
    {
      id: 'translation-pairing-pre-merge',
      stage: 'pre-merge-commit',
      name: 'translation pairing',
      alwaysRun: true,
      command: 'repo-seed lint --check translation-pairing --cached',
      description: 'Verify staged bilingual documentation pairing during merge commits',
    },
  ],
};
