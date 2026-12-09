import { readHostConfig, writeDocsConfig, writeHostConfig } from '../helpers/config.ts';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';

const cli = resolve(import.meta.dirname, '../../dist/cli.js');
function host(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'repo-seed-config-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', DSH_ARCHIVE_BASE_REF: 'HEAD' };
  const write = (path: string, text: string) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
  const invoke = (project: string, ...args: string[]) => {
    const result = spawnSync(process.execPath, [cli, '--project', project, '--json', ...args], { cwd: tmpdir(), env, encoding: 'utf8' });
    assert.ifError(result.error);
    return { code: result.status, result: JSON.parse(result.stdout) };
  };
  const run = (...args: string[]) => invoke(root, ...args);
  const git = (...args: string[]) => {
    const result = spawnSync('git', args, { cwd: root, env, encoding: 'utf8' });
    assert.ifError(result.error); assert.equal(result.status, 0, result.stdout + result.stderr);
    return result.stdout;
  };
  const snapshot = () => Object.fromEntries(readdirSync(root, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => [join(entry.parentPath, entry.name).slice(root.length + 1), readFileSync(join(entry.parentPath, entry.name)).toString('base64')]));
  return { root, write, run, invoke, git, snapshot };
}

test('an existing configuration requires an explicit checks selection', t => {
  const { write, run, snapshot } = host(t);
  write('.agents/repo-seed-config.yml', 'pack: codebase-wiki\ncontent: {dir: wiki}\n');
  const before = snapshot();
  for (const args of [['init', '--checks', 'wiki'], ['lint'], ['resources', 'diff']]) {
    const failure = run(...args);
    assert.equal(failure.code, 2);
    assert.deepEqual(JSON.parse(failure.result.failures[0].message)[0].path, ['checks']);
    assert.deepEqual(snapshot(), before);
  }
});

test('fresh seed delivers one configuration and preserves all customized sections on repeat', t => {
  const { root, run, git } = host(t);
  git('init', '--quiet');
  git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--allow-empty', '--quiet', '-m', 'Baseline');
  const planned = run('init', '--checks', 'docs,wiki,notes,i18n', '--pack', 'codebase-wiki', '--dry-run');
  assert.equal(planned.code, 0);
  assert.equal(planned.result.entries.filter((entry: {path: string}) => entry.path === '.agents/repo-seed-config.yml').length, 1);
  assert.equal(run('init', '--checks', 'docs,wiki,notes,i18n', '--pack', 'codebase-wiki').code, 0);
  assert.equal(existsSync(join(root, '.belveth')), false);
  const config = readHostConfig(root);
  assert.ok(config.docs.include.includes('wiki/**/*.md'));
  assert.ok(config.i18n.include.length);
  writeHostConfig(root, {
    docs: { ...config.docs, include: ['handbook/**/*.md'], budgets: { 'README.md': 271 } },
    i18n: { include: ['handbook/**/*.md'], ignore: [], excluded: [] },
  });
  const before = readFileSync(join(root, '.agents/repo-seed-config.yml'));
  assert.equal(run('init').code, 0);
  assert.deepEqual(readFileSync(join(root, '.agents/repo-seed-config.yml')), before);
});

