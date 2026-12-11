import { permissionSkip } from './permissions.ts';
import { build } from 'esbuild';
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, symlinkSync, chmodSync, cpSync, readlinkSync, existsSync } from 'node:fs';
import { readPack } from '../../modules/adoption/src/read-tree.ts';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { defineOkfRule, runOkfRules } from '../../modules/okf/src/run.ts';
const roots: string[] = [];
after(() => { for (const root of roots) rmSync(root, { recursive: true, force: true }); });
function host() { const root = mkdtempSync(join(tmpdir(), 'bv-test-')); roots.push(root); return root; }
function put(root: string, file: string, text: string) { const path = join(root, file); mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text); }
function run(root: string, ...args: string[]) {
  const process = spawnSync('node', [resolve('dist/cli.js'), '--project', root, '--json', ...args], { encoding: 'utf8' });
  assert.equal(process.stderr, '');
  return { code: process.status, result: JSON.parse(process.stdout) };
}
function init(root: string) { config(root); assert.equal(run(root, 'init', '--pack', 'codebase-wiki').code, 0); }
const good = '---\ntype: Module\n---\n\n# Module\n\nA useful module.\n';
function config(root: string, schemas = '') { put(root, '.agents/repo-seed-config.yml', `checks: [wiki]\ncontent:\n  dir: wiki\npack: codebase-wiki\n${schemas}`); }
function snapshot(root: string) {
  return readdirSync(root, { recursive: true, withFileTypes: true }).map(entry => [join(entry.parentPath, entry.name).slice(root.length), entry.isSymbolicLink() ? readlinkSync(join(entry.parentPath, entry.name)) : entry.isDirectory() ? null : readFileSync(join(entry.parentPath, entry.name), 'utf8')]);
}
test('Repo Seed exposes its current name and init command', () => {
  const help = spawnSync(process.execPath, [resolve('dist/cli.js'), '--help'], { encoding: 'utf8' });
  assert.equal(help.status, 0); assert.equal(help.stderr, '');
  assert.match(help.stdout, /Usage: repo-seed/);
  assert.match(help.stdout, /^  init\b/m);

});
test('dry-run checks resources without creating paths; seed preserves edited contracts and pages', () => {
  const root = host(); const before = snapshot(root);
  assert.equal(run(root, 'init', '--pack', 'codebase-wiki', '--dry-run').code, 0);
  assert.deepEqual(snapshot(root), before); init(root);
  assert.equal(run(root, 'lint').code, 0);
  assert.equal(existsSync(join(root, '.belveth')), false);
  assert.equal(existsSync(join(root, '.agents/skills')), false);
  assert.equal(existsSync(join(root, '.agents/notes')), false);
  put(root, 'wiki/OVERVIEW.md', 'hand-written\n');
  put(root, '.agents/references/okf.md', 'custom public rules\n');
  put(root, '.agents/references/wiki/SCHEMA.md', 'custom Pack rules\n');
  put(root, '.agents/references/wiki/refresh.md', 'custom refresh method\n');
  const edited = snapshot(root); assert.equal(run(root, 'init').code, 0); assert.deepEqual(snapshot(root), edited);
});
test('configuration selection, invalid data and unsupported arguments fail with one JSON result', () => {
  const root = host(); assert.equal(run(root, 'init', '--checks', 'docs', '--no-agent-entry').code, 0);
  init(root); assert.equal(run(root, 'init', '--pack', 'other').code, 2);
  const before = snapshot(root);
  const unknownOption = run(root, 'init', '--unknown-option');
  assert.equal(unknownOption.code, 2); assert.match(unknownOption.result.failures[0].message, /unknown option.*--unknown-option/);
  assert.deepEqual(snapshot(root), before);
  assert.equal(run(root, 'lint', '--fix').code, 2);
  put(root, '.agents/repo-seed-config.yml', 'content: [\n'); assert.equal(run(root, 'lint').code, 2);
});
test('seed validates all target conflicts before writing', () => {
  const root = host(); put(root, '.agents/references/wiki/modules', 'file blocks directory'); const before = snapshot(root);
  assert.equal(run(root, 'init', '--pack', 'codebase-wiki').code, 2); assert.deepEqual(snapshot(root), before);
});
test('public contract target conflicts fail before writing project files', () => {
  const root = host(); mkdirSync(join(root, '.agents/references/okf.md'), { recursive: true });
  const before = snapshot(root);
  const out = run(root, 'init', '--pack', 'codebase-wiki');
  assert.equal(out.code, 2); assert.match(out.result.failures[0].message, /Expected file: .agents\/references\/okf\.md/);
  assert.deepEqual(snapshot(root), before);
});
test('project escape and dangling symlinks are rejected without outside writes', () => {
  const root = host(); const outside = host();
  symlinkSync(join(outside, 'missing'), join(root, '.agents'));
  assert.equal(run(root, 'init', '--pack', 'codebase-wiki').code, 2); assert.deepEqual(snapshot(outside), []);
  rmSync(join(root, '.agents')); init(root);
  put(root, '.agents/repo-seed-config.yml', 'checks: [wiki]\ncontent:\n  dir: ../outside\npack: codebase-wiki\n');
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
    assert.equal(out.code, 1); assert(out.result.diagnostics.some((d: any) => d.code === 'yaml-syntax' && d.file === 'wiki/bad.md'));
  }
});
test('project Schema matches extensionless paths, combines constraints and fails for missing or invalid resources', () => {
  const root = host(); put(root, 'wiki/modules/a.md', good); put(root, 'wiki/guides/b.md', good);
  config(root, 'schemas:\n  - appliesTo: modules/**\n    file: .agents/config/schemas/module.json\n');
  assert.equal(run(root, 'lint').code, 2);
  put(root, '.agents/config/schemas/module.json', JSON.stringify({ type: 'object', required: ['owner'], properties: { owner: { type: 'string', minLength: 1 } } }));
  assert.equal(run(root, 'lint').code, 1); assert.equal(run(root, 'lint', 'wiki/guides').code, 0);
  put(root, 'wiki/modules/a.md', good.replace('type: Module', 'type: Module\nowner: maintainer')); assert.equal(run(root, 'lint').code, 0);
  put(root, '.agents/config/schemas/module.json', JSON.stringify({ $ref: 'missing.json' })); assert.equal(run(root, 'lint').code, 2);
});
test('invalid globs and zero-match mappings are execution failures', () => {
  const root = host(); config(root, 'schemas:\n  - appliesTo: "modules/["\n    file: .agents/config/schemas/a.json\n');
  put(root, '.agents/config/schemas/a.json', '{}'); put(root, 'wiki/a.md', good);
  assert.equal(run(root, 'lint').code, 2);
  config(root, 'schemas:\n  - appliesTo: missing/**\n    file: .agents/config/schemas/a.json\n'); assert.equal(run(root, 'lint').code, 2);
});
test('ignore rules apply equally to explicit targets, resources are excluded, MDX is reported', () => {
  const root = host(); config(root); put(root, 'wiki/good.md', good); put(root, 'wiki/skip.md', '# Bad\n');
  put(root, '.gitignore', 'wiki/skip.md\n'); put(root, '.agents/references/wiki/templates/bad.md', '# Template\n');
  assert.equal(run(root, 'lint').code, 0); assert.equal(run(root, 'lint', 'wiki/skip.md').code, 2);
  put(root, 'wiki/page.mdx', '# MDX\n'); const out = run(root, 'lint'); assert.equal(out.code, 1);
  assert(out.result.diagnostics.some((d: any) => d.code === 'project-no-mdx' && d.file === 'wiki/page.mdx')); assert.equal(out.result.fileCount, 1);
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
  const root = host(); config(root, 'schemas:\n  - appliesTo: "**"\n    file: .agents/config/a.json\n  - appliesTo: "**"\n    file: .agents/config/b.json\n');
  put(root, 'wiki/a.md', good); put(root, '.agents/config/a.json', '{"required":["owner"]}'); put(root, '.agents/config/b.json', '{"required":["team"]}');
  const out = run(root, 'lint'); assert.equal(out.code, 1);
  for (const field of ['owner', 'team']) assert(out.result.diagnostics.some((d: any) => d.message.includes(field)));
});
test('seed reports partial writes and a retry completes without replacing prior content', { skip: permissionSkip }, () => {
  const root = host(); mkdirSync(join(root, '.agents/references/wiki/modules'), { recursive: true }); chmodSync(join(root, '.agents/references/wiki/modules'), 0o555);
  try {
    const out = run(root, 'init', '--pack', 'codebase-wiki'); assert.equal(out.code, 2);
    assert(out.result.entries.some((e: any) => e.action === 'created'));
    assert(out.result.entries.some((e: any) => e.action === 'create'));
  } finally { chmodSync(join(root, '.agents/references/wiki/modules'), 0o755); }
  put(root, '.agents/references/wiki/architecture/frontmatter.yml', 'preserved');
  assert.equal(run(root, 'init').code, 0); assert.equal(readFileSync(join(root, '.agents/references/wiki/architecture/frontmatter.yml'), 'utf8'), 'preserved');
});

