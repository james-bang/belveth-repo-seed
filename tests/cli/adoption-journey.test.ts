import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';
import { permissionSkip } from './permissions.ts';
import { parse } from 'yaml';
import { parseMarkdown, visitMarkdown } from '../../modules/formats/src/markdown.ts';

const cli = resolve(import.meta.dirname, '../../dist/cli.js');
function host(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'seed journey '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const run = (args: string[], explicit = true, cwd = root, variables: NodeJS.ProcessEnv = { DSH_ARCHIVE_BASE_REF: 'HEAD' }) => {
    const result = spawnSync(process.execPath, [cli, ...(explicit ? ['--project', cwd] : []), '--json', ...args], { cwd, env: { ...process.env, ...variables }, encoding: 'utf8' });
    assert.ifError(result.error);
    return { code: result.status, result: JSON.parse(result.stdout) };
  };
  const git = (...args: string[]) => execFileSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', ...args], { cwd: root });
  return { root, run, git };
}

test('new hosts adopt only the requested capabilities and dry-run remains read-only', t => {
  const variants = [
    { args: [], checks: ['docs', 'notes'] },
    { args: ['--checks', 'docs'], checks: ['docs'] },
    { args: ['--pack', 'codebase-wiki'], checks: ['docs', 'wiki'] },
    { args: ['--checks', 'wiki', '--pack', 'codebase-wiki'], checks: ['wiki'] },
    { args: ['--checks', 'docs,notes'], checks: ['docs', 'notes'] },
    { args: ['--checks', 'notes'], checks: ['notes'] },
    { args: ['--checks', 'i18n'], checks: ['i18n'] },
    { args: ['--checks', 'docs,wiki,notes,i18n', '--pack', 'codebase-wiki'], checks: ['docs', 'wiki', 'notes', 'i18n'] },
  ];
  for (const { args, checks } of variants) {
    const { root, run, git } = host(t);
    if (checks.includes('notes')) {
      git('init', '--quiet');
      git('commit', '--allow-empty', '--quiet', '-m', 'Baseline');
    }
    const before = readdirSync(root);
    const preview = run(['init', ...args, '--dry-run']);
    assert.equal(preview.code, 0, JSON.stringify(preview));
    assert.deepEqual(readdirSync(root), before);
    const delivered = run(['init', ...args]);
    assert.equal(delivered.code, 0);
    assert.deepEqual(delivered.result.guidance.checks, checks);
    assert.equal(delivered.result.guidance.project, root);
    const { modules } = delivered.result.guidance.nextSteps;
    assert.deepEqual(modules.map((module: { id: string }) => module.id), checks);
    if (checks.includes('i18n')) {
      const i18n = modules.find((module: { id: string }) => module.id === 'i18n');
      assert.equal(i18n.steps.length, 4);
      assert.match(i18n.steps[0], /bilingual scope/);
      assert.match(i18n.steps[1], /i18n\.include, i18n\.ignore, and i18n\.excluded/);
      assert.match(i18n.steps[2], /i18n check <pair>/);
      assert.match(i18n.steps[3], /i18n check-prompt/);
    }
    const snippet = delivered.result.guidance.rootInstructions.snippet;
    for (const [capability, marker] of [['docs', '.agents/skills/seed-maintain-docs/SKILL.md'], ['wiki', 'Wiki overview'], ['notes', '.agents/references/notes/README.md#when-to-write-one'], ['i18n', 'bilingual maintenance']]) {
      assert.equal(snippet.includes(marker), checks.includes(capability!), marker);
    }
    assert.equal(delivered.result.agentEntry.written, true);
    assert.ok(readFileSync(join(root, 'AGENTS.md'), 'utf8').includes(snippet));
    const configuration = readFileSync(join(root, '.agents/repo-seed-config.yml'));
    assert.deepEqual(parse(configuration.toString()).checks, checks);
    assert.equal(existsSync(join(root, 'wiki')), checks.includes('wiki'));
    assert.equal(existsSync(join(root, '.agents/references/wiki/SCHEMA.md')), checks.includes('wiki'));
    assert.equal(existsSync(join(root, '.agents/references/okf.md')), checks.includes('wiki') || checks.includes('notes'));
    assert.equal(existsSync(join(root, '.agents/notes')), checks.includes('notes'));
    assert.equal(existsSync(join(root, '.agents/skills/seed-translate-docs')), checks.includes('i18n'));
    assert.doesNotMatch(snippet, /#freezing-pairs/);
    if (checks.includes('notes')) {
      const archive = readFileSync(join(root, '.agents/references/notes/archiving.md'), 'utf8');
      assert.equal(archive.includes('../i18n/maintenance.md#freezing-pairs'), checks.includes('i18n'));
    }
    assert.equal(run(['init', ...args]).code, 0);
    assert.deepEqual(readFileSync(join(root, '.agents/repo-seed-config.yml')), configuration);
    if (args.length === 0) {
      assert.ok(delivered.result.guidance.nextSteps.finish.includes('Run repo-seed lint.'));
      assert.equal(run(['lint']).code, 0);
    }
    if (checks.length === 2 && checks.includes('docs') && checks.includes('wiki')) assert.equal(run(['lint', 'AGENTS.md']).code, 0);
  }
});

test('Notes init checks the worktree and lint baseline before creating resources', t => {
  const { root, run, git } = host(t);
  const local = { CI: undefined, DSH_ARCHIVE_BASE_REF: undefined };
  const assertRejected = (options: string[], expected: RegExp, variables: NodeJS.ProcessEnv, project = root) => {
    const before = readdirSync(project);
    const rejected = run(['init', ...options], true, project, variables);
    assert.equal(rejected.code, 2);
    assert.match(rejected.result.failures[0].message, expected);
    assert.match(rejected.result.failures[0].message, /--checks docs/);
    assert.deepEqual(readdirSync(project), before);
  };
  assertRejected([], /Git worktree root/, local);
  git('init', '--quiet');
  assertRejected([], /Create the first Git commit/, local);
  assertRejected(['--dry-run'], /Create the first Git commit/, local);
  git('commit', '--allow-empty', '--quiet', '-m', 'Baseline');
  assertRejected([], /DSH_ARCHIVE_BASE_REF/, { ...local, CI: 'true' });
  assertRejected([], /usable Git baseline.*DSH_ARCHIVE_BASE_REF/, { ...local, DSH_ARCHIVE_BASE_REF: 'missing' });
  const nested = join(root, 'nested');
  mkdirSync(nested);
  assertRejected([], /Git worktree root/, local, nested);
  assert.equal(run(['init'], true, root, { CI: 'true', DSH_ARCHIVE_BASE_REF: 'HEAD' }).code, 0);
  assert.equal(run(['lint'], true, root, local).code, 0);
});

test('Notes init preserves historical archive state on an unborn branch with an explicit baseline', t => {
  const { root, run, git } = host(t);
  git('init', '--quiet');
  git('commit', '--allow-empty', '--quiet', '-m', 'Baseline');
  assert.equal(run(['init']).code, 0);
  git('add', '.');
  git('commit', '--quiet', '-m', 'Adopt Notes');
  const baseline = git('rev-parse', 'HEAD').toString().trim();
  git('switch', '--orphan', 'fresh-branch');
  assert.deepEqual(readdirSync(root), ['.git']);
  const rejected = run(['init'], true, root, { DSH_ARCHIVE_BASE_REF: baseline });
  assert.equal(rejected.code, 2);
  assert.match(rejected.result.failures[0].message, /restore and verify its archive state/);
  assert.deepEqual(readdirSync(root), ['.git']);
});

test('handoff previews delivery, preserves root instructions and exposes actual lint coverage', t => {
  const { root, run } = host(t);
  writeFileSync(join(root, 'AGENTS.md'), '# Host instructions\n\nKeep this policy.\n');
  const invokeText = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });
  const preview = invokeText('init', '--checks', 'docs', '--dry-run');
  assert.equal(preview.status, 0);
  assert.match(preview.stdout, /Preview \(no files written\): 0 created/);
  assert.match(preview.stdout, /After creating resources, next steps/);
  const steps = run(['init', '--checks', 'docs', '--dry-run']).result.guidance.nextSteps;
  const handoff = preview.stdout.split('After creating resources, next steps:\n\n')[1];
  assert.ok(handoff);
  assert.deepEqual(handoff.trimEnd().split('\n'), [
    'Prepare',
    ...steps.prepare.map((step: string) => `  - ${step}`),
    '',
    'Module tasks',
    '  docs',
    ...steps.modules[0].steps.map((step: string) => `    - ${step}`),
    '',
    'Verify and commit',
    ...steps.finish.map((step: string) => `  - ${step}`),
    'passed',
  ]);
  assert.equal(existsSync(join(root, '.agents')), false);
  const initialized = invokeText('init', '--checks', 'docs');
  assert.equal(initialized.status, 0);
  assert.match(initialized.stdout, /Resource delivery: \d+ created, 0 preserved/);
  assert.match(initialized.stdout, /Root instructions: appended/);
  assert.doesNotMatch(initialized.stdout, /^created\t/m);
  assert.ok(readFileSync(join(root, 'AGENTS.md'), 'utf8').startsWith('# Host instructions\n\nKeep this policy.\n'));
  assert.match(invokeText('init').stdout, /Resource delivery: 0 created, \d+ preserved/);
  const checked = run(['lint']);
  assert.equal(checked.code, 0);
  assert.ok(checked.result.ran.length > 0);
  const text = invokeText('lint');
  assert.equal(text.status, 0);
  assert.ok(text.stdout.includes(`Checks run: ${checked.result.ran.join(', ')}`));
  const command = run(['init']).result.guidance.nextSteps.prepare[0].split('cd ')[1];
  if (process.platform !== 'win32') {
    const changed = spawnSync('sh', ['-c', `cd ${command} && pwd`], { encoding: 'utf8' });
    assert.equal(changed.status, 0);
    assert.equal(changed.stdout.trim(), root);
  }
});

