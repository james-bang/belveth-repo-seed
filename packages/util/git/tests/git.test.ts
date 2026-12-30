import { describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cleanGitEnv, gitBlobHash, runGit } from '../src/index.ts';

describe('@belveth/seed-util-git', () => {
  it('computes Git blob hash matching git hash-object via private fd stdin', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-util-git-test-'));
    try {
      runGit(dir, ['init'], 'git init');
      const payload = Buffer.from('hello repo-seed v2\n', 'utf8');
      const hashFromGit = runGit(dir, ['hash-object', '--stdin'], 'hash-object', { input: payload })
        .toString('utf8')
        .trim();
      expect(gitBlobHash(payload)).toBe(hashFromGit);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('strips unrelated GIT_DIR while preserving worktree-local GIT_INDEX_FILE', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-util-git-env-'));
    try {
      runGit(dir, ['init'], 'git init');
      const gitDir = runGit(dir, ['rev-parse', '--absolute-git-dir'], 'git-dir').toString('utf8').trim();
      const localIndex = join(gitDir, 'index.lock');
      const cleaned = cleanGitEnv(dir, {
        ...process.env,
        GIT_DIR: '/tmp/other-repo/.git',
        GIT_INDEX_FILE: localIndex,
      });
      expect(cleaned.GIT_DIR).toBeUndefined();
      expect(cleaned.GIT_INDEX_FILE).toBe(localIndex);

      const stripped = cleanGitEnv(dir, {
        ...process.env,
        GIT_INDEX_FILE: '/tmp/outside-index',
      });
      expect(stripped.GIT_INDEX_FILE).toBeUndefined();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