test('Pack reader preserves hidden paths and exact bytes and rejects missing, unreadable or symlinked resources', async (t) => {
  const pack = host(); const file = '.resources/templates/example.md';
  put(pack, file, '---\r\ntype: Example\r\n---\r\n');
  const bytes = Buffer.from([0, 255, 10]); writeFileSync(join(pack, 'bytes.bin'), bytes);
  const files = readPack(pack); assert.deepEqual(files.get(file), readFileSync(join(pack, file))); assert.deepEqual(files.get('bytes.bin'), bytes);
  assert.throws(() => readPack(join(pack, 'missing')), /ENOENT/);
  await t.test('unreadable Pack resource', { skip: permissionSkip }, () => {
    chmodSync(join(pack, file), 0o000);
    try { assert.throws(() => readPack(pack), /EACCES/); } finally { chmodSync(join(pack, file), 0o644); }
  });
  symlinkSync(join(pack, 'bytes.bin'), join(pack, 'link'));
  assert.throws(() => readPack(pack), /symlinks/);
});
test('editing packaged assets changes new seed output without rebuilding; content roots and preflight remain effective', async (t) => {
  const isolated = host(); cpSync(resolve('dist'), join(isolated, 'dist'), { recursive: true }); for (const module of ['adoption', 'okf', 'writing']) cpSync(resolve('modules', module, 'assets'), join(isolated, 'modules', module, 'assets'), { recursive: true });
  cpSync(resolve('modules/wiki/assets'), join(isolated, 'modules/wiki/assets'), { recursive: true });
  cpSync(resolve('package.json'), join(isolated, 'package.json')); symlinkSync(resolve('node_modules'), join(isolated, 'node_modules'), 'dir');
  const root = host(); put(root, '.agents/repo-seed-config.yml', 'checks: [wiki]\ncontent:\n  dir: knowledge\npack: codebase-wiki\n');
  const pack = join(isolated, 'modules/wiki/assets/pack'); const edited = '---\ntype: Overview\n---\n\n# Custom initial page\n';
  const references = join(isolated, 'modules/wiki/assets/references/wiki');
  const common = join(isolated, 'modules/okf/assets/references/okf.md'); const publicContract = '# Custom public contract\r\n';
  writeFileSync(common, publicContract);
  put(pack, 'OVERVIEW.md', edited); put(references, 'new-section/templates/new-page.md', 'new template\n');
  const cli = join(isolated, 'dist/cli.js');
  const execution = spawnSync('node', [cli, 'init', '--project', root, '--json'], { cwd: tmpdir(), encoding: 'utf8' });
  assert.equal(execution.status, 0, execution.stdout + execution.stderr);
  assert.equal(readFileSync(join(root, '.agents/references/okf.md'), 'utf8'), publicContract);
  assert.equal(readFileSync(join(root, 'knowledge/OVERVIEW.md'), 'utf8'), edited);
  assert.equal(readFileSync(join(root, '.agents/references/wiki/new-section/templates/new-page.md'), 'utf8'), 'new template\n');
  assert.deepEqual(readdirSync(join(root, 'knowledge')).sort(), ['OVERVIEW.md', 'log.md']);
  await t.test('unreadable assets fail preflight without writes', { skip: permissionSkip }, () => {
  const blocked = host(); chmodSync(join(pack, 'OVERVIEW.md'), 0o000);
  try {
    const failed = spawnSync('node', [cli, 'init', '--project', blocked, '--pack', 'codebase-wiki', '--json'], { encoding: 'utf8' });
    assert.equal(failed.status, 2); assert.deepEqual(readdirSync(blocked), []);
  } finally { chmodSync(join(pack, 'OVERVIEW.md'), 0o644); }
  });
  await t.test('unreadable public contract fails preflight without writes', { skip: permissionSkip }, () => {
    const blocked = host(); chmodSync(common, 0o000);
    try {
      const failed = spawnSync('node', [cli, 'init', '--project', blocked, '--pack', 'codebase-wiki', '--json'], { encoding: 'utf8' });
      assert.equal(failed.status, 2); assert.deepEqual(readdirSync(blocked), []);
    } finally { chmodSync(common, 0o644); }
  });
  rmSync(common);
  for (const options of [[], ['--dry-run']]) {
    const blocked = host();
    const failed = spawnSync('node', [cli, 'init', '--project', blocked, '--pack', 'codebase-wiki', '--json', ...options], { encoding: 'utf8' });
    assert.equal(failed.status, 2); assert.match(JSON.parse(failed.stdout).failures[0].message, /ENOENT/);
    assert.deepEqual(readdirSync(blocked), []);
  }
});

