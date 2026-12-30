import { describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runGit } from '../../../util/git/src/index.ts';
import { computeChangeScope } from '../src/index.ts';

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
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
