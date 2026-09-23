import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, symlinkSync, chmodSync, cpSync } from 'node:fs';
import { readPack } from '../src/pack.ts';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { defineOkfRule, runOkfRules } from '../src/upstream/markdown/lint/okf-runner.ts';
const roots: string[] = [];
after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });
function host() { const root = mkdtempSync(join(tmpdir(), 'bv-test-')); roots.push(root); return root; }
function put(root: string, file: string, text: string) { const path = join(root, file); mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text); }
function run(root: string, ...args: string[]) {
  const process = spawnSync('node', [resolve('dist/cli.js'), '--project', root, '--json', ...args], { encoding: 'utf8' });
  assert.equal(process.stderr, '');
  return { code: process.status, result: JSON.parse(process.stdout) };
}
function init(root: string) { assert.equal(run(root, 'seed', '--pack', 'codebase-wiki').code, 0); }
const good = '---\ntype: Module\n---\n\n# Module\n\nA useful module.\n';
function config(root: string, schemas = '') { put(root, '.belveth/config.yml', `content:\n  dir: wiki\npack: codebase-wiki\n${schemas}`); }
function snapshot(root: string) {
  return readdirSync(root, { recursive: true, withFileTypes: true }).map(entry => [join(entry.parentPath, entry.name).slice(root.length), entry.isDirectory() ? null : readFileSync(join(entry.parentPath, entry.name), 'utf8')]);
}
test('dry-run checks resources without creating paths; seed preserves edited files and complete Skills', () => {
  const root = host(); const before = snapshot(root);
  assert.equal(run(root, 'seed', '--pack', 'codebase-wiki', '--dry-run').code, 0);
  assert.deepEqual(snapshot(root), before); init(root);
  assert.equal(run(root, 'lint').code, 0);
  put(root, 'wiki/OVERVIEW.md', 'hand-written\n');
  put(root, '.agents/skills/codebase-wiki/SKILL.md', 'custom method\n');
  rmSync(join(root, '.agents/skills/codebase-wiki/references'), { recursive: true });
  const edited = snapshot(root); assert.equal(run(root, 'seed').code, 0); assert.deepEqual(snapshot(root), edited);
});
test('configuration selection, invalid data and unsupported arguments fail with one JSON result', () => {
  const root = host(); assert.equal(run(root, 'seed').code, 2);
  init(root); assert.equal(run(root, 'seed', '--pack', 'other').code, 2);
  assert.equal(run(root, 'lint', '--fix').code, 2);
  put(root, '.belveth/config.yml', 'content: [\n'); assert.equal(run(root, 'lint').code, 2);
});
test('seed validates all target conflicts before writing', () => {
  const root = host(); put(root, 'wiki/modules', 'file blocks directory'); const before = snapshot(root);
  assert.equal(run(root, 'seed', '--pack', 'codebase-wiki').code, 2); assert.deepEqual(snapshot(root), before);
});
test('project escape and dangling symlinks are rejected without outside writes', () => {
  const root = host(); const outside = host();
  symlinkSync(join(outside, 'missing'), join(root, '.belveth'));
  assert.equal(run(root, 'seed', '--pack', 'codebase-wiki').code, 2); assert.deepEqual(snapshot(outside), []);
  rmSync(join(root, '.belveth')); init(root);
  put(root, '.belveth/config.yml', 'content:\n  dir: ../outside\npack: codebase-wiki\n');
  assert.equal(run(root, 'lint').code, 2);
});
test('OKF metadata, reserved files and real locations; lint is read-only', () => {
  const root = host(); config(root); put(root, 'wiki/module.md', good); const before = snapshot(root);
  assert.equal(run(root, 'lint').code, 0); assert.deepEqual(snapshot(root), before);
  put(root, 'wiki/module.md', '---\ntype: 123\n---\n\n# Module\n');
  const bad = run(root, 'lint'); assert.equal(bad.code, 1);
  assert(bad.result.diagnostics.some((d: any) => d.source === 'okf' && d.line === 2));
  put(root, 'wiki/index.md', '---\nokf_version: 0.2\n---\n\n# Index\n');
  assert(run(root, 'lint').result.diagnostics.some((d: any) => d.code === 'frontmatter-root-index'));
});
test('malformed, duplicate, non-map and unclosed YAML yield document findings', () => {
  const root = host(); config(root);
  for (const front of ['---\ntype: [\n---\n', '---\ntype: A\ntype: B\n---\n', '---\n- list\n---\n', '---\ntype: A\n']) {
    put(root, 'wiki/bad.md', front + '\n# Bad\n'); const out = run(root, 'lint');
    assert.equal(out.code, 1); assert(out.result.diagnostics.some((d: any) => d.code === 'yaml-syntax'));
  }
});
test('project Schema matches extensionless paths, combines constraints and fails for missing or invalid resources', () => {
  const root = host(); put(root, 'wiki/modules/a.md', good); put(root, 'wiki/guides/b.md', good);
  config(root, 'schemas:\n  - appliesTo: modules/**\n    file: .belveth/schemas/module.json\n');
  assert.equal(run(root, 'lint').code, 2);
  put(root, '.belveth/schemas/module.json', JSON.stringify({ type: 'object', required: ['owner'], properties: { owner: { type: 'string', minLength: 1 } } }));
  assert.equal(run(root, 'lint').code, 1); assert.equal(run(root, 'lint', 'wiki/guides').code, 0);
  put(root, 'wiki/modules/a.md', good.replace('type: Module', 'type: Module\nowner: maintainer')); assert.equal(run(root, 'lint').code, 0);
  put(root, '.belveth/schemas/module.json', JSON.stringify({ $ref: 'missing.json' })); assert.equal(run(root, 'lint').code, 2);
});
test('invalid globs and zero-match mappings are execution failures', () => {
  const root = host(); config(root, 'schemas:\n  - appliesTo: "modules/["\n    file: .belveth/schemas/a.json\n');
  put(root, '.belveth/schemas/a.json', '{}'); put(root, 'wiki/a.md', good);
  assert.equal(run(root, 'lint').code, 2);
  config(root, 'schemas:\n  - appliesTo: missing/**\n    file: .belveth/schemas/a.json\n'); assert.equal(run(root, 'lint').code, 2);
});
test('ignore rules apply equally to explicit targets, resources are excluded, MDX is reported', () => {
  const root = host(); config(root); put(root, 'wiki/good.md', good); put(root, 'wiki/skip.md', '# Bad\n');
  put(root, '.gitignore', 'wiki/skip.md\n'); put(root, 'wiki/.belveth/templates/bad.md', '# Template\n');
  assert.equal(run(root, 'lint').code, 0); assert.equal(run(root, 'lint', 'wiki/skip.md').code, 2);
  put(root, 'wiki/page.mdx', '# MDX\n'); const out = run(root, 'lint'); assert.equal(out.code, 1);
  assert(out.result.diagnostics.some((d: any) => d.code === 'project-no-mdx')); assert.equal(out.result.fileCount, 1);
  assert.equal(run(root, 'lint', 'wiki/page.mdx').code, 1);
  put(root, '.belvethignore', 'wiki/page.mdx\n'); assert.equal(run(root, 'lint').code, 0);
});
test('nearest native config and local extends work; executable configs are never executed', () => {
  const root = host(); config(root); put(root, 'wiki/a.md', good.replace('# Module', '## Module'));
  assert.equal(run(root, 'lint').code, 1);
  put(root, '.markdownlint.jsonc', '{"extends":"./base.json", "MD041":false}'); put(root, 'base.json', '{"MD013":false}');
  assert.equal(run(root, 'lint').code, 0);
  put(root, 'wiki/.markdownlintrc', 'MD041: false\n'); assert.equal(run(root, 'lint').code, 0);
  put(root, 'wiki/.markdownlint.mjs', 'throw new Error("must not execute")');
  const out = run(root, 'lint'); assert.equal(out.code, 2); assert(out.result.failures[0].message.includes('not executed'));
});
test('rule exceptions propagate rather than disappearing as a clean result', () => {
  const rule = defineOkfRule('failure', () => { throw new Error('injected rule failure'); });
  assert.throws(() => runOkfRules(good, [rule], 'a.md'), /OKF rule failure failed/);
});