test('text and JSON agree on pass, findings, configuration failure and exact positions', () => {
  const root = host(); config(root); put(root, 'wiki/a.md', good);
  for (const state of ['passed', 'findings', 'failed']) {
    if (state === 'findings') put(root, 'wiki/a.md', good + '\nSee [[Other]].\n');
    if (state === 'failed') put(root, '.markdownlint.json', '{ nope');
    const json = run(root, 'lint');
    const text = spawnSync(process.execPath, [resolve('dist/cli.js'), '--project', root, 'lint'], { encoding: 'utf8' });
    assert.equal(text.stderr, ''); assert.equal(text.status, json.code);
    assert.equal(json.result.status, state);
    assert.ok(text.stdout.includes(`${state}: ${json.result.fileCount} files checked`));
    for (const d of json.result.diagnostics) assert.ok(text.stdout.includes(`${d.file}:${d.line}:${d.column} ${d.source}/${d.code}: ${d.message}`));
    for (const f of json.result.failures) assert.ok(text.stdout.includes(`error: ${f.message}`));
    if (state === 'findings') {
      const d = json.result.diagnostics.find((d: any) => d.code === 'no-wiki-links');
      assert.deepEqual([d.file, d.line, d.column], ['wiki/a.md', 9, 5]);
    }
    if (state === 'failed') { assert.equal(json.result.fileCount, 0); assert.deepEqual(json.result.ran, []); }
  }
});

