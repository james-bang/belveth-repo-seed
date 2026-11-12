import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';
import { configPath, writeHostConfig } from '../../helpers/config.ts';

const cli = resolve(import.meta.dirname, '../../../dist/cli.js');
function host(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'repo-seed-shared-config-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (path: string, text: string) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
  const run = (...args: string[]) => {
    const result = spawnSync(process.execPath, [cli, '--project', root, '--json', ...args], { encoding: 'utf8' });
    assert.ifError(result.error);
    return { code: result.status, result: JSON.parse(result.stdout) };
  };
  const snapshot = () => Object.fromEntries(readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile()).map(entry => [join(entry.parentPath, entry.name).slice(root.length + 1), readFileSync(join(entry.parentPath, entry.name)).toString('base64')]));
  return { root, write, run, snapshot };
}

test('every retired input rejects all consuming entries without writing or falling back', t => {
  const { root, write, run, snapshot } = host(t);
  writeHostConfig(root, { checks: ['docs', 'i18n'], docs: { include: ['README.md'], ignore: [], budgets: {} }, i18n: { include: [], ignore: [], excluded: [] } });
  write('README.md', '# Host\n');
  assert.equal(run('lint').code, 0);
  for (const old of ['.agents/config/config.yml', '.agents/config/docs/markdown-scope.manifest.json', '.agents/config/docs/doc-budgets.manifest.json', '.agents/config/i18n/translation-pairing.manifest.json']) {
    write(old, 'retained host input\n');
    const before = snapshot();
    for (const args of [['lint'], ['init', '--dry-run'], ['init'], ['i18n', 'check']]) {
      const result = run(...args);
      assert.equal(result.code, 2);
      assert.ok(result.result.failures.some((failure: {message: string}) => failure.message.includes(old) && failure.message.includes(configPath) && failure.message.includes('retired')));
      assert.deepEqual(snapshot(), before);
    }
    rmSync(join(root, old));
  }
  assert.equal(run('lint').code, 0);
});

test('standalone pairing validates its section without unrelated Wiki or docs settings', t => {
  const { root, run } = host(t);
  writeHostConfig(root, { checks: ['wiki'], content: 'invalid Wiki shape', pack: 'unknown', schemas: 'invalid Wiki mappings', docs: 7, i18n: { include: [], ignore: [], excluded: [] } });
  assert.equal(run('i18n', 'check').code, 0);
  assert.equal(run('lint').code, 2);
});

test('missing consumed sections fail explicitly while unconsumed sections remain optional', t => {
  const { root, run } = host(t);
  writeHostConfig(root, { i18n: { include: [], ignore: [], excluded: [] } });
  assert.equal(run('i18n', 'check').code, 0);
  const budgets = run('docs', 'budgets');
  assert.equal(budgets.code, 2);
  assert.match(budgets.result.failures[0].message, /repo-seed-config\.yml: docs\.budgets/);
  writeHostConfig(root, { i18n: null });
  const pairing = run('i18n', 'check');
  assert.equal(pairing.code, 2);
  assert.match(pairing.result.failures[0].message, /repo-seed-config\.yml: i18n/);
});

test('shared YAML syntax errors identify the same authoritative file for each consumer', t => {
  const { write, run } = host(t);
  write(configPath, 'docs: [\n');
  for (const args of [['lint'], ['docs', 'budgets'], ['i18n', 'check']]) {
    const result = run(...args);
    assert.equal(result.code, 2);
    assert.ok(result.result.failures[0].message.includes(configPath));
  }
});

test('prompt validation has no runtime-configuration prerequisite', t => {
  const { root, run } = host(t);
  mkdirSync(join(root, '.agents/references/i18n'), { recursive: true });
  for (const file of ['translation-prompt.md', 'terminology.md']) cpSync(resolve(import.meta.dirname, '../../../assets/foundation/references/i18n', file), join(root, '.agents/references/i18n', file));
  assert.equal(existsSync(join(root, configPath)), false);
  assert.equal(run('i18n', 'check-prompt').code, 0);
});

test('unmerged retired configuration cannot bypass cached pairing', t => {
  const { root, write, run } = host(t);
  const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', GIT_DEFAULT_HASH: 'sha1' };
  const git = (args: string[], input?: string) => {
    const result = spawnSync('git', args, { cwd: root, env, input, encoding: 'utf8' });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    return result.stdout.trim();
  };
  const en = '# Guide\n\nEnglish | [中文](guide.zh.md)\n\nText.\n';
  const zh = '# 指南\n\n[English](guide.md) | 中文\n\n正文。\n';
  writeHostConfig(root, { checks: ['i18n'], i18n: { include: ['docs/**/*.md'], ignore: [], excluded: [] } });
  write('docs/guide.md', en);
  write('docs/guide.zh.md', zh);
  git(['init', '--quiet', '--initial-branch=main']);
  const english = git(['hash-object', '--stdin'], en);
  const chinese = git(['hash-object', '--stdin'], zh);
  write('docs/guide.i18n.yaml', `guide.md: ${english}\nguide.zh.md: ${chinese}\n`);
  git(['add', '.']);
  assert.equal(run('i18n', 'check', '--cached', 'docs/guide.md').code, 0);
  const blob = git(['hash-object', '-w', '--stdin'], 'old unresolved configuration\n');
  for (const old of ['.agents/config/config.yml', '.agents/config/docs/markdown-scope.manifest.json', '.agents/config/docs/doc-budgets.manifest.json', '.agents/config/i18n/translation-pairing.manifest.json']) {
    git(['update-index', '--index-info'], [1, 2, 3].map(stage => `100644 ${blob} ${stage}\t${old}\n`).join(''));
    const index = readFileSync(join(root, '.git/index'));
    const config = readFileSync(join(root, configPath));
    const failed = run('i18n', 'check', '--cached', 'docs/guide.md');
    assert.equal(failed.code, 2);
    assert.ok(failed.result.failures.some((failure: {message: string}) => failure.message.includes(old) && failure.message.includes('resolved')));
    assert.deepEqual(readFileSync(join(root, '.git/index')), index);
    assert.deepEqual(readFileSync(join(root, configPath)), config);
    assert.equal(run('i18n', 'check', 'docs/guide.md').code, 0);
    git(['update-index', '--force-remove', '--', old]);
    assert.equal(run('i18n', 'check', '--cached', 'docs/guide.md').code, 0);
  }
});

test('root validation retains all invalid module fields when Wiki is unselected', t => {
  const { root, write, run, snapshot } = host(t);
  write('README.md', '# Host\n');
  writeHostConfig(root, { checks: ['docs'], docs: { include: ['README.md'], ignore: [], budgets: {} }, content: 7, pack: 'unknown', schemas: 'invalid', unexpected: true });
  const before = snapshot();
  for (const args of [['lint'], ['init', '--dry-run'], ['init']]) {
    const checked = run(...args);
    assert.equal(checked.code, 2);
    const issues = JSON.parse(checked.result.failures[0].message) as { path: string[] }[];
    assert.deepEqual(issues.map(issue => issue.path[0] ?? '(root)'), ['content', 'pack', 'schemas', '(root)']);
    assert.deepEqual(snapshot(), before);
  }
});