test('Wiki handoff uses the Pack snippet and resolves a nested content directory with special characters', t => {
  const { root, run } = host(t);
  mkdirSync(join(root, '.agents'));
  const content = "docs/knowledge (a) #1";
  writeFileSync(join(root, '.agents/repo-seed-config.yml'), `checks: [wiki]\npack: codebase-wiki\ncontent: {dir: ${JSON.stringify(content)}}\n`);
  const result = run(['init']);
  assert.equal(result.code, 0, JSON.stringify(result));
  const guidance = result.result.guidance;
  const urls: string[] = [];
  visitMarkdown(parseMarkdown(guidance.rootInstructions.snippet), node => { if (node.type === 'link') urls.push(node.url); });
  assert.deepEqual(urls.map(decodeURIComponent), [`${content}/OVERVIEW.md`, '.agents/references/wiki/SCHEMA.md#public-contract-and-task-routes']);
  for (const url of urls) {
    const [path] = url.split('#');
    assert.ok(existsSync(resolve(root, decodeURIComponent(path!))), url);
  }
  assert.deepEqual(readdirSync(join(root, content)).sort(), ['OVERVIEW.md', 'log.md']);
  assert.deepEqual(guidance.nextSteps.modules, [{ id: 'wiki', steps: [
    'Use the task routes in .agents/references/wiki/SCHEMA.md to try a generation or refresh.',
    'Review the Wiki navigation and source evidence.',
  ] }]);
  assert.doesNotMatch(guidance.rootInstructions.snippet, /seed-maintain-docs|\.agents\/references\/notes\/README\.md|bilingual maintenance/);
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

test('init rejects incomplete enabled Docs configuration before writing', t => {
  for (const [docs, field] of [
    ['', ': docs'],
    ['docs: {ignore: [], budgets: {}}\n', 'docs: include'],
    ['docs: {include: [AGENTS.md], budgets: {}}\n', 'docs: ignore'],
    ['docs: {include: [AGENTS.md], ignore: []}\n', 'docs.budgets'],
  ] as const) {
    const { root, run } = host(t);
    const instructions = '# Host instructions\n';
    const config = `checks: [docs]\n${docs}`;
    mkdirSync(join(root, '.agents'));
    writeFileSync(join(root, 'AGENTS.md'), instructions);
    writeFileSync(join(root, '.agents/repo-seed-config.yml'), config);

    for (const options of [[], ['--dry-run'], ['--no-agent-entry']]) {
      const result = run(['init', ...options]);
      assert.equal(result.code, 2, JSON.stringify(result));
      const [{ message }] = result.result.failures;
      assert.ok(message.startsWith('.agents/repo-seed-config.yml'), message);
      assert.ok(message.includes(field), message);
      assert.deepEqual(readdirSync(root).sort(), ['.agents', 'AGENTS.md']);
      assert.deepEqual(readdirSync(join(root, '.agents')), ['repo-seed-config.yml']);
      assert.equal(readFileSync(join(root, 'AGENTS.md'), 'utf8'), instructions);
      assert.equal(readFileSync(join(root, '.agents/repo-seed-config.yml'), 'utf8'), config);
    }

    writeFileSync(join(root, '.agents/repo-seed-config.yml'), 'checks: [docs]\ndocs: {include: [AGENTS.md], ignore: [], budgets: {}}\n');
    assert.equal(run(['init']).code, 0);
    assert.equal(run(['lint']).code, 0);
  }
});

test('implicit nested init points to the existing project while an explicit nested target is permitted', t => {
  const { root, run } = host(t);
  assert.equal(run(['init', '--checks', 'docs']).code, 0);
  const nested = join(root, 'docs with spaces');
  mkdirSync(nested);
  const missing = run(['lint'], false, nested);
  assert.equal(missing.code, 2);
  assert.match(JSON.stringify(missing.result), /Existing project/);
  const implicit = run(['init'], false, nested);
  assert.equal(implicit.code, 2);
  assert.deepEqual(readdirSync(nested), []);
  assert.equal(run(['init', '--checks', 'docs'], true, nested).code, 0);
  assert.ok(existsSync(join(nested, '.agents/repo-seed-config.yml')));
});

test('argument-free help shows the default capabilities without requiring any host files', t => {
  const { root } = host(t);
  const result = spawnSync(process.execPath, [cli], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Run repo-seed init to enable docs and notes/);
  assert.deepEqual(readdirSync(root), []);
});

test('an inaccessible ancestor configuration cannot silently create a nested project', { skip: permissionSkip }, t => {
  const { root, run } = host(t);
  assert.equal(run(['init', '--checks', 'docs']).code, 0);
  const nested = join(root, 'child');
  mkdirSync(nested);
  const protectedDirectory = join(root, '.agents');
  chmodSync(protectedDirectory, 0o000);
  try {
    const result = run(['init'], false, nested);
    assert.equal(result.code, 2);
    assert.match(JSON.stringify(result.result), /EACCES/);
    assert.deepEqual(readdirSync(nested), []);
    assert.equal(run(['init', '--checks', 'docs'], true, nested).code, 0);
  } finally { chmodSync(protectedDirectory, 0o755); }
});