test('empty, MDX-only and selected scopes report actual execution coverage', () => {
  const root = host(); config(root); mkdirSync(join(root, 'wiki'));
  let out = run(root, 'lint'); assert.equal(out.code, 2); assert.equal(out.result.fileCount, 0); assert.deepEqual(out.result.ran, []);
  put(root, 'wiki/only.mdx', '# MDX\n'); out = run(root, 'lint');
  assert.equal(out.code, 1); assert.equal(out.result.fileCount, 0); assert.deepEqual(out.result.ran, ['okf-project']);
  put(root, 'wiki/sub/a.md', good); put(root, 'wiki/b.md', good);
  out = run(root, 'lint', 'wiki/sub'); assert.equal(out.code, 0); assert.equal(out.result.fileCount, 1);
  assert.deepEqual(out.result.ran, ['okf-project', 'frontmatter-syntax', 'okf', 'markdownlint']);
  assert.equal(run(root, 'lint', 'wiki/b.md').result.fileCount, 1);
  put(root, 'wiki/sub/a.md', '---\ntype: [\n---\n\n# Bad\n'); out = run(root, 'lint', 'wiki/sub');
  assert.equal(out.code, 1); assert.equal(out.result.fileCount, 1);
  assert.deepEqual(out.result.ran, ['okf-project', 'frontmatter-syntax', 'markdownlint']);
});

test('read failure retains prior diagnostics and counts only completed documents', { skip: permissionSkip }, () => {
  const root = host(); config(root); put(root, 'wiki/a.md', good + '\n[[Other]]\n'); put(root, 'wiki/b.md', good);
  chmodSync(join(root, 'wiki/b.md'), 0o000);
  try {
    const out = run(root, 'lint'); assert.equal(out.code, 2); assert.equal(out.result.status, 'failed');
    assert.equal(out.result.fileCount, 1); assert.deepEqual(out.result.ran, ['okf-project', 'frontmatter-syntax', 'okf', 'markdownlint']);
    assert.equal(out.result.failures[0].path, 'b.md'); assert.equal(out.result.failures[0].base, 'content');
    assert.match(out.result.failures[0].message, /EACCES/);
    assert.ok(out.result.diagnostics.some((d: any) => d.file === 'wiki/a.md' && d.code === 'no-wiki-links'));
  } finally { chmodSync(join(root, 'wiki/b.md'), 0o644); }
});

