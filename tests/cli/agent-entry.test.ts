import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';
import { parse, stringify } from 'yaml';

const cli = resolve(import.meta.dirname, '../../dist/cli.js');
function host(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'root entry host '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const run = (...args: string[]) => {
    const output = spawnSync(process.execPath, [cli, '--project', root, '--json', ...args], { encoding: 'utf8', env: { ...process.env, DSH_ARCHIVE_BASE_REF: 'HEAD' } });
    assert.ifError(output.error);
    return { code: output.status, result: JSON.parse(output.stdout) };
  };
  const write = (path: string, bytes: string | Buffer) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), bytes); };
  const snapshot = () => readdirSync(root, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => {
    const path = join(e.parentPath, e.name); return [path.slice(root.length), readFileSync(path).toString('base64'), statSync(path).mode];
  }).sort(([a], [b]) => String(a).localeCompare(String(b)));
  return { root, run, write, snapshot };
}

test('public init previews full root diff, creates root and repeats without changing user files', t => {
  const { root, run, snapshot } = host(t);
  const preview = run('init', '--checks', 'docs', '--dry-run'); assert.equal(preview.code, 0);
  assert.equal(preview.result.agentEntry.action, 'create'); assert.equal(preview.result.agentEntry.written, false);
  assert.match(preview.result.agentEntry.diff, /\+<!-- repo-seed:entry:start -->/); assert.deepEqual(readdirSync(root), []);
  const created = run('init', '--checks', 'docs'); assert.equal(created.code, 0, JSON.stringify(created));
  assert.equal(created.result.agentEntry.written, true);
  assert.ok(!created.result.entries.some((entry: any) => entry.path === 'AGENTS.md'));
  const before = snapshot(); const repeated = run('init');
  assert.equal(repeated.code, 0); assert.equal(repeated.result.agentEntry.action, 'preserve');
  assert.equal(repeated.result.agentEntry.written, false); assert.deepEqual(snapshot(), before);
  assert.ok(!readdirSync(root).some(name => name.startsWith('.repo-seed-agent-entry')));
});

