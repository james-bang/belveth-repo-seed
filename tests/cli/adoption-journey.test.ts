import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';
import { permissionSkip } from './permissions.ts';
import { parse } from 'yaml';

const cli = resolve(import.meta.dirname, '../../dist/cli.js');
function host(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'seed journey '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const run = (args: string[], explicit = true, cwd = root) => {
    const result = spawnSync(process.execPath, [cli, ...(explicit ? ['--project', cwd] : []), '--json', ...args], { cwd, encoding: 'utf8' });
    assert.ifError(result.error);
    return { code: result.status, result: JSON.parse(result.stdout) };
  };
  return { root, run };
}

test('new hosts adopt only the requested capabilities and dry-run remains read-only', t => {
  const variants = [
    { args: [], checks: ['docs'] },
    { args: ['--pack', 'codebase-wiki'], checks: ['docs', 'wiki'] },
    { args: ['--checks', 'wiki', '--pack', 'codebase-wiki'], checks: ['wiki'] },
    { args: ['--checks', 'docs,notes'], checks: ['docs', 'notes'] },
    { args: ['--checks', 'i18n'], checks: ['i18n'] },
    { args: ['--checks', 'docs,wiki,notes,i18n', '--pack', 'codebase-wiki'], checks: ['docs', 'wiki', 'notes', 'i18n'] },
  ];
  for (const { args, checks } of variants) {
    const { root, run } = host(t);
    const preview = run(['init', ...args, '--dry-run']);
    assert.equal(preview.code, 0, JSON.stringify(preview));
    assert.deepEqual(readdirSync(root), []);
    assert.equal(run(['init', ...args]).code, 0);
    const configuration = readFileSync(join(root, '.agents/repo-seed-config.yml'));
    assert.deepEqual(parse(configuration.toString()).checks, checks);
    assert.equal(existsSync(join(root, 'wiki')), checks.includes('wiki'));
    assert.equal(existsSync(join(root, '.agents/notes')), checks.includes('notes'));
    assert.equal(existsSync(join(root, '.agents/skills/dsh-translate-docs')), checks.includes('i18n'));
    assert.equal(run(['init', ...args]).code, 0);
    assert.deepEqual(readFileSync(join(root, '.agents/repo-seed-config.yml')), configuration);
  }
});

test('invalid or conflicting selections fail before writing host resources', t => {
  for (const args of [['--checks', ''], ['--checks', 'docs,missing'], ['--checks', 'wiki'], ['--checks', 'docs', '--pack', 'codebase-wiki']]) {
    const { root, run } = host(t);
    assert.equal(run(['init', ...args]).code, 2);
    assert.deepEqual(readdirSync(root), []);
  }
  const { root, run } = host(t);
  mkdirSync(join(root, '.agents'));
  const config = '# host policy\nchecks: [docs]\ndocs: {include: ["README.md"], ignore: [], budgets: {}}\n';
  writeFileSync(join(root, '.agents/repo-seed-config.yml'), config);
  assert.equal(run(['init', '--checks', 'wiki', '--pack', 'codebase-wiki']).code, 2);
  assert.equal(run(['init', '--checks', 'docs', '--pack', 'codebase-wiki']).code, 2);
  assert.equal(existsSync(join(root, '.agents/skills')), false);
  assert.equal(run(['init', '--checks', 'docs,docs']).code, 0);
  assert.equal(readFileSync(join(root, '.agents/repo-seed-config.yml'), 'utf8'), config);
});

test('implicit nested init points to the existing project while an explicit nested target is permitted', t => {
  const { root, run } = host(t);
  assert.equal(run(['init']).code, 0);
  const nested = join(root, 'docs with spaces');
  mkdirSync(nested);
  const missing = run(['lint'], false, nested);
  assert.equal(missing.code, 2);
  assert.match(JSON.stringify(missing.result), /Existing project/);
  const implicit = run(['init'], false, nested);
  assert.equal(implicit.code, 2);
  assert.deepEqual(readdirSync(nested), []);
  assert.equal(run(['init'], true, nested).code, 0);
  assert.ok(existsSync(join(nested, '.agents/repo-seed-config.yml')));
});

test('argument-free help leads to docs without requiring any host files', t => {
  const { root } = host(t);
  const result = spawnSync(process.execPath, [cli], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Start with init for existing docs/);
  assert.deepEqual(readdirSync(root), []);
});

test('an inaccessible ancestor configuration cannot silently create a nested project', { skip: permissionSkip }, t => {
  const { root, run } = host(t);
  assert.equal(run(['init']).code, 0);
  const nested = join(root, 'child');
  mkdirSync(nested);
  const protectedDirectory = join(root, '.agents');
  chmodSync(protectedDirectory, 0o000);
  try {
    const result = run(['init'], false, nested);
    assert.equal(result.code, 2);
    assert.match(JSON.stringify(result.result), /EACCES/);
    assert.deepEqual(readdirSync(nested), []);
    assert.equal(run(['init'], true, nested).code, 0);
  } finally { chmodSync(protectedDirectory, 0o755); }
});