test('a throwing rule reaches CLI exit 2 with partial results and never becomes a finding', async () => {
  const isolated = host(); const cli = join(isolated, 'dist/cli.mjs');
  cpSync(resolve('package.json'), join(isolated, 'package.json'));
  symlinkSync(resolve('node_modules'), join(isolated, 'node_modules'), 'dir');
  await build({ entryPoints: [resolve('cli/main.ts')], outfile: cli, bundle: true, platform: 'node', format: 'esm', packages: 'external', plugins: [{
    name: 'test-rule-failure', setup(builder) {
      builder.onLoad({ filter: /rules\/no-wiki-links\.ts$/ }, args => ({
        contents: readFileSync(args.path, 'utf8').replace("const source = typeof file.value", "if (file.data.okfDocName === 'b.md') throw new Error('injected rule failure');\n  const source = typeof file.value"),
        loader: 'ts', resolveDir: dirname(args.path),
      }));
    },
  }] });
  const root = host(); config(root); put(root, 'wiki/a.md', good + '\n[[Other]]\n'); put(root, 'wiki/b.md', good);
  for (const args of [['--json'], []]) {
    const out = spawnSync(process.execPath, [cli, '--project', root, ...args, 'lint'], { encoding: 'utf8' });
    assert.equal(out.status, 2); assert.equal(out.stderr, '');
    if (args.length) {
      const r = JSON.parse(out.stdout); assert.equal(r.status, 'failed'); assert.equal(r.fileCount, 1);
      assert.deepEqual(r.ran, ['okf-project', 'frontmatter-syntax', 'okf', 'markdownlint']);
      assert.deepEqual(r.failures, [{ message: 'OKF rule no-wiki-links failed: injected rule failure', path: 'b.md', base: 'content' }]);
      assert.ok(r.diagnostics.some((d: any) => d.file === 'wiki/a.md' && d.code === 'no-wiki-links'));
      assert.ok(r.diagnostics.every((d: any) => !d.message.includes('injected')));
    } else { assert.match(out.stdout, /error: OKF rule no-wiki-links failed/); assert.match(out.stdout, /failed: 1 files checked/); }
  }
});

test('seed rejects internal symlinks before creating files', () => {
  const root = host(); config(root); mkdirSync(join(root, 'real')); symlinkSync('real', join(root, 'wiki'));
  const before = snapshot(root); assert.equal(run(root, 'init').code, 2); assert.deepEqual(snapshot(root), before);
});

test('schema loader failures stop before checking documents and never become warnings', () => {
  const root = host(); put(root, 'wiki/a.md', good);
  const cases = [
    ['{ not json', '"**"'], ['[]', '"**"'], ['{"$schema":"http://json-schema.org/draft-04/schema#"}', '"**"'],
    ['{"properties":{"x":{"pattern":"["}}}', '"**"'], ['{}', '"docs/"'], ['{}', '"**/*.md"'],
  ];
  for (const [schema, appliesTo] of cases) {
    config(root, `schemas:\n  - appliesTo: ${appliesTo}\n    file: schemas/custom.json\n`); put(root, 'schemas/custom.json', schema!);
    const out = run(root, 'lint'); assert.equal(out.code, 2); assert.equal(out.result.fileCount, 0);
    assert.deepEqual(out.result.ran, []); assert.deepEqual(out.result.diagnostics, []); assert.equal(out.result.failures.length, 1);
  }
  config(root, 'schemas:\n  - appliesTo: "**"\n    file: schemas/custom.json\n  - appliesTo: "**"\n    file: schemas/custom.json\n');
  put(root, 'schemas/custom.json', '{ nope'); assert.equal(run(root, 'lint').result.failures.length, 1);
});

test('schema paths are project-relative, all symlinks and escapes are refused', () => {
  const root = host(); const outside = host(); put(root, 'wiki/a.md', good);
  put(root, 'schemas/custom.json', '{"required":["type"]}'); put(outside, 'external.json', '{}');
  config(root, 'schemas:\n  - appliesTo: "**"\n    file: schemas/custom.json\n'); assert.equal(run(root, 'lint').code, 0);
  symlinkSync(join(root, 'schemas/custom.json'), join(root, 'internal.json'));
  symlinkSync(join(outside, 'external.json'), join(root, 'external.json'));
  for (const path of ['internal.json', 'external.json', join(outside, 'external.json')]) {
    config(root, `schemas:\n  - appliesTo: "**"\n    file: ${path}\n`);
    const out = run(root, 'lint'); assert.equal(out.code, 2); assert.equal(out.result.fileCount, 0);
  }
});

