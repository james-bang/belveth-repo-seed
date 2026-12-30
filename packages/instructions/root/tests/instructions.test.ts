import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { probeHost } from '../../../core/adoption/src/index.ts';
import { checkDocBudgets, instructionsRootPackage } from '../src/index.ts';

describe('@belveth/seed-instructions-root', () => {
  it('passes when AGENTS.md is within budget and fails when over ceiling or unbudgeted nested AGENTS.md exists', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-budgets-'));
    try {
      writeFileSync(join(dir, 'AGENTS.md'), '# AGENTS.md\n\nShort entry.\n');
      const profile = probeHost(dir, { bundles: ['default'], packages: ['instructions/root'] });

      expect(checkDocBudgets({ repoRoot: dir, profile }).status).toBe('passed');

      // Negative control 1: unbudgeted nested AGENTS.md
      mkdirSync(join(dir, 'docs'), { recursive: true });
      writeFileSync(join(dir, 'docs/AGENTS.md'), '# Docs rules\n');
      const nestedRes = checkDocBudgets({ repoRoot: dir, profile });
      expect(nestedRes.status).toBe('findings');
      expect(nestedRes.diagnostics[0]?.code).toBe('doc-budgets/unbudgeted-agents-md');

      // Negative control 2: exceed ceiling
      const tightProfile = {
        ...profile,
        checks: {
          ...profile.checks,
          budgets: [
            { path: 'AGENTS.md', target: 2, ceiling: 3, unit: 'tokens_approx' as const },
            { path: 'docs/AGENTS.md', target: 50, ceiling: 100, unit: 'tokens_approx' as const },
          ],
        },
      };
      const overRes = checkDocBudgets({ repoRoot: dir, profile: tightProfile });
      expect(overRes.status).toBe('findings');
      expect(overRes.diagnostics[0]?.code).toBe('doc-budgets/over-ceiling');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('renders a slotted AGENTS.md entry routing all enabled default skills', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-entry-'));
    try {
      const profile = probeHost(dir, {
        bundles: ['default'],
        packages: ['instructions/root', 'docs/conventions', 'engineering/review', 'verification/gates'],
      });
      const artifacts = instructionsRootPackage.render({
        repoRoot: dir,
        profile,
        enabledPackages: new Set(profile.packages),
      });
      expect(artifacts).toHaveLength(1);
      expect(artifacts[0]?.zone).toBe('slotted');
      expect(artifacts[0]?.content).toContain('seed-code-review');
      expect(artifacts[0]?.content).toContain('seed-pre-push-checks');
      expect(artifacts[0]?.content).toContain('seed-doc-writing');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
