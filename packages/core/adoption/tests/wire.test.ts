import { describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { ALL_PACKAGES } from '../../../bundle/default/src/index.ts';
import { applyWirePlan, globToPreCommitRegex, planWiring, probeHost } from '../src/index.ts';

describe('@belveth/seed-core-adoption wiring', () => {
  it('converts brace and double-star globs into valid pre-commit regexes', () => {
    const i18nRe = new RegExp(globToPreCommitRegex('*.{zh.md,i18n.yaml}'));
    expect(i18nRe.test('root.zh.md')).toBe(true);
    expect(i18nRe.test('docs/guide.zh.md')).toBe(true);
    expect(i18nRe.test('docs/guide.i18n.yaml')).toBe(true);
    expect(i18nRe.test('docs/guide.md')).toBe(false);

    const vendorRe = new RegExp(globToPreCommitRegex('vendor/**'));
    expect(vendorRe.test('vendor/lib/index.js')).toBe(true);
    expect(vendorRe.test('vendor/README.md')).toBe(true);
    expect(vendorRe.test('src/vendor/lib.js')).toBe(false);
  });

  it('wires pre-commit and version-pinned GitHub Actions cleanly for a Python repo and stays idempotent', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-wire-py-'));
    try {
      writeFileSync(join(dir, 'pyproject.toml'), '[project]\nname = "demo"\n[tool.ruff]\n');
      const profile = probeHost(dir, { bundles: ['default'], packages: ALL_PACKAGES.map((p) => p.id) });

      const plan = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES, seedVersion: '2.0.0-alpha.0' });
      expect(plan.hasConflicts).toBe(false);
      expect(plan.hookProvider).toBe('pre-commit');
      expect(plan.ciProvider).toBe('github');
      applyWirePlan(dir, plan);

      const preCommit = parseYaml(readFileSync(join(dir, '.pre-commit-config.yaml'), 'utf8')) as {
        repos: Array<{ repo: string; hooks: Array<{ id: string; always_run?: boolean; files?: string }> }>;
      };
      expect(preCommit.repos[0]?.repo).toBe('local');
      const archivedHook = preCommit.repos[0]?.hooks.find((h) => h.id === 'repo-seed-archived-agent-notes-pre-commit');
      expect(archivedHook?.always_run).toBe(true);
      expect(archivedHook?.files).toBeUndefined();

      const workflow = parseYaml(readFileSync(join(dir, '.github/workflows/repo-seed.yml'), 'utf8')) as {
        name: string;
        jobs: { gates: { steps: Array<{ run?: string }> } };
      };
      expect(workflow.name).toBe('Repo Seed Gates');
      expect(workflow.jobs.gates.steps.some((s) => s.run === 'npm install --global @belveth/repo-seed@2.0.0-alpha.0')).toBe(true);
      expect(
        workflow.jobs.gates.steps.some(
          (s) => s.run?.includes('0000000000000000000000000000000000000000') && s.run?.includes('repo-seed gates --mode ci'),
        ),
      ).toBe(true);

      // Re-running wire is idempotent
      const second = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES, seedVersion: '2.0.0-alpha.0' });
      expect(second.hasConflicts).toBe(false);
      expect(second.operations.every((op) => op.action === 'preserve')).toBe(true);

      // Local edit to managed workflow triggers conflict without --force
      writeFileSync(
        join(dir, '.github/workflows/repo-seed.yml'),
        `${readFileSync(join(dir, '.github/workflows/repo-seed.yml'), 'utf8')}# custom edit\n`,
      );
      const conflictPlan = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES, seedVersion: '2.0.0-alpha.0' });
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

      const plan = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES, seedVersion: '2.0.0-alpha.0', ci: 'none' });
      expect(plan.hasConflicts).toBe(false);
      expect(plan.hookProvider).toBe('lefthook');
      applyWirePlan(dir, plan);

      expect(existsSync(join(dir, '.agents/lefthook.repo-seed.yml'))).toBe(true);
      const updatedHost = readFileSync(join(dir, 'lefthook.yml'), 'utf8');
      expect(updatedHost).toContain('# Host hooks');
      expect(updatedHost).toContain('host-lint');
      const parsedHost = parseYaml(updatedHost) as { extends?: string[] };
      expect(parsedHost.extends).toContain('.agents/lefthook.repo-seed.yml');

      const second = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES, seedVersion: '2.0.0-alpha.0', ci: 'none' });
      expect(second.hasConflicts).toBe(false);
      expect(second.operations.every((op) => op.action === 'preserve')).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('preserves YAML anchors, custom repo-seed-* host hooks, and detects local edits in existing .pre-commit-config.yaml', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-wire-pc-'));
    try {
      writeFileSync(join(dir, 'pyproject.toml'), '[project]\nname = "demo"\n');
      writeFileSync(
        join(dir, '.pre-commit-config.yaml'),
        [
          '# Host pre-commit with anchors and custom hook',
          'repos:',
          '  - repo: local',
          '    hooks:',
          '      - id: host-a',
          '        name: Host A',
          '        entry: echo a',
          '        language: system',
          '        files: &python_files \'\\.py$\'',
          '      - id: host-b',
          '        name: Host B',
          '        entry: echo b',
          '        language: system',
          '        files: *python_files',
          '      - id: repo-seed-custom',
          '        name: Host Custom Hook',
          '        entry: echo custom',
          '        language: system',
          '',
        ].join('\n'),
      );
      const profile = probeHost(dir, { bundles: ['default'], packages: ALL_PACKAGES.map((p) => p.id) });

      const plan = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES, seedVersion: '2.0.0-alpha.0', ci: 'none' });
      expect(plan.hasConflicts).toBe(false);
      applyWirePlan(dir, plan);

      const content = readFileSync(join(dir, '.pre-commit-config.yaml'), 'utf8');
      expect(content).toContain('# Host pre-commit with anchors and custom hook');
      expect(content).toContain('&python_files');
      expect(content).toContain('*python_files');

      const parsed = parseYaml(content) as {
        repos: Array<{ repo: string; hooks: Array<{ id: string; files?: unknown }> }>;
      };
      const localHooks = parsed.repos[0]?.hooks ?? [];
      expect(localHooks.find((h) => h.id === 'host-b')?.files).toBe('\\.py$');
      expect(localHooks.some((h) => h.id === 'repo-seed-custom')).toBe(true);
      expect(localHooks.some((h) => h.id === 'repo-seed-gates-fast-pre-push')).toBe(true);

      // Re-run preserves
      const second = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES, seedVersion: '2.0.0-alpha.0', ci: 'none' });
      expect(second.hasConflicts).toBe(false);
      expect(second.operations.every((op) => op.action === 'preserve')).toBe(true);

      // Editing a Repo Seed hook triggers conflict instead of silently overwriting
      writeFileSync(
        join(dir, '.pre-commit-config.yaml'),
        content.replace('repo-seed gates --mode fast --auto-base', 'repo-seed gates --mode full'),
      );
      const conflictPlan = planWiring({ repoRoot: dir, profile, packages: ALL_PACKAGES, seedVersion: '2.0.0-alpha.0', ci: 'none' });
      expect(conflictPlan.hasConflicts).toBe(true);
      expect(conflictPlan.operations[0]?.action).toBe('conflict');

      // Modified Seed hook placed in a SECOND repo: local block also triggers conflict (never duplicates)
      writeFileSync(
        join(dir, '.pre-commit-config.yaml'),
        [
          'repos:',
          '  - repo: local',
          '    hooks:',
          '      - id: host-a',
          '        name: Host A',
          '        entry: echo a',
          '        language: system',
          '  - repo: local',
          '    hooks:',
          '      - id: repo-seed-gates-fast-pre-push',
          '        name: Modified in second local repo',
          '        entry: repo-seed gates --mode full',
          '        language: system',
          '',
        ].join('\n'),
      );
      const secondLocalConflict = planWiring({
        repoRoot: dir,
        profile,
        packages: ALL_PACKAGES,
        seedVersion: '2.0.0-alpha.0',
        ci: 'none',
      });
      expect(secondLocalConflict.hasConflicts).toBe(true);
      expect(secondLocalConflict.operations[0]?.action).toBe('conflict');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
