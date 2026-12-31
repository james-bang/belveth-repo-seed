import { existsSync, globSync, lstatSync, readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import picomatch from 'picomatch';
import type {
  CheckContext,
  CheckDiagnostic,
  RenderContext,
  SeedArtifact,
  SeedCheckResult,
  SeedPackage,
} from '../../../core/adoption/src/index.ts';
import { extractLocalLinks, parseFrontmatter } from '../../../util/markdown/src/index.ts';

const SYNCED_SHA = 'c66d0951286d8351e85186dc50d660ae2703ba4c';

const SEED_DOC_WRITING_SKILL = `---
name: seed-doc-writing
description: "Create, revise, or audit repository Markdown documentation using One Home per Fact ownership, audience-first structure, and executed-operation fact checking."
---

# Documentation Writing

Keep every durable fact in one authoritative home and link to it from everywhere else. Read root \`AGENTS.md\` and \`docs/AGENTS.md\` (when present) before editing.

## Recommended DSH-aligned layout

Grow documentation only as complexity demands — keep small single-package repos in \`README.md\` and \`AGENTS.md\`; split larger repos along three clean tiers:

- **L0 Navigation & policy**: root \`AGENTS.md\` (budgeted), \`README.md\`, \`docs/AGENTS.md\`, \`docs/README.md\`.
- **L1 Living docs (current behavior only)**: \`docs/architecture.md\` (or \`docs/architecture/\`), \`docs/development.md\`, \`docs/testing.md\`, \`docs/core-guidelines/\`, \`docs/defensive-patterns/\`, \`docs/cookbook/\`.
- **L2 Lifecycle records (opt-in)**: \`.agents/notes/\` (Agent Notes), \`docs/postmortem/\`, \`docs/subsystems/\`, \`docs/persistence-changes/\`, \`docs/upgrade-guide/\`, \`docs/i18n/\`.
- **L3 Local directory owners**: \`packages/README.md\` & \`packages/AGENTS.md\`, \`snapshots/README.md\`, \`benchmarks/README.md\`, \`vendor/README.md\`, \`.github/AGENTS.md\`.

## Workflow

1. Read root \`AGENTS.md\`, any local \`AGENTS.md\`, the target document, and the owning source/tests.
2. Identify the primary reader and job: quick start, task guide, architecture overview, module reference, decision record, or postmortem.
3. Place the document beside its nearest owner. Never duplicate a fact across two files — link to the single authoritative home.
4. State the reader's starting state, expected outcome, likely failures, and recovery path before deep implementation details.
5. Verify every claimed command, flag, default, and output by actually running it on the current checkout. Delete or qualify anything you could not reproduce.
6. Run \`repo-seed lint\` to verify local Markdown links and standing doc budgets.

## Fact-check discipline

- Never copy a command, field name, or default value from memory or another project.
- When behavior changes, update the owning documentation in the same change.
- Ordinary documentation states current repository behavior. Historical decisions belong in decision records (Notes or ADRs) and incident timelines belong in postmortems.
`;

const SEED_PROSE_STANDARD_SKILL = `---
name: seed-prose-standard
description: "Write, review, or trim technical prose across Markdown, comments, docstrings, prompts, diagnostics, and visible strings while preserving every contractual proposition."
---

# Prose Standard

Write enough to preserve the contract, then cut narration, repetition, and decoration. Respect host terminology and exclusions in root \`AGENTS.md\` and \`docs/AGENTS.md\` (when present).

## Preserve the complete proposition

Before trimming or rewriting any passage, list its load-bearing clauses and verify every one survives:

- Actor and action.
- Condition, timing, and ordering.
- Modality (\`must\`, \`may\`, \`never\`).
- Negative guarantees and exceptions.
- Ownership, side effects, failure modes, and consequences.

A shorter word count that drops a precondition or failure mode is a regression, not an improvement.

## Coverage by location

- **Public API docs**: return distinctions, errors/exceptions, side effects, ownership, cancellation, and durability.
- **Internal comments**: invariants, race ordering, security boundaries, and non-obvious failure behavior. Delete control-flow narration that restates code.
- **Tests**: explain why a fixture, real entry path, or platform rule is required; delete test walkthroughs.
- **Diagnostics**: name the failing subject/path, violated rule, and actionable fix.
- **Exclusions**: never edit vendored code (\`vendor/\`) or frozen archived notes (\`.agents/notes/archived/\`).
`;

const SEED_TRIM_COT_LEAKAGE_SKILL = `---
name: seed-trim-cot-leakage
description: "Audit and remove authoring-session chain-of-thought leakage (dead draft citations, change narration, review choreography, reviewer justifications) from docs, comments, and notes."
---

# Trimming Chain-of-Thought Leakage

Chain-of-thought leakage is prose written from a temporary coding session's vantage instead of the repository at \`HEAD\`.

## The one test

Ask for every suspect passage: **can a reader at \`HEAD\`, with no access to any chat transcript, PR thread, or uncommitted draft, resolve every reference and verify every claim?**

If no, restate every surviving factual clause from the repository's current vantage and delete the session residue around it.

## Common leakage patterns

1. **Dead draft citations**: \`(decision 7)\`, \`plan §4.2\`, \`audit C2\`. Cite a committed file or restate the fact standalone.
2. **PR/stack vantage**: \`this PR adds\`, \`a later PR in this stack\`. State shipped behavior; track follow-ups in issues or \`TODO\`.
3. **Change narration on current-state docs**: \`used to\`, \`no longer\`, \`the old X\`. State present behavior or present-tense counterfactuals (\`without X, Y fails\`).
4. **Review choreography**: \`rejected in review\`, \`reviewer confirmed\`, \`v3 of this note\`. Keep only the surviving technical fact.
5. **Reviewer-addressed defense**: \`this cast is safe because...\`. State the invariant or let the type prove it.
6. **Control-flow narration & hedges**: \`first we X then Y\`, \`probably fine for now\`. Delete or replace with an actual bound.

## Keep rules (not leakage)

- Committed issue references (\`#123\`, \`TODO(owner)\`).
- Required lint/empty-catch/coverage suppression justifications.
- Counterfactual regression pins (\`without X, Y happens\`) and measured bounds (\`measured: ...\`).
- External standard citations (RFC sections) and runtime old/new lifecycle states.
`;

const SEED_PUBLIC_CONTENT_CHECK_SKILL = `---
name: seed-public-content-check
description: "Audit public-facing docs, examples, recordings, commit messages, and visible statements for factual accuracy and unintended disclosure before committing or publishing."
---

# Checking Public Content

Apply two questions to every added or changed public statement, identifier, example, fixture, or recording:

1. **Accuracy**: What will a reasonable external reader infer, and does the shipped code enforce it? Narrow or prove absolute claims (\`only\`, \`never\`, \`always\`, \`secure\`, \`supported\`, \`official\`).
2. **Disclosure**: Does the change expose internal hosts, personal data, private paths, unreleased product/model names, or unapproved customer data? Replace with synthetic placeholders (\`example.com\`, \`user@example.com\`, \`test-fixture\`).

## Scope

Inspect tracked files, code comments, test fixtures, screenshots/recordings, commit messages, branch names, and PR metadata before pushing. For user data flows, state what is collected/sent, destination, condition, default, and opt-out in one place. Escalate license attribution, brand marks, security embargo wording, and legal terms to the repository owner.
`;

const SOURCE_CODE_GLOBS = [
  '**/*.{ts,tsx,mts,cts,js,mjs,cjs,py,rs,go,c,cc,cpp,h,hpp,sh}',
] as const;

const SOURCE_CODE_EXCLUDES = [
  '**/node_modules/**',
  '**/.git/**',
  '**/dist/**',
  '**/build/**',
  '**/target/**',
  '**/.venv/**',
  '**/__pycache__/**',
  'externals/**',
  '**/vendor/**',
  '**/tests/**',
  '**/__tests__/**',
  '**/test-support/**',
  '**/*.test.*',
  '**/*.spec.*',
  '**/*.d.ts',
] as const;

const DOC_REF_RE = /(?:^|[\s"'`(])((?:docs|\.agents\/notes)\/[A-Za-z0-9._/-]+\.md)(?=$|[\s"'`),.:;?#])/g;

const REDUNDANT_DOC_METADATA_KEYS = ['name', 'audience', 'tags', 'i18n'] as const;

/**
 * Extract comment-only spans per 1-based line from multi-language source files
 * (`//`, `/* ... *\/`, `#`) so template strings and runtime diagnostics targeting
 * other repositories do not produce false positives in `doc-refs`.
 */
function extractSourceCommentSegments(
  source: string,
  relFile: string,
): Array<{ readonly line: number; readonly columnOffset: number; readonly text: string }> {
  const isHashCommentLang = relFile.endsWith('.py') || relFile.endsWith('.sh');
  const lines = source.split(/\r?\n/);
  const segments: Array<{ readonly line: number; readonly columnOffset: number; readonly text: string }> = [];
  let inBlockComment = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? '';
    const lineNo = i + 1;

    if (isHashCommentLang) {
      const hashIdx = line.indexOf('#');
      if (hashIdx !== -1) {
        // Skip # inside quoted strings on the same line (simple balanced-quote scan).
        let inSingle = false;
        let inDouble = false;
        let escaped = false;
        for (let c = 0; c < line.length; c += 1) {
          const ch = line[c]!;
          if (escaped) {
            escaped = false;
            continue;
          }
          if (ch === '\\' && (inSingle || inDouble)) {
            escaped = true;
            continue;
          }
          if (ch === "'" && !inDouble) inSingle = !inSingle;
          else if (ch === '"' && !inSingle) inDouble = !inDouble;
          else if (ch === '#' && !inSingle && !inDouble) {
            segments.push({ line: lineNo, columnOffset: c, text: line.slice(c) });
            break;
          }
        }
      }
      continue;
    }

    let c = 0;
    let inSingle = false;
    let inDouble = false;
    let inTemplate = false;
    let escaped = false;

    while (c < line.length) {
      if (inBlockComment) {
        const endIdx = line.indexOf('*/', c);
        if (endIdx === -1) {
          segments.push({ line: lineNo, columnOffset: c, text: line.slice(c) });
          break;
        }
        segments.push({ line: lineNo, columnOffset: c, text: line.slice(c, endIdx + 2) });
        inBlockComment = false;
        c = endIdx + 2;
        continue;
      }

      const ch = line[c]!;
      const next = line[c + 1];
      if (escaped) {
        escaped = false;
        c += 1;
        continue;
      }
      if ((inSingle || inDouble || inTemplate) && ch === '\\') {
        escaped = true;
        c += 1;
        continue;
      }
      if (!inDouble && !inTemplate && ch === "'") {
        inSingle = !inSingle;
        c += 1;
        continue;
      }
      if (!inSingle && !inTemplate && ch === '"') {
        inDouble = !inDouble;
        c += 1;
        continue;
      }
      if (!inSingle && !inDouble && ch === '`') {
        inTemplate = !inTemplate;
        c += 1;
        continue;
      }
      if (!inSingle && !inDouble && !inTemplate) {
        if (ch === '/' && next === '/') {
          segments.push({ line: lineNo, columnOffset: c, text: line.slice(c) });
          break;
        }
        if (ch === '/' && next === '*') {
          inBlockComment = true;
          const endIdx = line.indexOf('*/', c + 2);
          if (endIdx === -1) {
            segments.push({ line: lineNo, columnOffset: c, text: line.slice(c) });
            break;
          }
          segments.push({ line: lineNo, columnOffset: c, text: line.slice(c, endIdx + 2) });
          inBlockComment = false;
          c = endIdx + 2;
          continue;
        }
      }
      c += 1;
    }
  }

  return segments;
}

function resolveScopedFiles(
  ctx: CheckContext,
  checkId: string,
  options: {
    readonly defaultGlobs: readonly string[];
    readonly targetDirGlobs: readonly string[];
    readonly extraExcludes: readonly string[];
    readonly filePredicate: (relPath: string) => boolean;
  },
): { readonly ok: true; readonly files: string[] } | { readonly ok: false; readonly result: SeedCheckResult } {
  const ignoreMatch = picomatch([...ctx.profile.checks.docs_ignore], { dot: true });
  const extraExcludeMatch = picomatch([...options.extraExcludes], { dot: true });

  if (ctx.targetPath) {
    const absTarget = resolve(ctx.repoRoot, ctx.targetPath);
    const relToRoot = relative(ctx.repoRoot, absTarget).split(sep).join('/');
    if (relToRoot === '..' || relToRoot.startsWith('../')) {
      return {
        ok: false,
        result: {
          checkId,
          status: 'findings',
          filesChecked: 0,
          diagnostics: [
            {
              file: ctx.targetPath,
              line: 1,
              column: 1,
              code: `${checkId}/outside-repo`,
              message: `Requested lint scope escapes repository root: ${ctx.targetPath}`,
            },
          ],
        },
      };
    }
    const stat = lstatSync(absTarget, { throwIfNoEntry: false });
    if (!stat) {
      return {
        ok: false,
        result: {
          checkId,
          status: 'findings',
          filesChecked: 0,
          diagnostics: [
            {
              file: ctx.targetPath,
              line: 1,
              column: 1,
              code: `${checkId}/missing-target`,
              message: `Requested lint path does not exist: ${ctx.targetPath}`,
            },
          ],
        },
      };
    }
    if (stat.isFile()) {
      const match =
        options.filePredicate(relToRoot) && !ignoreMatch(relToRoot) && !extraExcludeMatch(relToRoot)
          ? [relToRoot]
          : [];
      return { ok: true, files: match };
    }
    const prefix = relToRoot === '' || relToRoot === '.' ? '' : relToRoot;
    const files = globSync([...options.targetDirGlobs], {
      cwd: absTarget,
      exclude: [...ctx.profile.checks.docs_ignore, ...options.extraExcludes],
    })
      .map((m) => {
        const normalized = m.split(sep).join('/');
        return prefix ? `${prefix}/${normalized}` : normalized;
      })
      .filter((p) => options.filePredicate(p) && !ignoreMatch(p) && !extraExcludeMatch(p));
    return { ok: true, files: [...new Set(files)].sort() };
  }

  const files = globSync([...options.defaultGlobs], {
    cwd: ctx.repoRoot,
    exclude: [...ctx.profile.checks.docs_ignore, ...options.extraExcludes],
  })
    .map((m) => m.split(sep).join('/'))
    .filter((p) => options.filePredicate(p) && !ignoreMatch(p) && !extraExcludeMatch(p));
  return { ok: true, files: [...new Set(files)].sort() };
}

export function checkMarkdownLinks(ctx: CheckContext): SeedCheckResult {
  const scoped = resolveScopedFiles(ctx, 'markdown-links', {
    defaultGlobs: ctx.profile.checks.docs_include,
    targetDirGlobs: ['**/*.md', '.*/**/*.md'],
    extraExcludes: ['**/node_modules/**', '**/.git/**'],
    filePredicate: (p) => p.endsWith('.md'),
  });
  if (!scoped.ok) return scoped.result;

  const diagnostics: CheckDiagnostic[] = [];
  let filesChecked = 0;

  for (const relFile of scoped.files) {
    const full = resolve(ctx.repoRoot, relFile);
    const stat = lstatSync(full, { throwIfNoEntry: false });
    if (!stat || stat.isSymbolicLink() || !stat.isFile()) continue;
    filesChecked += 1;

    const content = readFileSync(full, 'utf8');
    for (const link of extractLocalLinks(content, relFile)) {
      if (link.targetPath.startsWith('..')) {
        diagnostics.push({
          file: relFile,
          line: link.line,
          column: link.column,
          code: 'markdown-links/outside-repo',
          message: `Link escapes repository root: ${link.rawUrl}`,
        });
        continue;
      }
      const resolvedTarget = resolve(ctx.repoRoot, link.targetPath);
      if (!existsSync(resolvedTarget)) {
        diagnostics.push({
          file: relFile,
          line: link.line,
          column: link.column,
          code: 'markdown-links/broken',
          message: `Broken local link: ${link.rawUrl} (resolved to ${link.targetPath})`,
        });
      }
    }
  }

  return {
    checkId: 'markdown-links',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked,
    diagnostics,
  };
}

/**
 * Verify root-relative documentation paths (`docs/*.md` and `.agents/notes/*.md`)
 * referenced from repo-authored source files (DSH `scripts/verify-doc-refs.ts` equivalent).
 */
export function checkDocRefs(ctx: CheckContext): SeedCheckResult {
  const isSource = picomatch([...SOURCE_CODE_GLOBS], { dot: false });
  const scoped = resolveScopedFiles(ctx, 'doc-refs', {
    defaultGlobs: SOURCE_CODE_GLOBS,
    targetDirGlobs: SOURCE_CODE_GLOBS,
    extraExcludes: SOURCE_CODE_EXCLUDES,
    filePredicate: (p) => isSource(p) && !p.endsWith('.d.ts') && !p.startsWith('vendor/'),
  });
  if (!scoped.ok) return scoped.result;

  const diagnostics: CheckDiagnostic[] = [];
  let filesChecked = 0;

  for (const relFile of scoped.files) {
    const full = resolve(ctx.repoRoot, relFile);
    const stat = lstatSync(full, { throwIfNoEntry: false });
    if (!stat || stat.isSymbolicLink() || !stat.isFile()) continue;
    filesChecked += 1;

    const segments = extractSourceCommentSegments(readFileSync(full, 'utf8'), relFile);
    for (const seg of segments) {
      DOC_REF_RE.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = DOC_REF_RE.exec(seg.text)) !== null) {
        const refPath = match[1];
        if (!refPath) continue;
        if (refPath.includes('..')) continue;
        const matchOffset = match[0].indexOf(refPath);
        const col = seg.columnOffset + match.index + Math.max(0, matchOffset) + 1;
        const targetAbs = resolve(ctx.repoRoot, refPath);
        if (!existsSync(targetAbs)) {
          diagnostics.push({
            file: relFile,
            line: seg.line,
            column: col,
            code: 'doc-refs/broken',
            message: `Broken documentation reference in source comment: ${refPath} does not exist`,
          });
        }
      }
    }
  }

  return {
    checkId: 'doc-refs',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked,
    diagnostics,
  };
}

