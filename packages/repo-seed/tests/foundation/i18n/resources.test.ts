import { writeHostConfig } from '../../helpers/config.ts';
import { permissionSkip } from '../../cli/permissions.ts';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';

function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'bv-project-terms-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' };
  const git = spawnSync('git', ['init', '--quiet'], { cwd: root, env, encoding: 'utf8' });
  assert.equal(git.status, 0, git.stderr);
  for (const dir of ['.agents', 'docs', 'rules']) mkdirSync(join(root, dir), { recursive: true });
  const manifest = { include: ['docs/*.md'], ignore: [], excluded: [], terminology: 'rules/terms.md' };
  const configure = (terminology: string) => writeHostConfig(root, { i18n: { ...manifest, terminology } });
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
  mkdirSync(join(root, '.agents/references/i18n'), { recursive: true });
  writeFileSync(join(root, '.agents/references/i18n/terminology.md'), '# Default terminology\n');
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

test('prompt snapshots consume configured template and terminology instead of stale defaults', t => {
  const { root, invoke } = fixture(t);
  const template = readFileSync(resolve(import.meta.dirname, '../../../assets/.agents/references/i18n/translation-prompt.md'), 'utf8');
  writeFileSync(join(root, 'rules/prompt.md'), template.replace('# Translation Prompt', '# Translation Prompt\n\nSELECTED_PROMPT_MARKER'));
  mkdirSync(join(root, '.agents/references/i18n'), { recursive: true });
  writeFileSync(join(root, '.agents/references/i18n/translation-prompt.md'), 'STALE_DEFAULT_PROMPT');
  writeFileSync(join(root, '.agents/references/i18n/terminology.md'), 'STALE_DEFAULT_TERMINOLOGY');
  writeHostConfig(root, { i18n: { include: ['docs/*.md'], ignore: [], excluded: [], terminology: 'rules/terms.md', prompt: 'rules/prompt.md' } });
  const before = readFileSync(join(root, '.agents/repo-seed-config.yml'));
  const result = invoke('check-prompt', '--snapshot');
  assert.equal(result.status, 0, result.stderr);
  const request = JSON.parse(result.stdout).request;
  assert.match(request.messages[0].content, /SELECTED_PROMPT_MARKER/);
  assert.match(request.messages[0].content, /唯一术语标记/);
  assert.doesNotMatch(result.stdout, /STALE_DEFAULT/);
  assert.deepEqual(readFileSync(join(root, '.agents/repo-seed-config.yml')), before);
  assert.match(invoke('brief', 'docs/guide.md').stdout, /唯一术语标记/);
});

test('prompt selection rejects invalid or inaccessible explicit files without fallback', t => {
  const { root, invoke } = fixture(t);
  mkdirSync(join(root, '.agents/references/i18n'), { recursive: true });
  const template = readFileSync(resolve(import.meta.dirname, '../../../assets/.agents/references/i18n/translation-prompt.md'));
  writeFileSync(join(root, '.agents/references/i18n/translation-prompt.md'), template);
  symlinkSync(resolve(import.meta.dirname, '../../../assets/.agents/references/i18n/translation-prompt.md'), join(root, 'linked-prompt.md'));
  for (const [prompt, expected] of [['missing.md', /ENOENT/], ['../outside.md', /Path outside project/], [join(root, 'rules/prompt.md'), /i18n.prompt/], ['linked-prompt.md', /Symlink is not supported/], ['', /i18n.prompt/], [7, /i18n.prompt/]] as const) {
    writeHostConfig(root, { i18n: { include: ['docs/*.md'], ignore: [], excluded: [], terminology: 'rules/terms.md', prompt } });
    const result = invoke('check-prompt', '--json');
    assert.equal(result.status, 2, result.stdout + result.stderr);
    assert.match(result.stdout, expected);
  }
});

test('brief does not open an unrelated missing template', t => {
  const { root, invoke } = fixture(t);
  writeHostConfig(root, { i18n: { include: ['docs/*.md'], ignore: [], excluded: [], terminology: 'rules/terms.md', prompt: 'missing-prompt.md' } });
  const result = invoke('brief', 'docs/guide.md');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /唯一术语标记/);
  assert.equal(invoke('check-prompt').status, 2);
});

test('unreadable selected terminology and template fail explicitly', { skip: permissionSkip }, t => {
  const { root, invoke } = fixture(t);
  writeFileSync(join(root, 'rules/prompt.md'), readFileSync(resolve(import.meta.dirname, '../../../assets/.agents/references/i18n/translation-prompt.md')));
  writeHostConfig(root, { i18n: { include: ['docs/*.md'], ignore: [], excluded: [], terminology: 'rules/terms.md', prompt: 'rules/prompt.md' } });
  for (const file of ['rules/terms.md', 'rules/prompt.md']) {
    chmodSync(join(root, file), 0o000);
    try {
      const result = invoke('check-prompt', '--json');
      assert.equal(result.status, 2, result.stdout + result.stderr);
      assert.match(result.stdout, /EACCES/);
    } finally {
      chmodSync(join(root, file), 0o644);
    }
  }
});

test('prompt contract failures identify the selected input files', t => {
  const { root, invoke } = fixture(t);
  writeFileSync(join(root, 'rules/broken-prompt.md'), '# Invalid template\n');
  writeHostConfig(root, { i18n: { include: ['docs/*.md'], ignore: [], excluded: [], terminology: 'rules/terms.md', prompt: 'rules/broken-prompt.md' } });
  const result = invoke('check-prompt', '--json');
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.equal(JSON.parse(result.stdout).diagnostics[0].file, 'rules/broken-prompt.md');
  assert.match(result.stdout, /missing.*template|missing.*模板正文/);
});
