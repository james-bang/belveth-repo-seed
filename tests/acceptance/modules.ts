/** Exercise a new registered module and physically cropped releases through real tarballs. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import type { Result } from '../../modules/result.ts';

const source = resolve(import.meta.dirname, '../..');
const work = mkdtempSync(join(tmpdir(), 'seed-modules-'));
const release = join(work, 'release');
mkdirSync(release);
const hostEnv = { ...process.env, DSH_ARCHIVE_BASE_REF: 'HEAD' };
const run = (cwd: string, program: string, ...args: string[]) => execFileSync(program, args, { cwd, env: hostEnv, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
function install(name: string) {
  const host = join(work, name), archive = join(host, 'package');
  mkdirSync(archive, { recursive: true });
  run(release, 'pnpm', 'pack', '--pack-destination', archive);
  const tarball = join(archive, readdirSync(archive)[0]);
  writeFileSync(join(host, 'package.json'), '{"private":true}\n');
  run(host, 'npm', 'install', '--ignore-scripts', '--no-audit', '--no-fund', tarball);
  return host;
}
function cli(host: string, ...args: string[]): Result {
  return JSON.parse(run(host, join(host, 'node_modules/.bin/repo-seed'), '--project', host, '--json', ...args));
}
let complete = false;
try {
  for (const file of ['cli', 'modules', 'package.json', 'build.ts', 'tsconfig.json', 'LICENSE', 'NOTICE', 'README.md', 'README.zh.md',
    'CONTRIBUTING.md', 'CONTRIBUTING.zh.md', 'CONTRIBUTING.i18n.yaml',
    'docs/user/README.md', 'docs/user/README.zh.md', 'docs/user/README.i18n.yaml',
    'docs/cookbook/adopt-docs.md', 'docs/cookbook/adopt-docs.zh.md', 'docs/cookbook/adopt-docs.i18n.yaml',
    'docs/upgrade-guide/v0.1.1.md', 'docs/upgrade-guide/v0.1.1.zh.md', 'docs/upgrade-guide/v0.1.1.i18n.yaml',
    'CODE_OF_CONDUCT.md', 'CODE_OF_CONDUCT.zh.md', 'CODE_OF_CONDUCT.i18n.yaml',
    'SECURITY.md', 'SECURITY.zh.md', 'SECURITY.i18n.yaml',
    'ACCESSIBILITY.md', 'ACCESSIBILITY.zh.md', 'ACCESSIBILITY.i18n.yaml', 'assets/repo-seed-first-run.png']) {
    cpSync(join(source, file), join(release, file), { recursive: true });
  }
  symlinkSync(join(source, 'node_modules'), join(release, 'node_modules'));
  const registration = join(release, 'cli/builtins.ts'), original = readFileSync(registration, 'utf8');
  const sample = join(release, 'modules/sample');
  mkdirSync(join(sample, 'assets'), { recursive: true });
  writeFileSync(join(sample, 'assets/rule.txt'), 'sample method\n');
  writeFileSync(join(sample, 'module.ts'), `import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import type { ModuleDefinition } from '../../modules/module.ts';
import { checkResult } from '../../modules/result.ts';
export const sample: ModuleDefinition = {
  id: 'sample',
  assets(pkg) {
    const source = join(pkg, 'modules/sample/assets/rule.txt');
    return { files: new Map([['rules/sample.txt', readFileSync(source)]]), comparable: new Map([['rules/sample.txt', source]]) };
  },
  checks(root) {
    return { applicable: true, operations: [() => checkResult('sample', ['rules/sample.txt'], readFileSync(join(root, 'rules/sample.txt'), 'utf8').trim() === 'sample method' ? [] : ['wrong sample rule'])] };
  },
};
`);
  writeFileSync(registration, "import { sample } from '../modules/sample/module.ts';\n" + original.replace('= [\n', '= [\n  sample,\n'));
  const added = install('added');
  assert.equal(cli(added, 'init', '--checks', 'sample').agentEntry?.action, 'skip');
  assert.equal(existsSync(join(added, 'AGENTS.md')), false);
  assert.match(run(added, join(added, 'node_modules/.bin/repo-seed'), 'init', '--help'), /sample/);
  assert.deepEqual(cli(added, 'resources', 'diff').resources?.entries.map(entry => [entry.path, entry.state]), [['rules/sample.txt', 'same']]);
  assert.ok(cli(added, 'lint').ran?.includes('sample'));
  writeFileSync(join(added, 'rules/sample.txt'), 'edited');
  assert.equal(cli(added, 'resources', 'diff').resources?.entries[0]?.state, 'different');
  assert.throws(() => cli(added, 'lint'), { status: 1 });
  rmSync(sample, { recursive: true });
  const variants = [
    { id: 'notes', directory: 'notes', binding: 'createNotesModule(prepareNotesI18n)' },
    { id: 'wiki', directory: 'wiki', binding: 'wikiModule' },
    { id: 'docs', directory: 'doc-conventions', binding: 'docConventionsModule' },
    { id: 'i18n', directory: 'i18n', binding: 'i18nModule' },
  ];
  for (const [index, { id, directory, binding }] of variants.entries()) {
    const moduleDir = join(release, 'modules', directory);
    const parked = join(work, directory);
    const bridge = join(release, 'cli/commands/notes.ts');
    const usesBridge = id === 'notes' || id === 'i18n';
    renameSync(moduleDir, parked);
    if (usesBridge) renameSync(bridge, join(work, 'notes-bridge.ts'));
    try {
      let registry = original.split('\n').filter(line =>
        !line.includes(`../modules/${directory}/module.ts`) && line.trim() !== `${binding},`).join('\n');
      if (usesBridge) registry = registry.replace(/^import .* from '\.\/commands\/notes\.ts';\n/m, '');
      if (id === 'i18n') registry = registry.replace('createNotesModule(prepareNotesI18n)', 'createNotesModule()');
      writeFileSync(registration, registry);

      const host = install(`variant-${index}`);
      const installed = join(host, 'node_modules/@belveth/repo-seed');
      assert.equal(existsSync(join(installed, 'modules', directory)), false);
      const help = run(host, join(host, 'node_modules/.bin/repo-seed'), '--help');
      assert.doesNotMatch(help, new RegExp(`\\b${id}\\b`, 'i'));
      if (id === 'notes' || id === 'docs') {
        cli(host, 'init', '--pack', 'codebase-wiki');
        assert.ok(existsSync(join(host, '.agents/references/wiki/SCHEMA.md')));
        assert.deepEqual(readdirSync(join(host, 'wiki')).sort(), ['OVERVIEW.md', 'log.md']);
        const { ran } = cli(host, 'lint');
        assert.ok(ran && ran.length > 1);
        if (id === 'docs') {
          const notesHost = join(host, 'notes-host');
          mkdirSync(notesHost);
          run(notesHost, 'git', 'init', '--quiet');
          run(notesHost, 'git', '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--allow-empty', '-m', 'Baseline');
          run(host, join(host, 'node_modules/.bin/repo-seed'), '--project', notesHost, 'init', '--checks', 'notes');
          const writing = readFileSync(join(notesHost, '.agents/skills/seed-maintain-docs/SKILL.md'), 'utf8');
          assert.doesNotMatch(writing, /repo-seed docs budgets/);
        }
      } else if (id === 'wiki') {
        mkdirSync(join(host, '.agents'));
        cpSync(join(installed, 'modules/adoption/assets/repo-seed-config.yml'), join(host, '.agents/repo-seed-config.yml'));
        cli(host, 'init', '--checks', 'docs,i18n');
        assert.ok(cli(host, 'lint').ran?.includes('translation-pairing'));
        assert.equal(cli(host, 'i18n', 'check-prompt').status, 'passed');
      } else {
        run(host, 'git', 'init', '--quiet');
        run(host, 'git', '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--allow-empty', '-m', 'Baseline');
        assert.equal(cli(host, 'init', '--checks', 'docs,notes').status, 'passed');
        assert.equal(cli(host, 'resources', 'diff').status, 'passed');
        assert.equal(cli(host, 'lint').status, 'passed');
        assert.equal(cli(host, 'notes', 'seal', '--base', 'HEAD').status, 'passed');
        assert.ok(!existsSync(join(host, '.agents/references/i18n')));
      }
    } finally {
      renameSync(parked, moduleDir);
      if (usesBridge) renameSync(join(work, 'notes-bridge.ts'), bridge);
      writeFileSync(registration, original);
    }
  }
  complete = true;
  console.log('Installed optional sample and releases cropped independently of Docs, Wiki, Notes, and i18n.');
} finally {
  if (complete) rmSync(work, { recursive: true, force: true });
  else console.error('Retained module variant hosts at ' + work);
}