/**
 * Verify portable documentation standard invariants (DSH `doc-standard-tests` equivalent):
 * 1. Every `.agents/skills/<dir>/SKILL.md` declares valid YAML frontmatter with matching `name` and non-empty `description`.
 * 2. Any document in scope declaring `kind:` frontmatter must also declare a non-empty `description:` and avoid
 *    redundant unmanaged metadata fields (`name`, `audience`, `tags`, `i18n`).
 */
export function checkDocStandardTests(ctx: CheckContext): SeedCheckResult {
  const scoped = resolveScopedFiles(ctx, 'doc-standard-tests', {
    defaultGlobs: [...ctx.profile.checks.docs_include, '.agents/skills/*/SKILL.md'],
    targetDirGlobs: ['**/*.md', '.*/**/*.md'],
    extraExcludes: ['**/node_modules/**', '**/.git/**'],
    filePredicate: (p) => p.endsWith('.md'),
  });
  if (!scoped.ok) return scoped.result;

  const diagnostics: CheckDiagnostic[] = [];
  let filesChecked = 0;

  for (const relFile of scoped.files) {
    const full = resolve(ctx.repoRoot, relFile);
    const stat = lstatSync(full, { throwIfNoEntry: false });
    if (!stat || stat.isSymbolicLink() || !stat.isFile()) continue;
    filesChecked += 1;

    const content = readFileSync(full, 'utf8');
    const skillMatch = /^\.agents\/skills\/([^/]+)\/SKILL\.md$/.exec(relFile);

    let parsed: ReturnType<typeof parseFrontmatter>;
    try {
      parsed = parseFrontmatter(content);
    } catch (error) {
      diagnostics.push({
        file: relFile,
        line: 1,
        column: 1,
        code: 'doc-standard/invalid-frontmatter',
        message: `Malformed YAML frontmatter: ${error instanceof Error ? error.message : String(error)}`,
      });
      continue;
    }

    if (skillMatch) {
      const expectedName = skillMatch[1];
      if (!parsed.data) {
        diagnostics.push({
          file: relFile,
          line: 1,
          column: 1,
          code: 'doc-standard/skill-missing-frontmatter',
          message: 'Skill file must declare YAML frontmatter with name and description',
        });
        continue;
      }
      if (parsed.data.name !== expectedName) {
        diagnostics.push({
          file: relFile,
          line: 1,
          column: 1,
          code: 'doc-standard/skill-name-mismatch',
          message: `Skill frontmatter name (${String(parsed.data.name)}) must match directory (${expectedName})`,
        });
      }
      if (typeof parsed.data.description !== 'string' || parsed.data.description.trim().length === 0) {
        diagnostics.push({
          file: relFile,
          line: 1,
          column: 1,
          code: 'doc-standard/skill-missing-description',
          message: 'Skill frontmatter must declare a non-empty description string',
        });
      }
      continue;
    }

    if (parsed.data && 'kind' in parsed.data) {
      if (typeof parsed.data.kind !== 'string' || parsed.data.kind.trim().length === 0) {
        diagnostics.push({
          file: relFile,
          line: 1,
          column: 1,
          code: 'doc-standard/invalid-kind',
          message: 'Frontmatter kind must be a non-empty string',
        });
      }
      if (typeof parsed.data.description !== 'string' || parsed.data.description.trim().length === 0) {
        diagnostics.push({
          file: relFile,
          line: 1,
          column: 1,
          code: 'doc-standard/missing-description',
          message: 'Document declaring kind must also declare a non-empty description string',
        });
      }
      for (const redundant of REDUNDANT_DOC_METADATA_KEYS) {
        if (redundant in parsed.data) {
          diagnostics.push({
            file: relFile,
            line: 1,
            column: 1,
            code: 'doc-standard/redundant-metadata',
            message: `Frontmatter key "${redundant}" is redundant or has no governed consumer`,
          });
        }
      }
    }
  }

  return {
    checkId: 'doc-standard-tests',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked,
    diagnostics,
  };
}

