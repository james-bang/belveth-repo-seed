import { describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { ALL_PACKAGES } from '../../../bundle/default/src/index.ts';
import { applyWirePlan, planWiring, probeHost } from '../src/index.ts';

describe('@belveth/seed-core-adoption wiring', () => {
  it('wires pre-commit and GitHub Actions cleanly for a Python repo and stays idempotent', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-wire-py-'));
    try {
      writeFileSync(join(dir, 'pyproject.toml'), '[project]\nname = "demo"\n[tool.ruff]\n');
      const profile = probeHost(dir, { bundles: ['default'], packages: ALL_PACKAGES.map((p) => p.id) });

      const plan = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES });
      expect(plan.hasConflicts).toBe(false);
      expect(plan.hookProvider).toBe('pre-commit');
      expect(plan.ciProvider).toBe('github');
      applyWirePlan(dir, plan);

      const preCommit = parseYaml(readFileSync(join(dir, '.pre-commit-config.yaml'), 'utf8')) as {
        repos: Array<{ repo: string; hooks: Array<{ id: string }> }>;
      };
      expect(preCommit.repos[0]?.repo).toBe('local');
      expect(preCommit.repos[0]?.hooks.some((h) => h.id === 'repo-seed-gates-fast-pre-push')).toBe(true);

      const workflow = parseYaml(readFileSync(join(dir, '.github/workflows/repo-seed.yml'), 'utf8')) as {
        name: string;
        jobs: { gates: { steps: Array<{ run?: string }> } };
      };
      expect(workflow.name).toBe('Repo Seed Gates');
      expect(workflow.jobs.gates.steps.some((s) => s.run?.includes('repo-seed gates --mode ci'))).toBe(true);

      // Re-running wire is idempotent
      const second = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES });
      expect(second.hasConflicts).toBe(false);
      expect(second.operations.every((op) => op.action === 'preserve')).toBe(true);

      // Local edit to managed workflow triggers conflict without --force
      writeFileSync(
        join(dir, '.github/workflows/repo-seed.yml'),
        `${readFileSync(join(dir, '.github/workflows/repo-seed.yml'), 'utf8')}# custom edit\n`,
      );
      const conflictPlan = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES });
      expect(conflictPlan.hasConflicts).toBe(true);
      expect(conflictPlan.operations.find((op) => op.path === '.github/workflows/repo-seed.yml')?.action).toBe('conflict');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('extends an existing host lefthook.yml non-destructively via .agents/lefthook.repo-seed.yml', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-wire-lh-'));
    try {
      writeFileSync(join(dir, 'package.json'), '{"name":"demo","scripts":{"test":"echo ok"}}\n');
      writeFileSync(
        join(dir, 'lefthook.yml'),
        '# Host hooks\npre-commit:\n  jobs:\n    - name: host-lint\n      run: npm run lint\n',
      );
      const profile = probeHost(dir, { bundles: ['default'], packages: ALL_PACKAGES.map((p) => p.id) });

      const plan = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES, ci: 'none' });
      expect(plan.hasConflicts).toBe(false);
      expect(plan.hookProvider).toBe('lefthook');
      applyWirePlan(dir, plan);

      expect(existsSync(join(dir, '.agents/lefthook.repo-seed.yml'))).toBe(true);
      const updatedHost = readFileSync(join(dir, 'lefthook.yml'), 'utf8');
      expect(updatedHost).toContain('# Host hooks');
      expect(updatedHost).toContain('host-lint');
      const parsedHost = parseYaml(updatedHost) as { extends?: string[] };
      expect(parsedHost.extends).toContain('.agents/lefthook.repo-seed.yml');

      // Re-running stays idempotent
      const second = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES, ci: 'none' });
      expect(second.hasConflicts).toBe(false);
      expect(second.operations.every((op) => op.action === 'preserve')).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('merges Repo Seed local hooks into an existing host .pre-commit-config.yaml without clobbering host repos', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-wire-pc-'));
    try {
      writeFileSync(join(dir, 'pyproject.toml'), '[project]\nname = "demo"\n');
      writeFileSync(
        join(dir, '.pre-commit-config.yaml'),
        [
          '# Host pre-commit',
          'repos:',
          '  - repo: https://github.com/astral-sh/ruff-pre-commit',
          '    rev: v0.8.0',
          '    hooks:',
          '      - id: ruff',
          '',
        ].join('\n'),
      );
      const profile = probeHost(dir, { bundles: ['default'], packages: ALL_PACKAGES.map((p) => p.id) });

      const plan = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES, ci: 'none' });
      expect(plan.hasConflicts).toBe(false);
      applyWirePlan(dir, plan);

      const content = readFileSync(join(dir, '.pre-commit-config.yaml'), 'utf8');
      expect(content).toContain('# Host pre-commit');
      const parsed = parseYaml(content) as { repos: Array<{ repo: string; hooks: Array<{ id: string }> }> };
      expect(parsed.repos.some((r) => r.repo.includes('ruff-pre-commit'))).toBe(true);
      expect(
        parsed.repos.some(
          (r) => r.repo === 'local' && r.hooks.some((h) => h.id === 'repo-seed-gates-fast-pre-push'),
        ),
      ).toBe(true);

      // Second run preserves
      const second = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES, ci: 'none' });
      expect(second.hasConflicts).toBe(false);
      expect(second.operations.every((op) => op.action === 'preserve')).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