test('unified configuration preserves scope, confirmation history, cached input and ordinary-clone recovery', t => {
  const { root, write, run, invoke, git } = host(t);
  write('.agents/repo-seed-config.yml', 'checks: [docs, i18n]\n');
  writeDocsConfig(root, { include: ['docs/guide*.md'], ignore: [] });
  writeDocsConfig(root, { budgets: {"docs/guide.md":300} });
  writeHostConfig(root, { i18n: { include: ['docs/guide.md'], ignore: [], excluded: [], terminology: 'rules/terms.md' } });
  write('rules/terms.md', '| English | 中文 |\n|---|---|\n| Original | 原始术语标记 |\n');
  write('docs/guide.md', '# Guide\n\nEnglish | [中文](guide.zh.md)\n\nOriginal wording.\n');
  write('docs/guide.zh.md', '# 指南\n\n[English](guide.md) | 中文\n\n原始正文。\n');
  git('init', '--quiet', '--object-format=sha1', '--initial-branch=main');
  git('config', 'user.name', 'Configuration acceptance'); git('config', 'user.email', 'configuration@example.invalid');
  assert.equal(run('i18n', 'confirm', 'docs/guide.md').code, 0);
  const sidecar = readFileSync(join(root, 'docs/guide.i18n.yaml'));
  const config = readFileSync(join(root, '.agents/repo-seed-config.yml'));
  git('add', '.'); git('commit', '--quiet', '-m', 'Host configuration and recoverable pair');
  assert.deepEqual(readFileSync(join(root, '.agents/repo-seed-config.yml')), config);
  assert.deepEqual(readFileSync(join(root, 'docs/guide.i18n.yaml')), sidecar);
  assert.equal(run('lint').code, 0);
  assert.equal(run('init').code, 0);
  assert.deepEqual(readFileSync(join(root, '.agents/repo-seed-config.yml')), config);
  git('add', '.');
  write('.agents/repo-seed-config.yml', 'invalid JSON');
  assert.equal(run('i18n', 'check', '--cached', 'docs/guide.md').code, 0);
  assert.equal(run('i18n', 'check', 'docs/guide.md').code, 2);
  write('.agents/repo-seed-config.yml', config.toString());
  git('commit', '--quiet', '-m', 'Preserve unified configuration and confirmation history');
  const clone = join(root, 'clone');
  git('clone', '--quiet', '--no-local', root, clone);
  const refs = spawnSync('git', ['for-each-ref', '--format=%(refname)', 'refs/dsh/translation-pairing/snapshots'], { cwd: clone, encoding: 'utf8' });
  assert.equal(refs.status, 0, refs.stderr); assert.equal(refs.stdout, '');
  assert.equal(invoke(clone, 'i18n', 'check', 'docs/guide.md').code, 0);
  writeFileSync(join(clone, 'docs/guide.md'), '# Guide\n\nEnglish | [中文](guide.zh.md)\n\nOriginal wording, revised.\n');
  const brief = invoke(clone, 'i18n', 'brief', 'docs/guide.md');
  assert.equal(brief.code, 0);
  assert.match(JSON.stringify(brief.result), /原始术语标记/);
  assert.deepEqual(readFileSync(join(clone, 'docs/guide.i18n.yaml')), sidecar);
});


test('docs-only seed keeps root instructions and existing host navigation without creating a new entry', t => {
  const { root, write, run, snapshot } = host(t);
  write('.agents/repo-seed-config.yml', 'checks: [docs]\n');
  writeDocsConfig(root, { include: ['AGENTS.md'], ignore: [], budgets: {} });
  write('AGENTS.md', '# Host instructions\n\nKeep the project policy.\n');
  const before = snapshot();
  assert.equal(run('init', '--dry-run').code, 0);
  assert.deepEqual(snapshot(), before);
  assert.equal(run('init').code, 0);
  for (const file of ['README.md', 'README.zh.md', 'README.i18n.yaml']) assert.equal(existsSync(join(root, '.agents', file)), false);
  assert.ok(existsSync(join(root, '.agents/repo-seed-config.yml')));
  for (const path of ['.belveth', '.agents/notes', '.agents/config/i18n', 'docs/i18n', 'wiki']) assert.equal(existsSync(join(root, path)), false, path);
  assert.match(readFileSync(join(root, 'AGENTS.md'), 'utf8'), /Keep the project policy/);
  for (const file of ['README.md', 'README.zh.md', 'README.i18n.yaml']) write(`.agents/${file}`, `Host-owned ${file}\n`);
  const adopted = snapshot();
  assert.equal(run('init').code, 0);
  assert.deepEqual(snapshot(), adopted);
});
