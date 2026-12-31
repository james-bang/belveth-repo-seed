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

  it('excludes externals/ and vendor/ AGENTS.md from doc-budgets discovery', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-budgets-excl-'));
    try {
      writeFileSync(join(dir, 'AGENTS.md'), '# AGENTS.md\n\nShort entry.\n');
      mkdirSync(join(dir, 'externals/upstream-repo'), { recursive: true });
      writeFileSync(join(dir, 'externals/upstream-repo/AGENTS.md'), '# External upstream instructions\n');
      mkdirSync(join(dir, 'vendor/third-party'), { recursive: true });
      writeFileSync(join(dir, 'vendor/third-party/AGENTS.md'), '# Vendored instructions\n');

      const profile = probeHost(dir, { bundles: ['default'], packages: ['instructions/root'] });
      expect(profile.checks.budgets.map((b) => b.path)).toEqual(['AGENTS.md']);
      expect(checkDocBudgets({ repoRoot: dir, profile }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('renders a slotted AGENTS.md entry routing enabled skills and detected natural host homes', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-entry-'));
    try {
      mkdirSync(join(dir, 'docs/core-guidelines'), { recursive: true });
      writeFileSync(join(dir, 'docs/AGENTS.md'), '# Docs Guide\n');
      writeFileSync(join(dir, 'docs/testing.md'), '# Testing\n');
      writeFileSync(join(dir, 'docs/core-guidelines/README.md'), '# Core Guidelines\n');

      const profile = probeHost(dir, {
        bundles: ['default'],
        packages: ['instructions/root', 'docs/conventions', 'engineering/guidelines', 'engineering/review', 'verification/gates'],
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
      expect(artifacts[0]?.content).toContain('docs/AGENTS.md');
      expect(artifacts[0]?.content).toContain('docs/testing.md');
      expect(artifacts[0]?.content).toContain('docs/core-guidelines/README.md');
      expect(artifacts[0]?.content).not.toContain('.agents/local/');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
