import { existsSync, globSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import type {
  CheckContext,
  CheckDiagnostic,
  RenderContext,
  SeedArtifact,
  SeedCheckResult,
  SeedPackage,
} from '../../../core/adoption/src/index.ts';
import { cleanGitEnv, spawnGit } from '../../../util/git/src/index.ts';
import { parseFrontmatter } from '../../../util/markdown/src/index.ts';

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

const VALID_STATUSES = new Set(['proposed', 'implemented', 'rejected']);
const VALID_TOPICS = new Set(['feature', 'bug', 'simplification', 'architecture', 'process', 'testing']);

const SEED_ARCHIVE_NOTES_SKILL = `---
name: seed-archive-agent-notes
description: "Check supersession when adding Agent Notes, classify implemented or rejected notes by future decision value, and archive completed notes without mutating sealed history."
---

# Archiving Agent Notes

Keep the active decision set compact without erasing rationale that still guides future work. Judge every note semantically; length and age are discovery aids, never archive criteria.

## When adding a new note

1. Check active records under \`.agents/notes/\` (or the host's ADR directory) for overlapping decisions, mechanisms, or rejected alternatives.
2. If the new note fully supersedes an implemented record, archive the old record in the same change.
3. If it partially supersedes an existing record, keep both active and cross-link them.

## Classification outcomes

- **Implemented — keep active**: rationale, rejected alternatives, negative guarantees, durability/wire semantics, ownership boundaries, or reintroduction conditions still constrain future changes.
- **Implemented — archive**: substantive historical decision that is complete and unlikely to guide active work, moved verbatim into \`.agents/notes/archived/<topic>/\`.
- **Implemented — delete**: trivial mechanical or minor UI tweaks with no lasting rationale; repair inbound links.
- **Proposed — never archive**: resolve to \`implemented\` or \`rejected\`.
- **Rejected — keep only as a guardrail**: keep when the losing approach remains a tempting mistake; delete otherwise.

## Frozen archive rules

Never edit, reformat, or repair outbound links inside \`.agents/notes/archived/\`. Run \`repo-seed lint --base <pre-change-commit>\` to verify sealed archived notes were not mutated.
`;

const NOTES_README_STARTER = `# Agent Notes

Store non-obvious technical decisions, trade-offs, and rejected alternatives that code and tests alone cannot explain.

## Layout

- \`.agents/notes/proposed/<topic>/YYYY-MM-DD-<slug>.md\`
- \`.agents/notes/implemented/<topic>/YYYY-MM-DD-<slug>.md\`
- \`.agents/notes/rejected/<topic>/YYYY-MM-DD-<slug>.md\`
- \`.agents/notes/archived/<topic>/YYYY-MM-DD-<slug>.md\` (frozen historical records; never edit)

Valid topics: \`feature\`, \`bug\`, \`simplification\`, \`architecture\`, \`process\`, \`testing\`.

## Frontmatter

\`\`\`yaml
---
type: Decision
title: "Short decision title"
decision_status: implemented # proposed | implemented | rejected
---
\`\`\`

## Required sections

- \`## Problem\`
- \`## Decision\` (or \`## Proposal\` while proposed)
- \`## Alternatives considered\`
- \`## Consequences\`
`;

export function checkAgentNoteClassification(ctx: CheckContext): SeedCheckResult {
  const notesRoot = resolve(ctx.repoRoot, '.agents/notes');
  if (ctx.profile.options.notes_mode === 'existing-adr' || !existsSync(notesRoot)) {
    return {
      checkId: 'agent-note-classification',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: 'Using existing host ADR home or no .agents/notes directory present',
    };
  }

  const diagnostics: CheckDiagnostic[] = [];
  const files = globSync(['**/*.md'], { cwd: notesRoot })
    .map((m) => m.split(sep).join('/'))
    .filter((rel) => {
      if (rel === 'README.md' || rel.endsWith('/AGENTS.md') || rel === 'AGENTS.md') return false;
      if (rel.startsWith('archived/')) return false;
      return true;
    })
    .sort();

  for (const rel of files) {
    const repoRel = `.agents/notes/${rel}`;
    const parts = rel.split('/');
    const statusDir = parts[0];
    const topicDir = parts[1];
    const fileName = parts[2];

    if (parts.length !== 3 || !statusDir || !VALID_STATUSES.has(statusDir) || !topicDir || !VALID_TOPICS.has(topicDir)) {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'notes/invalid-path',
        message: `Active note must live at .agents/notes/<proposed|implemented|rejected>/<topic>/YYYY-MM-DD-<slug>.md`,
      });
      continue;
    }

    if (!fileName || !/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.md$/.test(fileName)) {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'notes/invalid-filename',
        message: `Active note filename must match YYYY-MM-DD-<kebab-slug>.md`,
      });
    }

    const parsed = parseFrontmatter(readFileSync(resolve(ctx.repoRoot, repoRel), 'utf8'));
    if (!parsed.data) {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'notes/missing-frontmatter',
        message: 'Active note must declare YAML frontmatter with type, title, and decision_status',
      });
      continue;
    }
    if (parsed.data.decision_status !== statusDir) {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'notes/status-mismatch',
        message: `Frontmatter decision_status (${String(parsed.data.decision_status)}) does not match directory (${statusDir})`,
      });
    }
  }

  return {
    checkId: 'agent-note-classification',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: files.length,
    diagnostics,
  };
}

