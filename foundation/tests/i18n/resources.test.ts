import { writeHostConfig } from '../../../tests/helpers/config.ts';
import { permissionSkip } from '../../../tests/cli/permissions.ts';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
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
  const refs = () => { const result = spawnSync('git', ['for-each-ref', '--format=%(refname) %(objectname)', 'refs/dsh/translation-pairing/snapshots/'], { cwd: root, env, encoding: 'utf8' }); assert.equal(result.status, 0, result.stderr); return result.stdout; };
  return { root, configure, invoke, refs };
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

test('explicit missing or external terminology fails instead of using a default', t => {
  const { root, configure, invoke } = fixture(t);
  mkdirSync(join(root, '.agents/references/i18n'), { recursive: true });
  writeFileSync(join(root, '.agents/references/i18n/terminology.md'), '# Default terminology\n');
  for (const [path, expected] of [['missing.md', /ENOENT/], ['../outside.md', /Path outside project/], [join(root, 'rules/terms.md'), /project-relative file path/]] as const) {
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
  const template = readFileSync(resolve(import.meta.dirname, '../../../foundation/assets/references/i18n/translation-prompt.md'), 'utf8');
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
  const template = readFileSync(resolve(import.meta.dirname, '../../../foundation/assets/references/i18n/translation-prompt.md'));
  writeFileSync(join(root, '.agents/references/i18n/translation-prompt.md'), template);
  symlinkSync(resolve(import.meta.dirname, '../../../foundation/assets/references/i18n/translation-prompt.md'), join(root, 'linked-prompt.md'));
  for (const [prompt, expected] of [['missing.md', /ENOENT/], ['../outside.md', /Path outside project/], [join(root, 'rules/prompt.md'), /i18n.prompt/], ['linked-prompt.md', /Path outside project/], ['', /i18n.prompt/], [7, /i18n.prompt/]] as const) {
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
  writeFileSync(join(root, 'rules/prompt.md'), readFileSync(resolve(import.meta.dirname, '../../../foundation/assets/references/i18n/translation-prompt.md')));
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


test('legacy inputs remain usable only when explicitly selected', t => {
  const { root, invoke, refs } = fixture(t);
  mkdirSync(join(root, 'docs/i18n'), { recursive: true });
  const template = readFileSync(resolve(import.meta.dirname, '../../../foundation/assets/references/i18n/translation-prompt.md'), 'utf8');
  writeFileSync(join(root, 'docs/i18n/translation-prompt.md'), template.replace('# Translation Prompt', '# Translation Prompt\n\nLEGACY_SELECTED_TEMPLATE'));
  writeFileSync(join(root, 'docs/i18n/terminology.md'), '| English | 中文 |\n|---|---|\n| UniqueDirectory | 保留旧术语标记 |\n');
  writeHostConfig(root, { i18n: { include: ['docs/guide.md'], ignore: [], excluded: [], terminology: 'docs/i18n/terminology.md', prompt: 'docs/i18n/translation-prompt.md' } });
  const config = readFileSync(join(root, '.agents/repo-seed-config.yml'));
  const record = readFileSync(join(root, 'docs/guide.i18n.yaml'));
  const beforeRefs = refs();
  const result = invoke('check-prompt', '--snapshot');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /LEGACY_SELECTED_TEMPLATE/);
  assert.match(result.stdout, /保留旧术语标记/);
  assert.match(invoke('brief', 'docs/guide.md').stdout, /保留旧术语标记/);
  assert.deepEqual(readFileSync(join(root, '.agents/repo-seed-config.yml')), config);
  assert.deepEqual(readFileSync(join(root, 'docs/guide.i18n.yaml')), record);
  assert.equal(refs(), beforeRefs);
  writeHostConfig(root, { i18n: { include: ['docs/guide.md'], ignore: [], excluded: [] } });
  const missingDefault = invoke('check-prompt', '--json');
  assert.equal(missingDefault.status, 2, missingDefault.stdout);
  assert.match(missingDefault.stdout, /ENOENT.*references.*translation-prompt/);
});

test('init and explicit relocation preserve custom inputs, host comments and recovery records', t => {
  const { root, invoke, refs } = fixture(t);
  mkdirSync(join(root, 'docs/i18n'), { recursive: true });
  const template = readFileSync(resolve(import.meta.dirname, '../../../foundation/assets/references/i18n/translation-prompt.md'), 'utf8');
  writeFileSync(join(root, 'docs/i18n/translation-prompt.md'), template.replace('# Translation Prompt', '# Translation Prompt\n\nMIGRATED_CUSTOM_TEMPLATE'));
  writeFileSync(join(root, 'docs/i18n/terminology.md'), '| English | 中文 |\n|---|---|\n| UniqueDirectory | 迁移术语标记 |\n');
  writeFileSync(join(root, 'docs/i18n/host-owned.md'), '# Host-owned reading\n\nKeep this unrelated document.\n');
  writeHostConfig(root, { checks: ['docs', 'i18n'], docs: { include: ['docs/**/*.md', '.agents/references/**/*.md'], ignore: [], budgets: {} }, i18n: { include: ['docs/guide.md'], ignore: [], excluded: [], terminology: 'docs/i18n/terminology.md', prompt: 'docs/i18n/translation-prompt.md' } });
  const configPath = join(root, '.agents/repo-seed-config.yml');
  writeFileSync(configPath, '# Preserve host comment\n' + readFileSync(configPath, 'utf8'));
  const config = readFileSync(configPath);
  const record = readFileSync(join(root, 'docs/guide.i18n.yaml'));
  const beforeRefs = refs();
  const initialized = spawnSync(process.execPath, [resolve(import.meta.dirname, '../../../dist/cli.js'), '--project', root, 'init'], { cwd: tmpdir(), encoding: 'utf8' });
  assert.equal(initialized.status, 0, initialized.stderr);
  assert.deepEqual(readFileSync(configPath), config);
  assert.equal(readdirSync(join(root, '.agents/references/i18n')).length, 9);
  const before = invoke('check-prompt', '--snapshot');
  assert.equal(before.status, 0, before.stderr);
  assert.match(before.stdout, /MIGRATED_CUSTOM_TEMPLATE/);
  assert.match(before.stdout, /迁移术语标记/);
  mkdirSync(join(root, '.agents/i18n'), { recursive: true });
  for (const name of ['terminology.md', 'translation-prompt.md']) renameSync(join(root, 'docs/i18n', name), join(root, '.agents/i18n', name));
  writeFileSync(configPath, config.toString().replace('docs/i18n/terminology.md', '.agents/i18n/terminology.md').replace('docs/i18n/translation-prompt.md', '.agents/i18n/translation-prompt.md'));
  const after = invoke('check-prompt', '--snapshot');
  assert.equal(after.status, 0, after.stderr);
  assert.equal(after.stdout, before.stdout);
  assert.match(invoke('brief', 'docs/guide.md').stdout, /迁移术语标记/);
  assert.match(readFileSync(configPath, 'utf8'), /^# Preserve host comment/);
  assert.equal(readFileSync(join(root, 'docs/i18n/host-owned.md'), 'utf8'), '# Host-owned reading\n\nKeep this unrelated document.\n');
  assert.deepEqual(readFileSync(join(root, 'docs/guide.i18n.yaml')), record);
  assert.equal(refs(), beforeRefs);
});

test('confined directory aliases supply the selected terminology and template without writes', t => {
  const { root, invoke, refs } = fixture(t);
  writeFileSync(join(root, 'rules/prompt.md'), readFileSync(resolve(import.meta.dirname, '../../../foundation/assets/references/i18n/translation-prompt.md')));
  symlinkSync('rules', join(root, 'shared'), 'dir');
  writeHostConfig(root, { i18n: { include: ['docs/*.md'], ignore: [], excluded: [], terminology: 'shared/terms.md', prompt: 'shared/prompt.md' } });
  const before = refs();
  const terms = readFileSync(join(root, 'rules/terms.md'));
  const prompt = readFileSync(join(root, 'rules/prompt.md'));
  const brief = invoke('brief', 'docs/guide.md');
  assert.equal(brief.status, 0, brief.stderr);
  assert.match(brief.stdout, /唯一术语标记/);
  const checked = invoke('check-prompt', '--snapshot');
  assert.equal(checked.status, 0, checked.stderr);
  assert.match(checked.stdout, /唯一术语标记/);
  assert.deepEqual(readFileSync(join(root, 'rules/terms.md')), terms);
  assert.deepEqual(readFileSync(join(root, 'rules/prompt.md')), prompt);
  assert.equal(refs(), before);
});

test('outside-project, dangling and cyclic input aliases fail explicitly', t => {
  const { root, configure, invoke } = fixture(t);
  const outside = mkdtempSync(join(tmpdir(), 'bv-outside-terms-'));
  t.after(() => rmSync(outside, { recursive: true, force: true }));
  writeFileSync(join(outside, 'terms.md'), '# External terminology\n');
  symlinkSync(outside, join(root, 'outside'), 'dir');
  symlinkSync('absent.md', join(root, 'dangling.md'));
  symlinkSync('cycle.md', join(root, 'cycle.md'));
  for (const [path, expected] of [['outside/terms.md', /Path outside project/], ['dangling.md', /ENOENT/], ['cycle.md', /ELOOP/]] as const) {
    configure(path);
    const result = invoke('brief', 'docs/guide.md', '--json');
    assert.equal(result.status, 2, result.stdout + result.stderr);
    assert.match(result.stdout, expected);
  }
  assert.equal(readFileSync(join(outside, 'terms.md'), 'utf8'), '# External terminology\n');
});
