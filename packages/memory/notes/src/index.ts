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

const SYNCED_SHA = 'c66d0951286d8351e85186dc50d660ae2703ba4c';

const VALID_STATUSES = new Set(['proposed', 'implemented', 'rejected']);
const VALID_TOPICS = new Set(['feature', 'bug-fix', 'simplification', 'architecture', 'process', 'testing']);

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

- \`.agents/notes/proposed/<class>/YYYY-MM-DD-<slug>.md\`
- \`.agents/notes/implemented/<class>/YYYY-MM-DD-<slug>.md\`
- \`.agents/notes/rejected/<class>/YYYY-MM-DD-<slug>.md\`
- \`.agents/notes/archived/<class>/YYYY-MM-DD-<slug>.md\` (frozen historical records; never edit)

Valid classes: \`feature\`, \`bug-fix\`, \`simplification\`, \`architecture\`, \`process\`, \`testing\`.

## Header (DSH native 3-line format)

\`\`\`markdown
# Agent Note: <Short decision title>

Status: implemented
\`\`\`

Allowed \`Status:\` values (must match the lifecycle folder):
- \`Status: proposed\`
- \`Status: implemented\`
- \`Status: rejected — <one-line reason>\`

Archived notes retain \`Status: implemented\` with \`Archived: YYYY-MM-DD\` directly beneath it.

## Required sections

- First H2 must be \`## Problem\`
- \`proposed\`: \`## Proposal\`, \`## Alternatives considered\`, \`## Acceptance criteria\`, \`## Risks\`
- \`implemented\`: \`## Decision\`, \`## Alternatives considered\`, \`## Consequences\` (no proposal-era headings such as \`## Proposal\` or \`## Plan\`)
- \`rejected\`: \`## Proposal\`, \`## Alternatives considered\`
`;

const GRANDFATHER_COMMENT = '<!-- agent-note-format: alternatives-not-recorded (pre-format Agent Note) -->';
const LEGACY_MARKERS = [
  'XXX: legacy ADR/RFC body format',
  'XXX: legacy ADR/Agent Note body format',
] as const;
const BANNED_IMPLEMENTED_HEADING_RE = /^## (?:Proposal\b|Plan\b|Migration plan\b|Acceptance criteria\b)/i;

const REQUIRED_HEADINGS_BY_STATUS: Readonly<Record<string, readonly string[]>> = {
  proposed: ['## Proposal', '## Acceptance criteria', '## Risks'],
  implemented: ['## Decision', '## Consequences'],
  rejected: ['## Proposal'],
};

function listActiveNoteFiles(notesRoot: string): string[] {
  return globSync(['**/*.md'], { cwd: notesRoot })
    .map((m) => m.split(sep).join('/'))
    .filter((rel) => {
      if (rel === 'README.md' || rel.endsWith('/AGENTS.md') || rel === 'AGENTS.md') return false;
      if (rel.startsWith('archived/')) return false;
      return true;
    })
    .sort();
}

interface ParsedNoteHeader {
  readonly ok: true;
  readonly title: string;
  readonly status: 'proposed' | 'implemented' | 'rejected';
  readonly bodyStartLine: number;
}

interface InvalidNoteHeader {
  readonly ok: false;
  readonly code: string;
  readonly line: number;
  readonly message: string;
}

/**
 * Parse the DSH native 3-line Agent Note header:
 *   Line 1: `# Agent Note: <title>`
 *   Line 2: blank
 *   Line 3: `Status: proposed | implemented | rejected — <reason>`
 *   Line 4: blank (when body follows)
 */
