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
import { extractLocalLinks } from '../../../util/markdown/src/index.ts';

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

const SEED_DOC_WRITING_SKILL = `---
name: seed-doc-writing
description: "Create, revise, or audit repository Markdown documentation using One Home per Fact ownership, audience-first structure, and executed-operation fact checking."
---

# Documentation Writing

Keep every durable fact in one authoritative home and link to it from everywhere else. Read host-specific conventions in [.agents/local/docs-conventions.md](../../local/docs-conventions.md) before editing.

## Workflow

1. Read root \`AGENTS.md\`, any local \`AGENTS.md\`, the target document, and the owning source/tests.
2. Identify the primary reader and job: quick start, task guide, architecture overview, module reference, decision record, or postmortem.
3. Place the document beside its nearest owner. For single-package repositories, keep user and contributor facts in \`README.md\` or existing \`docs/\` rather than inventing extra trees.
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

Write enough to preserve the contract, then cut narration, repetition, and decoration. Read host terminology and exclusions in [.agents/local/docs-conventions.md](../../local/docs-conventions.md).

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

const HOST_DOCS_LOCAL_STARTER = `# Local Documentation Conventions

Host-owned extensions read by \`seed-doc-writing\`, \`seed-prose-standard\`, and \`seed-trim-cot-leakage\`.
Repo Seed never overwrites this file on upgrade.

## Authoritative homes
- User guide: \`README.md\`
- Architecture & developer notes: \`docs/\`

## Project terminology & exclusions
- Add project-specific terms, forbidden phrases, or generated paths to exclude from manual prose edits.
`;

export function checkMarkdownLinks(ctx: CheckContext): SeedCheckResult {
  const diagnostics: CheckDiagnostic[] = [];
  const ignoreMatch = picomatch([...ctx.profile.checks.docs_ignore], { dot: true });

  let candidates: string[];
  if (ctx.targetPath) {
    const absTarget = resolve(ctx.repoRoot, ctx.targetPath);
    const relToRoot = relative(ctx.repoRoot, absTarget).split(sep).join('/');
    if (relToRoot === '..' || relToRoot.startsWith('../')) {
      return {
        checkId: 'markdown-links',
        status: 'findings',
        filesChecked: 0,
        diagnostics: [
          {
            file: ctx.targetPath,
            line: 1,
            column: 1,
            code: 'markdown-links/outside-repo',
            message: `Requested lint scope escapes repository root: ${ctx.targetPath}`,
          },
        ],
      };
    }
    const stat = lstatSync(absTarget, { throwIfNoEntry: false });
    if (!stat) {
      return {
        checkId: 'markdown-links',
        status: 'findings',
        filesChecked: 0,
        diagnostics: [
          {
            file: ctx.targetPath,
            line: 1,
            column: 1,
            code: 'markdown-links/missing-target',
            message: `Requested lint path does not exist: ${ctx.targetPath}`,
          },
        ],
      };
    }
    if (stat.isFile()) {
      candidates = relToRoot.endsWith('.md') && !ignoreMatch(relToRoot) ? [relToRoot] : [];
    } else {
      const prefix = relToRoot === '' || relToRoot === '.' ? '' : relToRoot;
      candidates = globSync(['**/*.md', '.*/**/*.md'], {
        cwd: absTarget,
        exclude: [...ctx.profile.checks.docs_ignore, '**/node_modules/**', '**/.git/**'],
      })
        .map((m) => {
          const normalized = m.split(sep).join('/');
          return prefix ? `${prefix}/${normalized}` : normalized;
        })
        .filter((p) => !ignoreMatch(p));
    }
  } else {
    candidates = globSync([...ctx.profile.checks.docs_include], {
      cwd: ctx.repoRoot,
      exclude: [...ctx.profile.checks.docs_ignore, '**/.git/**'],
    })
      .map((m) => m.split(sep).join('/'))
      .filter((p) => p.endsWith('.md') && !ignoreMatch(p));
  }

  const uniqueFiles = [...new Set(candidates)].sort();
  let filesChecked = 0;

  for (const relFile of uniqueFiles) {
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

export const docsConventionsPackage: SeedPackage = {
  id: 'docs/conventions',
  title: 'Documentation conventions & link checks',
  summary: 'One Home per Fact docs skills (seed-doc-writing, seed-prose-standard, seed-trim-cot-leakage), optional seed-public-content-check, and markdown-links verifier.',
  default: true,
  upstreamSyncedSha: SYNCED_SHA,
  render(ctx: RenderContext): readonly SeedArtifact[] {
    const artifacts: SeedArtifact[] = [
      {
        zone: 'managed',
        path: '.agents/skills/seed-doc-writing/SKILL.md',
        content: SEED_DOC_WRITING_SKILL,
        localExtension: '.agents/local/docs-conventions.md',
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-prose-standard/SKILL.md',
        content: SEED_PROSE_STANDARD_SKILL,
        localExtension: '.agents/local/docs-conventions.md',
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-trim-cot-leakage/SKILL.md',
        content: SEED_TRIM_COT_LEAKAGE_SKILL,
      },
      {
        zone: 'host-owned',
        path: '.agents/local/docs-conventions.md',
        content: HOST_DOCS_LOCAL_STARTER,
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
  checks: [{ id: 'markdown-links', run: checkMarkdownLinks }],
};
