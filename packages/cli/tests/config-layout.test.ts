import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';

const cli = resolve(import.meta.dirname, '../dist/cli.js');
const locations = [
  ['markdown-scope.manifest.json', 'docs'],
  ['doc-budgets.manifest.json', 'docs'],
  ['translation-pairing.manifest.json', 'i18n'],
] as const;
function host(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'bv-config-layout-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' };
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

test('fresh seed delivers domain-owned manifests and preserves custom configuration on repeat', t => {
  const { root, run, write } = host(t);
  assert.equal(run('seed', '--pack', 'codebase-wiki').code, 0);
  assert.equal(existsSync(join(root, '.belveth/legacy')), false);
  for (const [name, directory] of locations) {
    const path = `.belveth/${directory}/${name}`;
    assert.ok(existsSync(join(root, path)), path);
    const custom = name === 'doc-budgets.manifest.json' ? { 'README.md': 271 } : { include: ['handbook/**/*.md'], ignore: [], ...(directory === 'i18n' ? { excluded: [] } : {}) };
    write(path, JSON.stringify(custom));
  }
  const before = locations.map(([name, directory]) => readFileSync(join(root, `.belveth/${directory}/${name}`)));
  assert.equal(run('seed').code, 0);
  assert.deepEqual(locations.map(([name, directory]) => readFileSync(join(root, `.belveth/${directory}/${name}`))), before);
});

test('old or mixed manifest locations reject dry-run and seed before any writes', t => {
  for (const [name, directory] of locations) {
    const { root, write, run, snapshot } = host(t);
    write('.belveth/config.yml', 'checks: [docs, i18n]\n');
    const old = `.belveth/legacy/${name}`;
    write(old, '{"host":"preserve reviewed settings"}\n');
    for (const mixed of [false, true]) {
      if (mixed) write(`.belveth/${directory}/${name}`, '{}\n');
      for (const args of [['seed', '--dry-run'], ['seed']]) {
        const before = snapshot(); const failed = run(...args);
        assert.equal(failed.code, 2);
        assert.match(failed.result.failures[0].message, /move the existing manifest/);
        assert.ok(failed.result.failures[0].message.includes(`.belveth/${directory}/${name}`));
        assert.deepEqual(snapshot(), before);
      }
    }
    assert.ok(existsSync(join(root, old)));
  }
});

test('manual moves preserve scope, confirmation history, cached input and ordinary-clone recovery', t => {
  const { root, write, run, invoke, git } = host(t);
  write('.belveth/config.yml', 'checks: [docs, i18n]\n');
  write('.belveth/docs/markdown-scope.manifest.json', JSON.stringify({ include: ['docs/guide*.md'], ignore: [] }));
  write('.belveth/docs/doc-budgets.manifest.json', '{"docs/guide.md":300}\n');
  write('.belveth/i18n/translation-pairing.manifest.json', JSON.stringify({ include: ['docs/guide.md'], ignore: [], excluded: [], terminology: 'rules/terms.md' }));
  write('rules/terms.md', '| English | 中文 |\n|---|---|\n| Original | 原始术语标记 |\n');
  write('docs/guide.md', '# Guide\n\nEnglish | [中文](guide.zh.md)\n\nOriginal wording.\n');
  write('docs/guide.zh.md', '# 指南\n\n[English](guide.md) | 中文\n\n原始正文。\n');
  git('init', '--quiet', '--object-format=sha1', '--initial-branch=main');
  git('config', 'user.name', 'Configuration acceptance'); git('config', 'user.email', 'configuration@example.invalid');
  assert.equal(run('i18n', 'confirm', 'docs/guide.md').code, 0);
  const sidecar = readFileSync(join(root, 'docs/guide.i18n.yaml'));
  const configs = locations.map(([name, directory]) => readFileSync(join(root, `.belveth/${directory}/${name}`)));
  for (const [name, directory] of locations) {
    mkdirSync(join(root, '.belveth/legacy'), { recursive: true });
    renameSync(join(root, `.belveth/${directory}/${name}`), join(root, `.belveth/legacy/${name}`));
  }
  git('add', '.'); git('commit', '--quiet', '-m', 'Host configuration and recoverable pair in old locations');
  assert.equal(run('lint').code, 2);
  assert.equal(run('i18n', 'check', 'docs/guide.md').code, 2);
  for (const [name, directory] of locations) renameSync(join(root, `.belveth/legacy/${name}`), join(root, `.belveth/${directory}/${name}`));
  assert.deepEqual(readFileSync(join(root, 'docs/guide.i18n.yaml')), sidecar);
  assert.equal(run('lint').code, 0);
  assert.equal(run('seed').code, 0);
  assert.deepEqual(locations.map(([name, directory]) => readFileSync(join(root, `.belveth/${directory}/${name}`))), configs);
  git('add', '.');
  write('.belveth/i18n/translation-pairing.manifest.json', 'invalid JSON');
  assert.equal(run('i18n', 'check', '--cached', 'docs/guide.md').code, 0);
  assert.equal(run('i18n', 'check', 'docs/guide.md').code, 2);
  write('.belveth/i18n/translation-pairing.manifest.json', configs[2].toString());
  git('commit', '--quiet', '-m', 'Move host manifests without changing confirmation history');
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
