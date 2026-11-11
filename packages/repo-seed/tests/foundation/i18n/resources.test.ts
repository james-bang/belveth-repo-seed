import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';

function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'bv-project-terms-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' };
  const git = spawnSync('git', ['init', '--quiet'], { cwd: root, env, encoding: 'utf8' });
  assert.equal(git.status, 0, git.stderr);
  for (const dir of ['.agents/config/i18n', 'docs', 'rules']) mkdirSync(join(root, dir), { recursive: true });
  const manifest = { include: ['docs/*.md'], ignore: [], excluded: [], terminology: 'rules/terms.md' };
  const configure = (terminology: string) => writeFileSync(join(root, '.agents/config/i18n/translation-pairing.manifest.json'), JSON.stringify({ ...manifest, terminology }));
  configure(manifest.terminology);
  writeFileSync(join(root, 'rules/terms.md'), '| English | 中文 |\n|---|---|\n| UniqueDirectory | 唯一术语标记 |\n');
  writeFileSync(join(root, 'docs/guide.md'), '# Guide\n\nEnglish | [中文](guide.zh.md)\n\nUniqueDirectory has an owner.\n');
  writeFileSync(join(root, 'docs/guide.zh.md'), '# 指南\n\n[English](guide.md) | 中文\n\n唯一目录有维护者。\n');
  const cli = resolve(import.meta.dirname, '../../../dist/cli.js');
  const invoke = (...args: string[]) => spawnSync(process.execPath, [cli, '--project', root, 'i18n', ...args], { cwd: tmpdir(), env, encoding: 'utf8' });
  const confirm = invoke('confirm', 'docs/guide.md');
  assert.equal(confirm.status, 0, confirm.stderr);
  writeFileSync(join(root, 'docs/guide.md'), readFileSync(join(root, 'docs/guide.md'), 'utf8').replace('has an owner.', 'has a responsible owner.'));
  return { root, configure, invoke };
}

test('brief uses configured terminology while docs contains only project content', t => {
  const { root, invoke } = fixture(t);
  const before = readFileSync(join(root, 'docs/guide.zh.md'));
  const result = invoke('brief', 'docs/guide.md');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /唯一术语标记/);
  assert.doesNotMatch(result.stdout, /docs\/i18n\/(?:terminology|translation-rules)\.md/);
  assert.deepEqual(readFileSync(join(root, 'docs/guide.zh.md')), before);
  assert.equal(existsSync(join(root, 'docs/i18n')), false);
  writeFileSync(join(root, 'docs/guide.zh.md'), before.toString() + '\n双侧修改。\n');
  const bothSides = invoke('brief', 'docs/guide.md');
  assert.equal(bothSides.status, 0, bothSides.stderr);
  assert.match(bothSides.stdout, /Whole-document update required/);
  assert.doesNotMatch(bothSides.stdout, /docs\/i18n\/(?:terminology|translation-rules)\.md/);
});

test('explicit missing, external or symlinked terminology fails instead of using a default', t => {
  const { root, configure, invoke } = fixture(t);
  mkdirSync(join(root, 'docs/i18n'));
  writeFileSync(join(root, 'docs/i18n/terminology.md'), '# Default terminology\n');
  symlinkSync(join(root, 'rules'), join(root, 'linked'), 'dir');
  for (const [path, expected] of [['missing.md', /ENOENT/], ['../outside.md', /Path outside project/], [join(root, 'rules/terms.md'), /project-relative file path/], ['linked/terms.md', /Symlink is not supported/]] as const) {
    configure(path);
    const result = invoke('brief', 'docs/guide.md', '--json');
    assert.equal(result.status, 2, result.stdout + result.stderr);
    const failure = JSON.parse(result.stdout);
    assert.equal(failure.status, 'failed');
    assert.match(failure.failures.map((entry: { message: string }) => entry.message).join('\n'), expected);
  }
});