test('body rules retain Wiki-link, log order, index shape and casing findings', () => {
  const root = host(); config(root);
  put(root, 'wiki/a.md', good + '\n[[Other]]\n');
  put(root, 'wiki/log.md', '# Log\n\n## 2026-09-20\n\nEarlier.\n\n## 2026-09-23\n\nLater.\n');
  put(root, 'wiki/index.md', '# Index\n\n- Not a link\n');
  put(root, 'wiki/Log.md', '# Wrong casing\n');
  const out = run(root, 'lint'); assert.equal(out.code, 1);
  for (const code of ['no-wiki-links', 'log-shape', 'index-shape', 'reserved-casing']) assert(out.result.diagnostics.some((d: any) => d.code === code), code);
});
test('nested ignores can reinclude files; custom Skill resources are not knowledge pages', () => {
  const root = host(); config(root); put(root, 'wiki/sub/a.md', good);
  put(root, '.gitignore', '*.md\n'); put(root, 'wiki/sub/.gitignore', '!a.md\n');
  assert.equal(run(root, 'lint').code, 0);
  put(root, '.gitignore', ''); put(root, 'wiki/method/SKILL.md', '# Method\n'); put(root, 'wiki/method/references/a.md', '# Reference\n');
  assert.equal(run(root, 'lint').code, 0);
});
test('two matching schemas both constrain a document', () => {
  const root = host(); config(root, 'schemas:\n  - appliesTo: "**"\n    file: .belveth/a.json\n  - appliesTo: "**"\n    file: .belveth/b.json\n');
  put(root, 'wiki/a.md', good); put(root, '.belveth/a.json', '{"required":["owner"]}'); put(root, '.belveth/b.json', '{"required":["team"]}');
  const out = run(root, 'lint'); assert.equal(out.code, 1);
  for (const field of ['owner', 'team']) assert(out.result.diagnostics.some((d: any) => d.message.includes(field)));
});
test('seed reports partial writes and a retry completes without replacing prior content', () => {
  const root = host(); mkdirSync(join(root, 'wiki/modules/.belveth'), { recursive: true }); chmodSync(join(root, 'wiki/modules/.belveth'), 0o555);
  try {
    const out = run(root, 'seed', '--pack', 'codebase-wiki'); assert.equal(out.code, 2);
    assert(out.result.entries.some((e: any) => e.action === 'created'));
    assert(out.result.entries.some((e: any) => e.action === 'create'));
  } finally { chmodSync(join(root, 'wiki/modules/.belveth'), 0o755); }
  put(root, 'wiki/architecture/.belveth/frontmatter.yml', 'preserved');
  assert.equal(run(root, 'seed').code, 0); assert.equal(readFileSync(join(root, 'wiki/architecture/.belveth/frontmatter.yml'), 'utf8'), 'preserved');
});

