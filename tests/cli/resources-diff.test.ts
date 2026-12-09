import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';
import { parse, stringify } from 'yaml';
import { resourcePatch } from '../../modules/adoption/src/diff.ts';
import { permissionSkip } from './permissions.ts';

const cli = resolve(import.meta.dirname, '../../dist/cli.js');
function host(t: TestContext, flags = ['--checks', 'docs'], withNotes = false) {
  const root = mkdtempSync(join(tmpdir(), 'seed resource diff '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  if (withNotes) {
    execFileSync('git', ['init', '--quiet'], { cwd: root });
    execFileSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--allow-empty', '--quiet', '-m', 'Baseline'], { cwd: root });
  }
  const run = (args: string[], json = true) => {
    const result = spawnSync(process.execPath, [cli, '--project', root, ...(json ? ['--json'] : []), ...args], { cwd: root, env: { ...process.env, DSH_ARCHIVE_BASE_REF: 'HEAD' }, encoding: 'utf8' });
    assert.ifError(result.error);
    return { code: result.status, text: result.stdout, result: json ? JSON.parse(result.stdout) : undefined };
  };
  assert.equal(run(['init', ...flags]).code, 0);
  const config = (update: (value: any) => void) => {
    const path = join(root, '.agents/repo-seed-config.yml');
    const value = parse(readFileSync(path, 'utf8')); update(value); writeFileSync(path, stringify(value));
  };
  return { root, run, config };
}
function snapshot(root: string) {
  return readdirSync(root, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => {
    const path = join(entry.parentPath, entry.name);
    return [relative(root, path), readFileSync(path).toString('base64')];
  }).sort(([a], [b]) => a!.localeCompare(b!));
}

test('current static resource comparison reports same, missing and different without Git or writes', t => {
  const { root, run } = host(t);
  const same = run(['resources', 'diff']);
  assert.equal(same.code, 0);
  assert.ok(same.result.resources.entries.length > 10);
  assert.ok(same.result.resources.entries.every((entry: any) => entry.state === 'same' && existsSync(entry.source) && existsSync(entry.target)));
  const file = '.agents/skills/seed-design-agent-tools/SKILL.md';
  writeFileSync(join(root, file), '# Host customization\n');
  const missing = '.agents/skills/seed-maintain-docs/SKILL.md';
  rmSync(join(root, missing));
  writeFileSync(join(root, '.agents/skills/host-only.md'), '# Host notes\n');
  const before = snapshot(root);
  const changed = run(['resources', 'diff']);
  assert.equal(changed.code, 0);
  assert.equal(changed.result.resources.entries.find((entry: any) => entry.path === file).state, 'different');
  assert.equal(changed.result.resources.entries.find((entry: any) => entry.path === missing).state, 'missing');
  assert.ok(!changed.result.resources.entries.some((entry: any) => entry.path.endsWith('/host-only.md')));
  const text = run(['resources', 'diff'], false);
  const version = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../package.json'), 'utf8')).version;
  assert.equal(text.text.split('\n', 1)[0], `Package: @belveth/repo-seed ${version}`);
  assert.match(text.text, /only resources for the selected capabilities/);
  assert.doesNotMatch(text.text, /^same\t/m);
  const targeted = run(['resources', 'diff', file]);
  assert.equal(targeted.code, 0);
  assert.match(targeted.result.resources.entries[0].diff, /^--- host\//);
  assert.match(targeted.result.resources.entries[0].diff, /-# Host customization/);
  assert.match(targeted.result.resources.entries[0].diff, /\+name: seed-design-agent-tools/);
  assert.deepEqual(snapshot(root), before);
  assert.equal(existsSync(join(root, '.git')), false);
});

test('capability expansion compares retained projection and newly selected materials', t => {
  const { root, run, config } = host(t);
  const defaults = parse(readFileSync(resolve('modules/adoption/assets/repo-seed-config.yml'), 'utf8')).i18n;
  config(value => { value.checks.push('i18n'); value.i18n = defaults; });
  const before = snapshot(root);
  const compared = run(['resources', 'diff']);
  assert.equal(compared.code, 0);
  const state = (path: string) => compared.result.resources.entries.find((entry: any) => entry.path === path).state;
  assert.equal(state('.agents/skills/seed-maintain-docs/SKILL.md'), 'different');
  assert.equal(state('.agents/references/i18n/maintenance.md'), 'missing');
  assert.deepEqual(snapshot(root), before);
  assert.equal(run(['init']).code, 2, 'changed root instructions require review');
  assert.equal(run(['init', '--no-agent-entry']).code, 0);
  const retained = run(['resources', 'diff', '.agents/skills/seed-maintain-docs/SKILL.md']);
  assert.equal(retained.result.resources.entries[0].state, 'different');
});

test('static comparison excludes host content and history while identifying custom bilingual inputs', t => {
  const { root, run, config } = host(t, ['--checks', 'docs,wiki,notes,i18n', '--pack', 'codebase-wiki'], true);
  config(value => { value.i18n.terminology = 'terms/custom.md'; value.i18n.prompt = 'prompts/custom.md'; });
  mkdirSync(join(root, 'terms')); writeFileSync(join(root, 'terms/custom.md'), 'Host vocabulary\n');
  const git = (...args: string[]) => {
    const result = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' }); assert.equal(result.status, 0, result.stderr);
  };
  git('init', '--quiet'); git('config', 'user.email', 'journey@example.invalid'); git('config', 'user.name', 'Journey');
  git('add', '.'); git('commit', '--quiet', '-m', 'Host baseline');
  const before = snapshot(root);
  const result = run(['resources', 'diff']);
  assert.equal(result.code, 0);
  assert.ok(result.result.resources.entries.every((entry: any) => !/repo-seed-config|^AGENTS|^\.agents\/notes\/|^wiki\/|terms\/custom|prompts\/custom/.test(entry.path)));
  const wikiReference = '.agents/references/wiki/SCHEMA.md';
  assert.equal(result.result.resources.entries.find((entry: any) => entry.path === wikiReference).state, 'same');
  assert.equal(result.result.resources.entries.filter((entry: any) => entry.path === '.agents/references/okf.md').length, 1);
  assert.deepEqual(result.result.resources.customInputs, [{ kind: 'terminology', path: 'terms/custom.md' }, { kind: 'prompt', path: 'prompts/custom.md' }]);
  for (const path of ['.agents/repo-seed-config.yml', 'wiki/OVERVIEW.md', 'terms/custom.md', '../outside.md']) assert.equal(run(['resources', 'diff', path]).code, 2);
  assert.deepEqual(snapshot(root), before);
  writeFileSync(join(root, wikiReference), '# Customize Wiki reference\n');
  const targeted = run(['resources', 'diff', wikiReference]);
  assert.equal(targeted.code, 0);
  assert.equal(targeted.result.resources.entries[0].state, 'different');
  assert.match(targeted.result.resources.entries[0].diff, /-# Customize Wiki reference/);
});

test('confined read aliases compare while external and dangling links fail and retain other results', { skip: process.platform === 'win32' }, t => {
  const { root, run } = host(t, ['--pack', 'codebase-wiki']);
  renameSync(join(root, '.agents/skills'), join(root, '.agents/local-skills'));
  symlinkSync('local-skills', join(root, '.agents/skills'));
  renameSync(join(root, 'wiki'), join(root, 'local-wiki'));
  symlinkSync('local-wiki', join(root, 'wiki'));
  assert.equal(run(['resources', 'diff']).code, 0);
  assert.equal(run(['init']).code, 2, 'write policy must still reject aliases');
  const file = '.agents/local-skills/seed-design-agent-tools/SKILL.md';
  rmSync(join(root, file)); symlinkSync('/etc/passwd', join(root, file));
  const external = run(['resources', 'diff']);
  assert.equal(external.code, 2);
  assert.match(JSON.stringify(external.result.failures), /Path outside project/);
  assert.ok(external.result.resources.entries.some((entry: any) => entry.state === 'same'));
  rmSync(join(root, file)); symlinkSync('dangling.md', join(root, file));
  assert.equal(run(['resources', 'diff']).code, 2);
  rmSync(join(root, file)); symlinkSync('/etc', join(root, file));
  assert.equal(run(['resources', 'diff']).code, 2);
});

test('read failures retain completed comparisons and never repair host files', { skip: permissionSkip }, t => {
  const { root, run } = host(t);
  const file = join(root, '.agents/skills/seed-design-agent-tools/SKILL.md');
  const before = snapshot(root);
  chmodSync(file, 0o000);
  try {
    const result = run(['resources', 'diff']);
    assert.equal(result.code, 2);
    assert.match(JSON.stringify(result.result.failures), /EACCES/);
    assert.ok(result.result.resources.entries.length > 0);
  } finally { chmodSync(file, 0o644); }
  assert.deepEqual(snapshot(root), before);
});

test('resource patches apply exactly for separated hunks, empty files and missing final newlines', t => {
  const root = mkdtempSync(join(tmpdir(), 'seed patches '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const lines = Array.from({ length: 30 }, (_, i) => `Line ${i}\n`).join('');
  for (const [before, after] of [['', 'new\n'], ['old', 'new'], ['old\n', ''], [lines, lines.replace('Line 2\n', 'Changed\n').replace('Line 25\n', 'Added\nExtra\n')]]) {
    const path = 'path with spaces.md';
    writeFileSync(join(root, path), before!);
    const patch = resourcePatch(path, before!, after!);
    const applied = spawnSync('git', ['apply', '--unsafe-paths', '-'], { cwd: root, input: patch, encoding: 'utf8' });
    assert.equal(applied.status, 0, applied.stderr + patch);
    assert.equal(readFileSync(join(root, path), 'utf8'), after);
  }
  assert.equal(resourcePatch('same.md', 'same', 'same'), '');
});

test('resource comparisons do not prepare missing Notes state', t => {
  const { root, run } = host(t, ['--checks', 'docs,notes'], true);
  const manifest = join(root, '.agents/notes/archived/manifest.json');
  rmSync(manifest);
  assert.equal(run(['resources', 'diff']).code, 0);
  const invalid = run(['init']);
  assert.match(JSON.stringify(invalid.result.failures), /restore and verify/);
  assert.equal(existsSync(manifest), false);
});
