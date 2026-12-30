import { describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { probeHost, type HostProfile } from '../../../core/adoption/src/index.ts';
import { runGit } from '../../../util/git/src/index.ts';
import { computeChangeScope, isDocsOnlyChangeScope, resolveAutoBaseRef, runUnifiedGates } from '../src/index.ts';

describe('@belveth/seed-verification-gates', () => {
  it('separates committed, staged, unstaged, and untracked paths accurately', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-change-scope-'));
    try {
      runGit(dir, ['init', '-b', 'main'], 'git init');
      writeFileSync(join(dir, 'base.txt'), 'v1\n');
      runGit(dir, ['add', '-A'], 'git add base');
      runGit(dir, ['-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-m', 'base'], 'commit base');

      runGit(dir, ['checkout', '-b', 'feat'], 'checkout feat');
      writeFileSync(join(dir, 'committed.txt'), 'c1\n');
      runGit(dir, ['add', 'committed.txt'], 'stage committed');
      runGit(dir, ['-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-m', 'feat'], 'commit feat');

      writeFileSync(join(dir, 'staged.txt'), 's1\n');
      runGit(dir, ['add', 'staged.txt'], 'stage file');

      writeFileSync(join(dir, 'base.txt'), 'v2 unstaged\n');
      writeFileSync(join(dir, 'untracked.txt'), 'u1\n');

      const report = computeChangeScope(dir, 'main', 'HEAD');
      expect(report.committed).toEqual(['committed.txt']);
      expect(report.staged).toEqual(['staged.txt']);
      expect(report.unstaged).toEqual(['base.txt']);
      expect(report.untracked).toEqual(['untracked.txt']);
      expect(isDocsOnlyChangeScope(report)).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('orchestrates built-in checks and host commands across fast, ci, and full modes', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-gates-run-'));
    try {
      runGit(dir, ['init', '-b', 'main'], 'git init');
      writeFileSync(join(dir, 'README.md'), '# Demo\n');
      runGit(dir, ['add', '-A'], 'git add');
      runGit(dir, ['-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-m', 'init'], 'commit');

      // Docs-only change relative to main
      writeFileSync(join(dir, 'README.md'), '# Demo updated\n');

      const baseProfile = probeHost(dir, { bundles: ['default'], packages: ['verification/gates'] });
      const profile: HostProfile = {
        ...baseProfile,
        host: {
          ...baseProfile.host,
          commands: {
            ...baseProfile.host.commands,
            lint: { status: 'configured', cmd: 'node -e "process.stdout.write(\'lint-ok\')"' },
            test_unit: { status: 'configured', cmd: 'node -e "process.stdout.write(\'test-ok\')"' },
            verify_entry: { status: 'configured', cmd: 'node -e "process.stdout.write(\'entry-ok\')"' },
          },
        },
      };

      const passCheck = {
        id: 'dummy-check',
        run: () => ({ checkId: 'dummy-check', status: 'passed' as const, filesChecked: 1, diagnostics: [] }),
      };

      // fast mode + docs-only scope skips host commands while running built-in checks
      const fastDocs = runUnifiedGates({
        repoRoot: dir,
        profile,
        checks: [passCheck],
        mode: 'fast',
        baseRef: 'main',
        computeScope: computeChangeScope,
      });
      expect(fastDocs.status).toBe('passed');
      expect(fastDocs.docsOnlyScope).toBe(true);
      expect(fastDocs.steps.find((s) => s.id === 'dummy-check')?.status).toBe('passed');
      expect(fastDocs.steps.find((s) => s.id === 'host:lint')?.status).toBe('skipped');
      expect(fastDocs.steps.find((s) => s.id === 'host:test_unit')?.status).toBe('skipped');
      expect(fastDocs.steps.find((s) => s.id === 'host:verify_entry')?.status).toBe('skipped');

      // full mode runs all configured host commands even on docs-only diff
      const fullRun = runUnifiedGates({
        repoRoot: dir,
        profile,
        checks: [passCheck],
        mode: 'full',
        baseRef: 'main',
        computeScope: computeChangeScope,
      });
      expect(fullRun.status).toBe('passed');
      expect(fullRun.steps.find((s) => s.id === 'host:lint')?.output).toBe('lint-ok');
      expect(fullRun.steps.find((s) => s.id === 'host:test_unit')?.output).toBe('test-ok');
      expect(fullRun.steps.find((s) => s.id === 'host:verify_entry')?.output).toBe('entry-ok');

      // Failing host command marks overall report failed
      const failingProfile: HostProfile = {
        ...profile,
        host: {
          ...profile.host,
          commands: {
            ...profile.host.commands,
            lint: { status: 'configured', cmd: 'node -e "process.stderr.write(\'boom\'); process.exit(1)"' },
          },
        },
      };
      const failedRun = runUnifiedGates({
        repoRoot: dir,
        profile: failingProfile,
        checks: [passCheck],
        mode: 'ci',
        failFast: true,
        computeScope: computeChangeScope,
      });
      expect(failedRun.status).toBe('failed');
      expect(failedRun.steps.find((s) => s.id === 'host:lint')?.status).toBe('failed');
      expect(failedRun.steps.find((s) => s.id === 'host:lint')?.exitCode).toBe(1);
      // failFast stopped before test_unit
      expect(failedRun.steps.find((s) => s.id === 'host:test_unit')).toBeUndefined();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('keeps old path on git mv source->README.md, treats docs/code.ts as non-doc, and resolves auto-base', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-gates-mv-'));
    try {
      runGit(dir, ['init', '-b', 'main'], 'git init');
      writeFileSync(join(dir, 'main.js'), 'export const x = 1;\n');
      runGit(dir, ['add', '-A'], 'git add');
      runGit(dir, ['-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-m', 'init'], 'commit');

      // git mv main.js README.md must still include main.js so fast mode does NOT skip tests
      runGit(dir, ['mv', 'main.js', 'README.md'], 'git mv');
      const scope = computeChangeScope(dir, 'HEAD', 'HEAD');
      expect(scope.staged).toContain('main.js');
      expect(scope.staged).toContain('README.md');
      expect(isDocsOnlyChangeScope(scope)).toBe(false);

      // docs/code.ts must NOT be classified as docs-only
      expect(
        isDocsOnlyChangeScope({
          ...scope,
          committed: [],
          staged: ['docs/code.ts'],
          unstaged: [],
          untracked: [],
        }),
      ).toBe(false);

      // Commit on main with no remote -> resolveAutoBaseRef returns undefined (never truncates to HEAD~1)
      runGit(dir, ['-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-m', 'rename'], 'commit rename');
      expect(resolveAutoBaseRef(dir, 'main', {})).toBeUndefined();

      // PRE_COMMIT_FROM_REF takes precedence when valid and non-zero
      const baseSha = runGit(dir, ['rev-parse', 'HEAD~1'], 'rev-parse base').toString('utf8').trim();
      expect(resolveAutoBaseRef(dir, 'main', { PRE_COMMIT_FROM_REF: baseSha })).toBe(baseSha);
      expect(
        resolveAutoBaseRef(dir, 'main', { PRE_COMMIT_FROM_REF: '0000000000000000000000000000000000000000' }),
      ).toBeUndefined();

      // Non-origin remote `backup/main` 2 commits behind HEAD is discovered even when `main` tracks a closer `origin/main`
      const renameSha = runGit(dir, ['rev-parse', 'HEAD'], 'rev-parse rename').toString('utf8').trim();
      runGit(dir, ['update-ref', 'refs/remotes/backup/main', baseSha], 'create backup/main ref');
      runGit(dir, ['update-ref', 'refs/remotes/origin/main', renameSha], 'create origin/main ref');
      runGit(dir, ['config', 'remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*'], 'set origin fetch refspec');
      runGit(dir, ['config', 'branch.main.remote', 'origin'], 'set branch remote');
      runGit(dir, ['config', 'branch.main.merge', 'refs/heads/main'], 'set branch merge');
      expect(runGit(dir, ['rev-parse', '--verify', '@{upstream}'], 'verify upstream').toString('utf8').trim()).toBe(renameSha);
      writeFileSync(join(dir, 'README.md'), '# docs commit 2\n');
      runGit(dir, ['add', 'README.md'], 'stage docs');
      runGit(dir, ['-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-m', 'docs'], 'commit docs');
      expect(resolveAutoBaseRef(dir, 'main', {})).toBe('backup/main');
      const multiScope = computeChangeScope(dir, 'backup/main', 'HEAD');
      expect(multiScope.committed).toContain('main.js');
      expect(isDocsOnlyChangeScope(multiScope)).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