test('Pack reader preserves hidden paths and exact bytes and rejects missing, unreadable or symlinked resources', () => {
  const pack = host(); const file = '.belveth/templates/example.md';
  put(pack, file, '---\r\ntype: Example\r\n---\r\n');
  const bytes = Buffer.from([0, 255, 10]); writeFileSync(join(pack, 'bytes.bin'), bytes);
  const files = readPack(pack); assert.deepEqual(files.get(file), readFileSync(join(pack, file))); assert.deepEqual(files.get('bytes.bin'), bytes);
  assert.throws(() => readPack(join(pack, 'missing')), /ENOENT/);
  chmodSync(join(pack, file), 0o000);
  try { assert.throws(() => readPack(pack), /EACCES/); } finally { chmodSync(join(pack, file), 0o644); }
  symlinkSync(join(pack, 'bytes.bin'), join(pack, 'link'));
  assert.throws(() => readPack(pack), /symlinks/);
});
test('editing packaged assets changes new seed output without rebuilding; content roots and preflight remain effective', () => {
  const isolated = host(); cpSync(resolve('dist'), join(isolated, 'dist'), { recursive: true }); cpSync(resolve('assets'), join(isolated, 'assets'), { recursive: true });
  put(isolated, 'package.json', '{"type":"module"}'); symlinkSync(resolve('node_modules'), join(isolated, 'node_modules'), 'dir');
  const root = host(); put(root, '.belveth/config.yml', 'content:\n  dir: knowledge\npack: codebase-wiki\n');
  const pack = join(isolated, 'assets/packs/codebase-wiki'); const edited = '---\ntype: Overview\n---\n\n# Custom initial page\n';
  put(pack, 'OVERVIEW.md', edited); put(pack, 'new-section/.belveth/templates/new-page.md', 'new template\n');
  const cli = join(isolated, 'dist/cli.js');
  const execution = spawnSync('node', [cli, 'seed', '--project', root, '--json'], { cwd: tmpdir(), encoding: 'utf8' });
  assert.equal(execution.status, 0, execution.stdout + execution.stderr);
  assert.equal(readFileSync(join(root, 'knowledge/OVERVIEW.md'), 'utf8'), edited);
  assert.equal(readFileSync(join(root, 'knowledge/new-section/.belveth/templates/new-page.md'), 'utf8'), 'new template\n');
  const blocked = host(); chmodSync(join(pack, 'OVERVIEW.md'), 0o000);
  try {
    const failed = spawnSync('node', [cli, 'seed', '--project', blocked, '--pack', 'codebase-wiki', '--json'], { encoding: 'utf8' });
    assert.equal(failed.status, 2); assert.deepEqual(readdirSync(blocked), []);
  } finally { chmodSync(join(pack, 'OVERVIEW.md'), 0o644); }
});
