import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

test('reports pinned commits and independent dirty layers through the CLI, or stops on ambiguous input', t => {
  const root = mkdtempSync(join(tmpdir(), 'seed-scope-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...args: string[]) => execFileSync('git', ['-c', 'user.name=Tester', '-c', 'user.email=test@example.org', ...args], { cwd: root, encoding: 'utf8' }).trim();
  const scope = (base: string, head = 'HEAD', hookEnv: NodeJS.ProcessEnv = {}) => spawnSync(process.execPath, [
    resolve(import.meta.dirname, '../../dist/cli.js'), '--project', root, '--json', 'change-scope', '--base', base, '--head', head,
  ], { encoding: 'utf8', env: { ...process.env, ...hookEnv } });
  git('init', '-q', '-b', 'main');
  const write = (name: string, body: string) => writeFileSync(join(root, name), body);
  write('old name', 'text'); write('edit', 'initial');
  git('add', '.'); git('commit', '-qm', 'base');
  const base = git('rev-parse', 'HEAD');
  git('mv', 'old name', 'new name');
  git('update-index', '--add', '--cacheinfo', '160000,' + base + ',submodule');
  git('commit', '-qm', 'range');
  const head = git('rev-parse', 'HEAD');
  git('config', 'diff.ignoreSubmodules', 'all');
  write('edit', 'staged'); git('add', 'edit'); write('edit', 'unstaged');
  const odd = process.platform === 'win32' ? 'new file' : 'new\nfile';
  write(odd, 'new');
  const result = scope(base);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const report = JSON.parse(result.stdout);
  assert.deepEqual(report.resolved, { baseSha: base, headSha: head, mergeBaseSha: base, worktreeHeadSha: head });
  assert.deepEqual(report.paths.committed, ['new name', 'old name', 'submodule']);
  assert.deepEqual(report.paths.staged, ['edit']);
  assert.ok(report.paths.unstaged.includes('edit'));
  assert.deepEqual(report.paths.untracked, [odd]);
  assert.deepEqual(JSON.parse(scope(head).stdout).paths.committed, []);
  assert.equal(JSON.parse(scope(base, base).stdout).resolved.worktreeHeadSha, head);
  const other = mkdtempSync(join(tmpdir(), 'seed-hook-'));
  t.after(() => rmSync(other, { recursive: true, force: true }));
  git('init', '-q', other);
  const fromHook = scope(base, 'HEAD', { GIT_DIR: join(other, '.git'), GIT_WORK_TREE: other, GIT_INDEX_FILE: join(other, '.git/index') });
  assert.equal(fromHook.status, 0, fromHook.stdout + fromHook.stderr);
  assert.deepEqual(JSON.parse(fromHook.stdout), report);
  git('tag', 'main', base);
  assert.match(scope('main').stdout, /ambiguous/i);
  const tree = git('rev-parse', 'HEAD^{tree}');
  const branch = git('commit-tree', tree, '-p', base, '-m', 'other');
  const left = git('commit-tree', tree, '-p', head, '-p', branch, '-m', 'left');
  const right = git('commit-tree', tree, '-p', branch, '-p', head, '-m', 'right');
  const crisscross = scope(left, right);
  assert.equal(crisscross.status, 2);
  assert.match(crisscross.stdout, /unique merge base/);
  if (process.platform !== 'win32') {
    writeFileSync(Buffer.concat([Buffer.from(root + '/'), Buffer.from([0xff])]), '');
    const invalid = scope(base);
    assert.equal(invalid.status, 2);
    assert.match(invalid.stdout, /valid UTF-8/);
  }
});