export const docsConventionsPackage: SeedPackage = {
  id: 'docs/conventions',
  title: 'Documentation conventions & link checks',
  summary: 'One Home per Fact docs skills (seed-doc-writing, seed-prose-standard, seed-trim-cot-leakage), optional seed-public-content-check, and markdown-links/doc-refs/doc-standard-tests verifiers.',
  default: true,
  upstreamSyncedSha: SYNCED_SHA,
  render(ctx: RenderContext): readonly SeedArtifact[] {
    const artifacts: SeedArtifact[] = [
      {
        zone: 'managed',
        path: '.agents/skills/seed-doc-writing/SKILL.md',
        content: SEED_DOC_WRITING_SKILL,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-prose-standard/SKILL.md',
        content: SEED_PROSE_STANDARD_SKILL,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-trim-cot-leakage/SKILL.md',
        content: SEED_TRIM_COT_LEAKAGE_SKILL,
      },
    ];

    if (ctx.profile.options.public_content) {
      artifacts.push({
        zone: 'managed',
        path: '.agents/skills/seed-public-content-check/SKILL.md',
        content: SEED_PUBLIC_CONTENT_CHECK_SKILL,
      });
    }

    return artifacts;
  },
  checks: [
    { id: 'markdown-links', run: checkMarkdownLinks },
    { id: 'doc-refs', run: checkDocRefs },
    { id: 'doc-standard-tests', run: checkDocStandardTests },
  ],
};