test('an unreadable schema is an execution failure before lint runs', { skip: permissionSkip }, () => {
  const root = host(); config(root, 'schemas:\n  - appliesTo: "**"\n    file: locked.json\n'); put(root, 'wiki/a.md', good); put(root, 'locked.json', '{}');
  chmodSync(join(root, 'locked.json'), 0o000);
  try {
    const out = run(root, 'lint'); assert.equal(out.code, 2); assert.equal(out.result.fileCount, 0);
    assert.deepEqual(out.result.ran, []); assert.match(out.result.failures[0].message, /EACCES/);
  } finally { chmodSync(join(root, 'locked.json'), 0o644); }
});

test('all schema dialects and negated mappings reach CLI diagnostics with one-based positions', () => {
  const root = host();
  config(root, 'schemas:\n  - appliesTo: ["docs/**", "!**/{index,log}"]\n    file: custom.json\n');
  put(root, 'wiki/docs/guide.md', '---\ntype: Module\nstatus: shipped\n---\n\n# Guide\n'); put(root, 'wiki/docs/index.md', '# Index\n');
  for (const dialect of ['http://json-schema.org/draft-06/schema#', 'http://json-schema.org/draft-07/schema#', 'https://json-schema.org/draft/2019-09/schema', 'https://json-schema.org/draft/2020-12/schema']) {
    put(root, 'custom.json', JSON.stringify({ $schema: dialect, type: 'object', definitions: { Status: { enum: ['draft', 'published'] } }, properties: { status: { $ref: '#/definitions/Status' } }, required: ['owner'] }));
    const out = run(root, 'lint'); assert.equal(out.code, 1); assert.equal(out.result.fileCount, 2);
    assert.ok(out.result.ran.includes('frontmatter-schema'));
    const found = out.result.diagnostics.filter((d: any) => d.source === 'frontmatter');
    assert.deepEqual(found.map((d: any) => d.code).sort(), ['enum', 'required']);
    assert.ok(found.every((d: any) => d.file === 'wiki/docs/guide.md'));
    const enumeration = found.find((d: any) => d.code === 'enum'); assert.deepEqual([enumeration.line, enumeration.column], [3, 1]);
  }
});

test('hidden explicit files remain excluded and Markdownlint cascade reaches the CLI', () => {
  const root = host(); config(root); put(root, 'wiki/a.md', good + '\na\tb\n'); put(root, 'wiki/sub/b.md', good + '\na\tb\n');
  put(root, 'wiki/.hidden/a.md', good); put(root, 'wiki/notes.txt', 'not markdown');
  assert.equal(run(root, 'lint', 'wiki/.hidden/a.md').code, 2);
  put(root, '.markdownlint.json', '{"MD047":false}'); put(root, 'wiki/sub/.markdownlint.json', '{"MD010":false,"MD047":false}');
  const out = run(root, 'lint'); assert.equal(out.result.fileCount, 2);
  assert.ok(out.result.diagnostics.some((d: any) => d.file === 'wiki/a.md' && d.code === 'MD010'));
  assert.ok(out.result.diagnostics.every((d: any) => d.file !== 'wiki/sub/b.md'));
});

test('seed plans independent public and Pack resources, preserves config and restores a missing contract', () => {
  const root = host(); config(root); const original = readFileSync(join(root, '.agents/repo-seed-config.yml'));
  const oldContract = '.agents/config/SCHEMA.md';
  put(root, oldContract, '# Host OKF customizations\n');
  const plan = run(root, 'init', '--dry-run'); assert.equal(plan.code, 0);
  assert.ok(!existsSync(join(root, '.agents/references/okf.md')));
  const resources = [
    'wiki/OVERVIEW.md', 'wiki/log.md',
    ...[...readPack(resolve('modules/wiki/assets/references/wiki')).keys()].map(path => join('.agents/references/wiki', path)),
  ];
  assert.ok(plan.result.entries.every((e: any) => e.kind === 'file'));
  assert.deepEqual(plan.result.entries.map((e: any) => e.path).sort(), ['.agents/repo-seed-config.yml', '.agents/references/okf.md', ...resources].sort());
  assert.equal(run(root, 'init').code, 0); assert.deepEqual(readFileSync(join(root, '.agents/repo-seed-config.yml')), original);
  assert.equal(readFileSync(join(root, oldContract), 'utf8'), '# Host OKF customizations\n');
  assert.deepEqual(readFileSync(join(root, '.agents/references/okf.md')), readFileSync(resolve('modules/okf/assets/references/okf.md')));
  rmSync(join(root, '.agents/references/okf.md')); assert.equal(run(root, 'init').code, 0);
  assert.deepEqual(readFileSync(join(root, '.agents/references/okf.md')), readFileSync(resolve('modules/okf/assets/references/okf.md')));
  assert.equal(existsSync(join(root, '.belveth')), false);
  assert.equal(existsSync(join(root, '.agents/skills')), false);
  assert.equal(existsSync(join(root, '.agents/notes')), false);
  const repeated = run(root, 'init', '--dry-run'); assert.equal(repeated.code, 0); assert.equal(repeated.result.dryRun, true);
  assert.ok(repeated.result.entries.every((e: any) => e.action === 'preserve'));
});