export function checkArchivedAgentNotes(ctx: CheckContext): SeedCheckResult {
  const archivedDir = resolve(ctx.repoRoot, '.agents/notes/archived');
  const env = cleanGitEnv(ctx.repoRoot);
  const baseRef = ctx.baseCommit ?? 'HEAD';
  const verifyRef = spawnGit(['-C', ctx.repoRoot, 'rev-parse', '--verify', `${baseRef}^{commit}`], { env });

  if (verifyRef.error || verifyRef.status !== 0) {
    if (ctx.baseCommit !== undefined) {
      return {
        checkId: 'archived-agent-notes',
        status: 'findings',
        filesChecked: 0,
        diagnostics: [
          {
            file: '.agents/notes/archived',
            line: 1,
            column: 1,
            code: 'notes/invalid-base',
            message: `Invalid --base commit ${ctx.baseCommit}: cannot verify archived notes immutability`,
          },
        ],
      };
    }
    return {
      checkId: 'archived-agent-notes',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: `No Git commit baseline available (${baseRef})`,
    };
  }

  const baseArchived = spawnGit(
    ['-C', ctx.repoRoot, 'ls-tree', '-r', '--name-only', '-z', baseRef, '--', '.agents/notes/archived'],
    { env },
  );
  const baseArchivedPaths =
    !baseArchived.error && baseArchived.status === 0
      ? baseArchived.stdout.toString('utf8').split('\0').filter(Boolean)
      : [];
  const diskArchivedPaths = existsSync(archivedDir) ? globSync(['**/*'], { cwd: archivedDir }) : [];

  if (baseArchivedPaths.length === 0 && diskArchivedPaths.length === 0) {
    return { checkId: 'archived-agent-notes', status: 'skipped', filesChecked: 0, diagnostics: [] };
  }

  // Inspect committed (baseRef..HEAD), staged (baseRef vs index), and working-tree (baseRef vs worktree)
  // so deleting the whole directory or staging a mutation and reverting disk cannot slip through.
  const diffCommands: ReadonlyArray<{ layer: string; args: readonly string[] }> = [
    { layer: 'committed', args: ['diff', '--name-status', baseRef, 'HEAD', '--', '.agents/notes/archived'] },
    { layer: 'staged', args: ['diff', '--cached', '--name-status', baseRef, '--', '.agents/notes/archived'] },
    { layer: 'worktree', args: ['diff', '--name-status', baseRef, '--', '.agents/notes/archived'] },
  ];

  const seen = new Set<string>();
  const diagnostics: CheckDiagnostic[] = [];

  for (const { layer, args } of diffCommands) {
    const res = spawnGit(['-C', ctx.repoRoot, ...args], { env });
    if (res.error || res.status !== 0) {
      diagnostics.push({
        file: '.agents/notes/archived',
        line: 1,
        column: 1,
        code: 'notes/archive-check-failed',
        message: `Failed to inspect ${layer} archived note diff against ${baseRef}`,
      });
      continue;
    }
    for (const line of res.stdout.toString('utf8').split('\n').filter(Boolean)) {
      const parts = line.split('\t');
      const status = parts[0];
      const filePath = parts[1];
      if (!status || !filePath) continue;
      if (status.startsWith('M') || status.startsWith('D') || status.startsWith('R') || status.startsWith('T')) {
        const key = `${layer}::${status}::${filePath}`;
        if (seen.has(key)) continue;
        seen.add(key);
        diagnostics.push({
          file: filePath,
          line: 1,
          column: 1,
          code: 'notes/archived-mutated',
          message: `Archived note was changed (${layer} ${status}) relative to ${baseRef}; archived notes are frozen history`,
        });
      }
    }
  }

  return {
    checkId: 'archived-agent-notes',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: Math.max(baseArchivedPaths.length, diskArchivedPaths.length),
    diagnostics,
  };
}

export const memoryNotesPackage: SeedPackage = {
  id: 'memory/notes',
  title: 'Agent Notes & ADR interop',
  summary: 'Decision lifecycle rules, seed-archive-agent-notes, classification and frozen-archive verification (reuses existing host ADR dir when present).',
  default: true,
  upstreamSyncedSha: SYNCED_SHA,
  render(ctx: RenderContext): readonly SeedArtifact[] {
    if (ctx.profile.options.notes_mode === 'existing-adr' && ctx.profile.host.existing_homes.decisions) {
      return [];
    }
    return [
      {
        zone: 'managed',
        path: '.agents/skills/seed-archive-agent-notes/SKILL.md',
        content: SEED_ARCHIVE_NOTES_SKILL,
      },
      {
        zone: 'host-owned',
        path: '.agents/notes/README.md',
        content: NOTES_README_STARTER,
        skipIfExistsHome: 'decisions',
      },
    ];
  },
  checks: [
    { id: 'agent-note-classification', run: checkAgentNoteClassification },
    { id: 'archived-agent-notes', run: checkArchivedAgentNotes },
  ],
};