test('init delivers decision lookup, default writing rules and archive guidance only when Notes is selected', t => {
  const instruction = 'Before a non-trivial change, search `.agents/notes/` for relevant active decisions and read them.';
  const writingRules = '.agents/references/notes/README.md';
  const archiveProcedure = '.agents/references/notes/archiving.md';
  for (const checks of ['docs', 'docs,notes']) {
    const { root, run } = host(t);
    const notesSelected = checks === 'docs,notes';
    if (notesSelected) {
      execFileSync('git', ['init', '--quiet'], { cwd: root });
      execFileSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--allow-empty', '--quiet', '-m', 'Baseline'], { cwd: root });
    }
    const result = run('init', '--checks', checks);
    assert.equal(result.code, 0, JSON.stringify(result));
    const entry = readFileSync(join(root, 'AGENTS.md'), 'utf8');
    assert.match(entry, /^### Enabled modules\n\n<!-- repo-seed:module:docs:start -->\n\n#### `docs`$/m);
    const expectedMarkers = checks.split(',').flatMap(id => [
      `<!-- repo-seed:module:${id}:start -->`,
      `<!-- repo-seed:module:${id}:end -->`,
    ]);
    assert.deepEqual(entry.match(/^<!-- repo-seed:module:.+ -->$/gm), expectedMarkers);
    assert.equal(/^#### `notes`$/m.test(entry), notesSelected, entry);
    assert.equal(entry.includes(instruction), notesSelected, entry);
    assert.equal(entry.includes(`(${writingRules}#when-to-write-one)`), notesSelected, entry);
    assert.equal(entry.includes(`(${archiveProcedure})`), notesSelected, entry);
    assert.equal(existsSync(join(root, writingRules)), notesSelected);
    assert.equal(existsSync(join(root, archiveProcedure)), notesSelected);
    assert.doesNotMatch(entry, /State when a decision requires a Note/);

    const notes = result.result.guidance.nextSteps.modules.find((module: { id: string }) => module.id === 'notes');
    assert.equal(Boolean(notes), notesSelected);
    if (notes) {
      assert.match(notes.steps.join('\n'), /Use an explicit trusted pre-change commit for CI and sealing/);
      assert.doesNotMatch(notes.steps.join('\n'), /Declare the host decision-recording policy/);
    }
    if (notesSelected) assert.match(readFileSync(join(root, writingRules), 'utf8'), /<a id="when-to-write-one"><\/a>/);
  }
});

test('automatic append retains original BOM, mixed line endings and file permissions', t => {
  const { root, run, write } = host(t);
  const original = Buffer.from('\uFEFF# 宿主\r\n\r\n原有政策。\nExtra policy');
  write('AGENTS.md', original); chmodSync(join(root, 'AGENTS.md'), 0o640);
  const result = run('init', '--checks', 'docs'); assert.equal(result.code, 0);
  assert.equal(result.result.agentEntry.action, 'append');
  assert.deepEqual(readFileSync(join(root, 'AGENTS.md')).subarray(0, original.length), original);
  assert.equal(statSync(join(root, 'AGENTS.md')).mode & 0o777, 0o640);
});

test('matching manual instructions remain unchanged and unclaimed', t => {
  const { root, run, write } = host(t);
  const preview = run('init', '--checks', 'docs', '--dry-run');
  const original = '# Host\n\nKeep this.\n\n' + preview.result.guidance.rootInstructions.snippet + '\n';
  write('AGENTS.md', original);
  const result = run('init', '--checks', 'docs'); assert.equal(result.code, 0);
  assert.equal(result.result.agentEntry.action, 'preserve');
  assert.match(result.result.agentEntry.reason, /manual/);
  assert.equal(readFileSync(join(root, 'AGENTS.md'), 'utf8'), original);
});

test('different root blocks stop before resource repair; explicit opt-out retains the edited root', t => {
  const { root, run, write, snapshot } = host(t);
  assert.equal(run('init', '--checks', 'docs').code, 0);
  const altered = readFileSync(join(root, 'AGENTS.md'), 'utf8').replace("through the host's documented check.", 'with host approval.');
  write('AGENTS.md', altered);
  const missing = '.agents/skills/seed-design-agent-tools/SKILL.md'; rmSync(join(root, missing));
  const before = snapshot();
  for (const args of [['init', '--dry-run'], ['init']]) {
    const result = run(...args); assert.equal(result.code, 2);
    assert.equal(result.result.agentEntry.action, 'review'); assert.match(result.result.agentEntry.diff, /host approval/);
    assert.deepEqual(snapshot(), before);
  }
  const skipped = run('init', '--no-agent-entry'); assert.equal(skipped.code, 0);
  assert.equal(skipped.result.agentEntry.action, 'skip'); assert.equal(readFileSync(join(root, 'AGENTS.md'), 'utf8'), altered);
  assert.ok(existsSync(join(root, missing)));
});

test('changing the Wiki root or capabilities does not add a second entry', t => {
  for (const wiki of [true, false]) {
    const { root, run, write, snapshot } = host(t);
    const first = run('init', '--checks', wiki ? 'wiki' : 'docs', ...(wiki ? ['--pack', 'codebase-wiki'] : []));
    assert.equal(first.code, 0);
    write('AGENTS.md', first.result.guidance.rootInstructions.snippet + '\n');
    write('.agents/repo-seed-config.yml', stringify({ checks: ['wiki'], content: { dir: 'new/knowledge' }, pack: 'codebase-wiki' }));
    const before = snapshot(); const result = run('init'); assert.equal(result.code, 2);
    assert.match(result.result.agentEntry.diff, /entry-excerpt/); assert.deepEqual(snapshot(), before);
    assert.equal(existsSync(join(root, 'new')), false);
  }
});

test('root companions and active root i18n selection block mutations without expanding capabilities', t => {
  for (const existingCompanion of [true, false]) {
    const { root, run, write, snapshot } = host(t);
    write('AGENTS.md', '# Host\n\nKeep policy.\n');
    if (existingCompanion) write('AGENTS.zh.md', '# 宿主\n');
    else write('.agents/repo-seed-config.yml', stringify({
      checks: ['docs', 'i18n'],
      docs: { include: ['AGENTS.md'], ignore: [], budgets: {} },
      i18n: { include: ['AGENTS.md'], ignore: [], excluded: [] },
    }));
    const options = existingCompanion ? ['--checks', 'docs'] : [];
    const before = snapshot(); const result = run('init', ...options); assert.equal(result.code, 2);
    assert.match(result.result.agentEntry.reason, /bilingual/); assert.deepEqual(snapshot(), before);
    assert.equal(run('init', ...options, '--no-agent-entry').code, 0);
    assert.equal(readFileSync(join(root, 'AGENTS.md'), 'utf8'), '# Host\n\nKeep policy.\n');
    assert.equal(existsSync(join(root, 'wiki')), false); assert.equal(existsSync(join(root, '.agents/notes')), false);
    if (existingCompanion) assert.deepEqual(parse(readFileSync(join(root, '.agents/repo-seed-config.yml'), 'utf8')).checks, ['docs']);
  }
});

test('root symlinks are rejected by default while explicit opt-out does not inspect them', { skip: process.platform === 'win32' }, t => {
  const { root, run } = host(t);
  symlinkSync('/nonexistent-root', join(root, 'AGENTS.md'));
  assert.equal(run('init', '--checks', 'docs').code, 2); assert.equal(existsSync(join(root, '.agents')), false);
  assert.equal(run('init', '--checks', 'docs', '--no-agent-entry').code, 0); assert.ok(statSync(join(root, '.agents')).isDirectory());
});

test('manual init explains the missing i18n scope and automatic init reports the same handoff on failure', t => {
  const { run, write, snapshot } = host(t);
  write('.agents/repo-seed-config.yml', 'checks: [i18n]\n');
  const before = snapshot();
  const preview = run('init', '--dry-run', '--no-agent-entry');
  assert.equal(preview.code, 0);
  const { prepare, modules } = preview.result.guidance.nextSteps;
  assert.match(prepare[1], /Review and merge the root instruction snippet into AGENTS\.md/);
  assert.equal(modules[0].id, 'i18n');
  assert.match(modules[0].steps[1], /provide i18n.include, i18n.ignore, and i18n.excluded/);
  const automatic = run('init', '--dry-run');
  assert.equal(automatic.code, 2);
  assert.deepEqual(automatic.result.guidance.nextSteps, preview.result.guidance.nextSteps);
  assert.deepEqual(snapshot(), before);
});