test('seed path constraints preserve existing content and reject external, null and symlink targets', () => {
  const outside = host();
  for (const content of ['../escape', outside, 'bad\0path']) {
    const root = host(); put(root, '.agents/repo-seed-config.yml', `checks: [wiki]\ncontent:\n  dir: ${JSON.stringify(content)}\npack: codebase-wiki\n`);
    const before = snapshot(root); assert.equal(run(root, 'init').code, 2); assert.deepEqual(snapshot(root), before);
  }
  const root = host(); symlinkSync(outside, join(root, 'linked'));
  put(root, '.agents/repo-seed-config.yml', 'checks: [wiki]\ncontent:\n  dir: linked/sub\npack: codebase-wiki\n');
  assert.equal(run(root, 'init').code, 2); assert.deepEqual(snapshot(outside), []);
  const skillsHost = host(); mkdirSync(join(skillsHost, '.agents')); symlinkSync(outside, join(skillsHost, '.agents/skills'));
  const skillsBefore = snapshot(skillsHost);
  assert.equal(run(skillsHost, 'init', '--pack', 'codebase-wiki').code, 2);
  assert.deepEqual(snapshot(skillsHost), skillsBefore);
  config(skillsHost);
  assert.equal(run(skillsHost, 'init', '--pack', 'codebase-wiki').code, 0);
  assert.equal(readlinkSync(join(skillsHost, '.agents/skills')), outside); assert.deepEqual(snapshot(outside), []);
  const local = host();
  for (const content of ['knowledge', 'docs/knowledge', 'second']) {
    put(local, '.agents/repo-seed-config.yml', `checks: [wiki]\ncontent:\n  dir: ${content}\npack: codebase-wiki\n`);
    put(local, join(content, '.keep'), 'preserved');
    assert.equal(run(local, 'init', '--no-agent-entry').code, 0); assert.equal(readFileSync(join(local, content, '.keep'), 'utf8'), 'preserved');
    assert.equal(run(local, 'init', '--no-agent-entry').code, 0);
    assert.equal(run(local, 'lint').code, 0);
  }
  for (const content of ['knowledge', 'docs/knowledge', 'second']) assert.equal(readFileSync(join(local, content, 'OVERVIEW.md'), 'utf8'), readFileSync(resolve('modules/wiki/assets/pack/OVERVIEW.md'), 'utf8'));
});

test('resolved project-root content is rejected with migration guidance by seed and lint', () => {
  const root = host(); put(root, 'OVERVIEW.md', good);
  for (const content of ['.', './', 'wiki/..', 'docs/wiki/../..', root]) {
    put(root, '.agents/repo-seed-config.yml', `checks: [wiki]\ncontent:\n  dir: ${JSON.stringify(content)}\npack: codebase-wiki\n`);
    const before = snapshot(root);
    for (const args of [['init'], ['init', '--dry-run'], ['lint']]) {
      const out = run(root, ...args); assert.equal(out.code, 2);
      assert.match(out.result.failures[0].message, /content.dir must be a non-root directory/);
      assert.match(out.result.failures[0].message, /move knowledge content into a subdirectory/);
      assert.deepEqual(snapshot(root), before);
    }
  }
});