function parseAgentNoteHeader(raw: string): ParsedNoteHeader | InvalidNoteHeader {
  const lines = raw.replace(/^\uFEFF/, '').split(/\r?\n/);
  const line1 = lines[0] ?? '';
  const line2 = lines[1] ?? '';
  const line3 = lines[2] ?? '';
  const line4 = lines[3];

  if (line1.trim() === '---') {
    return {
      ok: false,
      code: 'notes/invalid-header',
      line: 1,
      message: 'Active note must start with "# Agent Note: <title>" followed by "Status: <status>" (do not use YAML frontmatter)',
    };
  }

  const titleMatch = /^# Agent Note:\s+(.+?)\s*$/.exec(line1);
  if (!titleMatch || !titleMatch[1]) {
    return {
      ok: false,
      code: 'notes/invalid-header',
      line: 1,
      message: 'Line 1 must be "# Agent Note: <title>"',
    };
  }

  if (line2.trim() !== '') {
    return {
      ok: false,
      code: 'notes/invalid-header',
      line: 2,
      message: 'Line 2 must be blank between the title and the Status line',
    };
  }

  const statusMatch = /^Status:\s+(proposed|implemented|rejected)(?:\s*(?:—|--)\s*(.+?))?\s*$/.exec(line3);
  if (!statusMatch || !statusMatch[1]) {
    return {
      ok: false,
      code: 'notes/invalid-status',
      line: 3,
      message: 'Line 3 must be "Status: proposed", "Status: implemented", or "Status: rejected — <reason>"',
    };
  }

  const status = statusMatch[1] as 'proposed' | 'implemented' | 'rejected';
  const reason = statusMatch[2]?.trim();
  if (status === 'rejected' && !reason) {
    return {
      ok: false,
      code: 'notes/rejected-missing-reason',
      line: 3,
      message: 'Rejected note must state a one-line reason: "Status: rejected — <reason>"',
    };
  }
  if (status !== 'rejected' && reason) {
    return {
      ok: false,
      code: 'notes/invalid-status',
      line: 3,
      message: `Status "${status}" must not carry trailing text or dates`,
    };
  }

  if (line4 !== undefined && line4.trim() !== '') {
    return {
      ok: false,
      code: 'notes/invalid-header',
      line: 4,
      message: 'Leave a blank line after the Status line',
    };
  }

  return {
    ok: true,
    title: titleMatch[1],
    status,
    bodyStartLine: 4,
  };
}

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
  const files = listActiveNoteFiles(notesRoot);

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
        message: `Active note must live at .agents/notes/<proposed|implemented|rejected>/<feature|bug-fix|simplification|architecture|process|testing>/YYYY-MM-DD-<slug>.md`,
      });
      continue;
    }

    if (!fileName || !/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+(?:\.zh)?\.md$/.test(fileName)) {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'notes/invalid-filename',
        message: `Active note filename must match YYYY-MM-DD-<kebab-slug>.md`,
      });
    }

    const header = parseAgentNoteHeader(readFileSync(resolve(ctx.repoRoot, repoRel), 'utf8'));
    if (!header.ok) {
      diagnostics.push({
        file: repoRel,
        line: header.line,
        column: 1,
        code: header.code,
        message: header.message,
      });
      continue;
    }

    if (header.status !== statusDir) {
      diagnostics.push({
        file: repoRel,
        line: 3,
        column: 1,
        code: 'notes/status-mismatch',
        message: `Header Status (${header.status}) does not match directory (${statusDir})`,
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

  // Inspect three disjoint Git layers so committed, staged-only, and worktree mutations
  // are each caught without duplicate reporting of committed changes.
  const diffCommands: ReadonlyArray<{ layer: string; args: readonly string[] }> = [
    { layer: 'committed', args: ['diff', '--name-status', baseRef, 'HEAD', '--', '.agents/notes/archived'] },
    { layer: 'staged', args: ['diff', '--cached', '--name-status', 'HEAD', '--', '.agents/notes/archived'] },
    { layer: 'worktree', args: ['diff', '--name-status', '--', '.agents/notes/archived'] },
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

/**
 * Verify active Agent Note structure and lifecycle-specific headings
 * (DSH `scripts/verify-agent-note-format.ts` equivalent).
 */
export function checkAgentNoteFormat(ctx: CheckContext): SeedCheckResult {
  const notesRoot = resolve(ctx.repoRoot, '.agents/notes');
  if (ctx.profile.options.notes_mode === 'existing-adr' || !existsSync(notesRoot)) {
    return {
      checkId: 'agent-note-format',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: 'Using existing host ADR home or no .agents/notes directory present',
    };
  }

  const diagnostics: CheckDiagnostic[] = [];
  const files = listActiveNoteFiles(notesRoot).filter((rel) => !rel.endsWith('.zh.md'));

  for (const rel of files) {
    const repoRel = `.agents/notes/${rel}`;
    const parts = rel.split('/');
    const statusDir = parts[0];
    if (parts.length !== 3 || !statusDir || !VALID_STATUSES.has(statusDir)) {
      continue;
    }

    const raw = readFileSync(resolve(ctx.repoRoot, repoRel), 'utf8');
    const header = parseAgentNoteHeader(raw);
    if (!header.ok) {
      diagnostics.push({
        file: repoRel,
        line: header.line,
        column: 1,
        code: header.code,
        message: header.message,
      });
      continue;
    }

    const allLines = raw.replace(/^\uFEFF/, '').split(/\r?\n/);
    const bodyOffset = header.bodyStartLine;
    const bodyLines = allLines.slice(bodyOffset);

    // Strip fenced code blocks so example headings do not count as document structure.
    let inFence = false;
    const proseLines: Array<{ readonly line: number; readonly text: string }> = [];
    for (let i = 0; i < bodyLines.length; i += 1) {
      const text = bodyLines[i] ?? '';
      if (/^\s*(?:```|~~~)/.test(text)) {
        inFence = !inFence;
        continue;
      }
      if (!inFence) {
        proseLines.push({ line: bodyOffset + i + 1, text });
      }
    }

    const h2s = proseLines
      .filter((entry) => entry.text.startsWith('## '))
      .map((entry) => ({ line: entry.line, heading: entry.text.trimEnd() }));

    if (h2s[0]?.heading !== '## Problem') {
      diagnostics.push({
        file: repoRel,
        line: h2s[0]?.line ?? 1,
        column: 1,
        code: 'notes/first-heading-problem',
        message: `First H2 section must be "## Problem" (found ${JSON.stringify(h2s[0]?.heading ?? '<none>')})`,
      });
    }

    const headingSet = new Set(h2s.map((h) => h.heading));
    for (const required of REQUIRED_HEADINGS_BY_STATUS[statusDir] ?? []) {
      if (!headingSet.has(required)) {
        diagnostics.push({
          file: repoRel,
          line: 1,
          column: 1,
          code: 'notes/missing-section',
          message: `${statusDir} note is missing required section "${required}"`,
        });
      }
    }

    if (statusDir === 'implemented') {
      for (const h2 of h2s) {
        if (BANNED_IMPLEMENTED_HEADING_RE.test(h2.heading)) {
          diagnostics.push({
            file: repoRel,
            line: h2.line,
            column: 1,
            code: 'notes/banned-implemented-heading',
            message: `"${h2.heading}" is a proposal-era heading and is not allowed in implemented notes`,
          });
        }
      }
    }

    const hasAlternatives = headingSet.has('## Alternatives considered');
    const grandfatherEntry = proseLines.find((entry) => entry.text.trim() === GRANDFATHER_COMMENT);
    const datePrefix = /^(\d{4}-\d{2}-\d{2})-/.exec(parts[2] ?? '')?.[1];
    if (hasAlternatives && grandfatherEntry) {
      diagnostics.push({
        file: repoRel,
        line: grandfatherEntry.line,
        column: 1,
        code: 'notes/redundant-grandfather-comment',
        message: 'Note contains both "## Alternatives considered" and the pre-format grandfather comment',
      });
    } else if (!hasAlternatives && !grandfatherEntry) {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'notes/missing-alternatives',
        message: 'Active note must include "## Alternatives considered" (or pre-format grandfather comment)',
      });
    } else if (grandfatherEntry && datePrefix && datePrefix >= '2026-07-05') {
      diagnostics.push({
        file: repoRel,
        line: grandfatherEntry.line,
        column: 1,
        code: 'notes/expired-grandfather-comment',
        message: `The pre-format grandfather comment is only valid for Agent Notes dated before 2026-07-05 (got ${datePrefix})`,
      });
    }

    for (const entry of proseLines) {
      for (const marker of LEGACY_MARKERS) {
        if (entry.text.includes(marker)) {
          diagnostics.push({
            file: repoRel,
            line: entry.line,
            column: 1,
            code: 'notes/retired-legacy-marker',
            message: `Active note carries retired legacy debt marker "${marker}"`,
          });
        }
      }
    }
  }

  return {
    checkId: 'agent-note-format',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: files.length,
    diagnostics,
  };
}

export const memoryNotesPackage: SeedPackage = {
  id: 'memory/notes',
  title: 'Agent Notes & ADR interop',
  summary: 'Decision lifecycle rules, seed-archive-agent-notes, classification, format, and frozen-archive verification (reuses existing host ADR dir when present).',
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
    { id: 'agent-note-format', run: checkAgentNoteFormat },
    { id: 'archived-agent-notes', run: checkArchivedAgentNotes },
  ],
  hooks: [
    {
      id: 'archived-agent-notes-pre-commit',
      stage: 'pre-commit',
      name: 'archived agent notes',
      alwaysRun: true,
      command: 'repo-seed lint --check archived-agent-notes',
      description: 'Block edits and deletions of frozen archived Agent Notes before commit',
    },
    {
      id: 'archived-agent-notes-pre-merge',
      stage: 'pre-merge-commit',
      name: 'archived agent notes',
      alwaysRun: true,
      command: 'repo-seed lint --check archived-agent-notes',
      description: 'Block edits and deletions of frozen archived Agent Notes during merge commits',
    },
  ],
};
