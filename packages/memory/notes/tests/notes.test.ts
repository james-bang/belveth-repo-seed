import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { probeHost } from '../../../core/adoption/src/index.ts';
import { runGit } from '../../../util/git/src/index.ts';
import {
  checkAgentNoteClassification,
  checkAgentNoteFormat,
  checkArchivedAgentNotes,
  memoryNotesPackage,
} from '../src/index.ts';

describe('@belveth/seed-memory-notes', () => {
  it('validates active note path, bug-fix class, and DSH 3-line header with status matching', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-notes-class-'));
    try {
      mkdirSync(join(dir, '.agents/notes/implemented/bug-fix'), { recursive: true });
      const notePath = join(dir, '.agents/notes/implemented/bug-fix/2026-12-30-sample.md');
      writeFileSync(
        notePath,
        '# Agent Note: Sample fix\n\nStatus: proposed\n\n## Problem\n',
      );
      const profile = probeHost(dir, { bundles: ['default'], packages: ['memory/notes'] });

      const mismatch = checkAgentNoteClassification({ repoRoot: dir, profile });
      expect(mismatch.status).toBe('findings');
      expect(mismatch.diagnostics[0]?.code).toBe('notes/status-mismatch');

      // Reject YAML frontmatter in favor of DSH native 3-line header
      writeFileSync(
        notePath,
        '---\ntype: Decision\ntitle: "Sample"\ndecision_status: implemented\n---\n\n## Problem\n',
      );
      const yamlBad = checkAgentNoteClassification({ repoRoot: dir, profile });
      expect(yamlBad.status).toBe('findings');
      expect(yamlBad.diagnostics[0]?.code).toBe('notes/invalid-header');

      // Valid DSH native header passes
      writeFileSync(
        notePath,
        '# Agent Note: Sample fix\n\nStatus: implemented\n\n## Problem\n',
      );
      expect(checkAgentNoteClassification({ repoRoot: dir, profile }).status).toBe('passed');

      // Reject rejected note without a reason
      mkdirSync(join(dir, '.agents/notes/rejected/architecture'), { recursive: true });
      const rejPath = join(dir, '.agents/notes/rejected/architecture/2026-12-30-no-reason.md');
      writeFileSync(rejPath, '# Agent Note: Dropped idea\n\nStatus: rejected\n\n## Problem\n');
      const noReason = checkAgentNoteClassification({ repoRoot: dir, profile });
      expect(noReason.status).toBe('findings');
      expect(noReason.diagnostics[0]?.code).toBe('notes/rejected-missing-reason');

      writeFileSync(rejPath, '# Agent Note: Dropped idea\n\nStatus: rejected — Too complex\n\n## Problem\n');
      expect(checkAgentNoteClassification({ repoRoot: dir, profile }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('rejects edits to already-archived notes relative to Git baseline', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-notes-archive-'));
    try {
      runGit(dir, ['init'], 'git init');
      mkdirSync(join(dir, '.agents/notes/archived/process'), { recursive: true });
      const archived = join(dir, '.agents/notes/archived/process/2026-01-01-old.md');
      writeFileSync(archived, '# Old archived note\n');
      runGit(dir, ['add', '-A'], 'git add');
      runGit(dir, ['-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-m', 'init'], 'commit');

      const profile = probeHost(dir, { bundles: ['default'], packages: ['memory/notes'] });
      expect(checkArchivedAgentNotes({ repoRoot: dir, profile }).status).toBe('passed');

      // Mutate archived note -> must fail
      writeFileSync(archived, '# Mutated archived note\n');
      const mutated = checkArchivedAgentNotes({ repoRoot: dir, profile });
      expect(mutated.status).toBe('findings');
      expect(mutated.diagnostics[0]?.code).toBe('notes/archived-mutated');

      // Stage mutation then restore working tree -> staged diff must still fail
      runGit(dir, ['add', '.agents/notes/archived/process/2026-01-01-old.md'], 'stage mutation');
      writeFileSync(archived, '# Old archived note\n');
      const stagedOnly = checkArchivedAgentNotes({ repoRoot: dir, profile });
      expect(stagedOnly.status).toBe('findings');
      expect(stagedOnly.diagnostics.some((d) => d.message.includes('staged'))).toBe(true);

      // Delete entire archived directory -> must fail instead of skipping
      runGit(dir, ['reset', '--hard', 'HEAD'], 'reset');
      rmSync(join(dir, '.agents/notes/archived'), { recursive: true, force: true });
      const deletedDir = checkArchivedAgentNotes({ repoRoot: dir, profile });
      expect(deletedDir.status).toBe('findings');
      expect(deletedDir.diagnostics[0]?.code).toBe('notes/archived-mutated');

      // Explicit invalid --base must fail instead of skipping
      const badBase = checkArchivedAgentNotes({ repoRoot: dir, profile, baseCommit: 'nonexistent-ref' });
      expect(badBase.status).toBe('findings');
      expect(badBase.diagnostics[0]?.code).toBe('notes/invalid-base');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('enforces lifecycle headings, banned proposal headings, and alternatives in agent-note-format', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-notes-fmt-'));
    try {
      mkdirSync(join(dir, '.agents/notes/implemented/architecture'), { recursive: true });
      const notePath = join(dir, '.agents/notes/implemented/architecture/2026-12-30-sample.md');
      writeFileSync(
        notePath,
        [
          '# Agent Note: Sample',
          '',
          'Status: implemented',
          '',
          '## Proposal',
          'Still proposal-era.',
          'XXX: legacy ADR/Agent Note body format',
          '',
          '```md',
          '## Decision',
          '```',
          '',
        ].join('\n'),
      );
      const profile = probeHost(dir, { bundles: ['default'], packages: ['memory/notes'] });
      const bad = checkAgentNoteFormat({ repoRoot: dir, profile });
      expect(bad.status).toBe('findings');
      const codes = bad.diagnostics.map((d) => d.code);
      expect(codes).toContain('notes/first-heading-problem');
      expect(codes).toContain('notes/missing-section');
      expect(codes).toContain('notes/banned-implemented-heading');
      expect(codes).toContain('notes/missing-alternatives');
      expect(codes).toContain('notes/retired-legacy-marker');

      writeFileSync(
        notePath,
        [
          '# Agent Note: Sample',
          '',
          'Status: implemented',
          '',
          '## Problem',
          'Need a clear contract.',
          '',
          '## Decision',
          'Enforce lifecycle headings.',
          '',
          '## Alternatives considered',
          'Manual review only.',
          '',
          '## Consequences',
          'Fails fast in CI.',
          '',
        ].join('\n'),
      );
      expect(checkAgentNoteFormat({ repoRoot: dir, profile }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('skips creating .agents/notes when host already uses docs/adr', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-notes-adr-'));
    try {
      mkdirSync(join(dir, 'docs/adr'), { recursive: true });
      const profile = probeHost(dir, { bundles: ['default'], packages: ['memory/notes'] });
      expect(profile.options.notes_mode).toBe('existing-adr');
      const rendered = memoryNotesPackage.render({
        repoRoot: dir,
        profile,
        enabledPackages: new Set(profile.packages),
      });
      expect(rendered).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