test('content roots cannot enter directories excluded from knowledge lint', () => {
  for (const content of ['.belveth', '.agents/skills', 'wiki/.belveth', 'docs/../.hidden/wiki', 'node_modules/wiki', 'docs/node_modules/wiki']) {
    const root = host(); put(root, '.agents/repo-seed-config.yml', `checks: [wiki]\ncontent:\n  dir: ${content}\npack: codebase-wiki\n`);
    const before = snapshot(root);
    for (const command of ['init', 'lint']) {
      const out = run(root, command); assert.equal(out.code, 2);
      assert.match(out.result.failures[0].message, /content.dir is inside an excluded resource directory/);
      assert.deepEqual(snapshot(root), before);
    }
  }
  for (const skill of ['SKILL.md', 'methods/SKILL.md', 'methods/wiki/SKILL.md']) {
    const root = host(); put(root, skill, '# Existing method\n');
    put(root, '.agents/repo-seed-config.yml', 'checks: [wiki]\ncontent:\n  dir: methods/wiki\npack: codebase-wiki\n');
    const before = snapshot(root);
    for (const command of ['init', 'lint']) {
      const out = run(root, command); assert.equal(out.code, 2);
      assert.match(out.result.failures[0].message, /content.dir is inside a Skill resource directory/);
      assert.deepEqual(snapshot(root), before);
    }
  }
  const fresh = host(); put(fresh, 'wiki/SKILL.md', '# Existing method\n');
  const before = snapshot(fresh); assert.equal(run(fresh, 'init', '--pack', 'codebase-wiki').code, 2);
  assert.deepEqual(snapshot(fresh), before);
});

test('a public contract write failure reports its path and the next seed retries', async () => {
  const isolated = host(); symlinkSync(resolve('node_modules'), join(isolated, 'node_modules'), 'dir');
  for (const module of ['adoption', 'okf', 'writing']) cpSync(resolve('modules', module, 'assets'), join(isolated, 'modules', module, 'assets'), { recursive: true });
  cpSync(resolve('modules/doc-conventions/assets'), join(isolated, 'modules/doc-conventions/assets'), { recursive: true });
  mkdirSync(join(isolated, 'modules/wiki'), { recursive: true });
  cpSync(resolve('modules/wiki/assets'), join(isolated, 'modules/wiki/assets'), { recursive: true });
  const cli = join(isolated, 'dist/cli.mjs');
  cpSync(resolve('package.json'), join(isolated, 'package.json'));
  await build({ entryPoints: [resolve('cli/main.ts')], outfile: cli, bundle: true, platform: 'node', format: 'esm', packages: 'external', plugins: [{
    name: 'test-public-contract-write-failure', setup(builder) {
      builder.onLoad({ filter: /\/write\.ts$/ }, args => ({
        contents: readFileSync(args.path, 'utf8').replace("try { writeFileSync(path, resources.get(entry.path)!, { flag: 'wx' }); }", "try { if (entry.path === '.agents/references/okf.md') throw new Error('injected write failure'); writeFileSync(path, resources.get(entry.path)!, { flag: 'wx' }); }"),
        loader: 'ts', resolveDir: dirname(args.path),
      }));
    },
  }] });
  const root = host();
  const out = spawnSync(process.execPath, [cli, '--project', root, '--json', 'init', '--pack', 'codebase-wiki'], { encoding: 'utf8' });
  assert.equal(out.status, 2); const result = JSON.parse(out.stdout);
  assert.deepEqual(result.failures, [{ message: 'injected write failure', path: '.agents/references/okf.md', base: 'project' }]);
  assert.ok(result.entries.some((e: any) => e.action === 'created'));
  assert.ok(result.entries.some((e: any) => e.path === '.agents/references/okf.md' && e.action === 'create'));
  assert.equal(existsSync(join(root, '.agents/references/okf.md')), false);
  assert.equal(existsSync(join(root, 'wiki')), false);
  const textRoot = host();
  const text = spawnSync(process.execPath, [cli, '--project', textRoot, 'init', '--pack', 'codebase-wiki'], { encoding: 'utf8' });
  assert.equal(text.status, 2);
  assert.match(text.stdout, /Resource delivery: 1 created, 0 preserved/);
  assert.match(text.stdout, /created\t.agents\/repo-seed-config.yml/);
  assert.match(text.stdout, /Delivery is incomplete/);
  assert.doesNotMatch(text.stdout, /Next steps:/);
  assert.match(text.stdout, /Root instructions: not written/);
  assert.equal(run(root, 'init').code, 0);
  assert.deepEqual(readFileSync(join(root, '.agents/references/okf.md')), readFileSync(resolve('modules/okf/assets/references/okf.md')));
});
