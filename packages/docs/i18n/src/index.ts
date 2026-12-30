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

/**
 * Verify bilingual `.zh.md` documents and `.i18n.yaml` sidecars stay paired with valid source docs
 * (DSH `verify-translation-pairing.ts` equivalent).
 */
export function checkTranslationPairing(ctx: CheckContext): SeedCheckResult {
  const zhFiles = globSync(['**/*.zh.md'], { cwd: ctx.repoRoot, exclude: [...I18N_EXCLUDES] })
    .map((m) => m.split(sep).join('/'))
    .sort();
  const sidecars = globSync(['**/*.i18n.yaml'], { cwd: ctx.repoRoot, exclude: [...I18N_EXCLUDES] })
    .map((m) => m.split(sep).join('/'))
    .sort();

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
    if (!existsSync(resolve(ctx.repoRoot, enRel))) {
      diagnostics.push({
        file: zhRel,
        line: 1,
        column: 1,
        code: 'i18n/orphan-translation',
        message: `Translated document ${zhRel} is missing its source counterpart ${enRel}`,
      });
    }
  }

  for (const sidecarRel of sidecars) {
    const base = sidecarRel.replace(/\.i18n\.yaml$/, '');
    const enRel = `${base}.md`;
    const zhRel = `${base}.zh.md`;
    if (!existsSync(resolve(ctx.repoRoot, enRel))) {
      diagnostics.push({
        file: sidecarRel,
        line: 1,
        column: 1,
        code: 'i18n/missing-source',
        message: `Sidecar ${sidecarRel} references missing source document ${enRel}`,
      });
    }
    if (!existsSync(resolve(ctx.repoRoot, zhRel))) {
      diagnostics.push({
        file: sidecarRel,
        line: 1,
        column: 1,
        code: 'i18n/missing-translation',
        message: `Sidecar ${sidecarRel} references missing translated document ${zhRel}`,
      });
    }
    try {
      const parsed: unknown = parseYaml(readFileSync(resolve(ctx.repoRoot, sidecarRel), 'utf8'));
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        diagnostics.push({
          file: sidecarRel,
          line: 1,
          column: 1,
          code: 'i18n/invalid-sidecar',
          message: `Sidecar ${sidecarRel} must be a YAML mapping`,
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
      glob: '*.{zh.md,i18n.yaml}',
      command: 'repo-seed lint',
      description: 'Verify bilingual documentation pairing before commit',
    },
    {
      id: 'translation-pairing-pre-merge',
      stage: 'pre-merge-commit',
      name: 'translation pairing',
      glob: '*.{zh.md,i18n.yaml}',
      command: 'repo-seed lint',
      description: 'Verify bilingual documentation pairing during merge commits',
    },
  ],
};
