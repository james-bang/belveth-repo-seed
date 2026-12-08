/** Exercise a new registered module and physically cropped releases through real tarballs. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const source = resolve(import.meta.dirname, '../..');
const work = mkdtempSync(join(tmpdir(), 'seed-modules-'));
const release = join(work, 'release');
mkdirSync(release);
const run = (cwd, program, ...args) => execFileSync(program, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
function install(name) {
  const host = join(work, name), archive = join(host, 'package');
  mkdirSync(archive, { recursive: true });
  run(release, 'pnpm', 'pack', '--pack-destination', archive);
  const tarball = join(archive, readdirSync(archive)[0]);
  writeFileSync(join(host, 'package.json'), '{"private":true}\n');
  run(host, 'npm', 'install', '--ignore-scripts', '--no-audit', '--no-fund', tarball);
  return host;
}
function cli(host, ...args) {
  return JSON.parse(run(host, join(host, 'node_modules/.bin/repo-seed'), '--project', host, '--json', ...args));
}
let complete = false;
try {
  for (const file of ['cli', 'foundation', 'modules', 'package.json', 'build.mjs', 'tsconfig.json', 'LICENSE', 'NOTICE', 'README.md', 'README.zh.md', 'GUIDE.md', 'GUIDE.zh.md', 'GUIDE.i18n.yaml', 'assets/repo-seed-first-run.png']) {
    cpSync(join(source, file), join(release, file), { recursive: true });
  }
  symlinkSync(join(source, 'node_modules'), join(release, 'node_modules'));
  const registration = join(release, 'cli/builtins.ts'), original = readFileSync(registration, 'utf8');
  const sample = join(release, 'modules/sample');
  mkdirSync(join(sample, 'assets'), { recursive: true });
  writeFileSync(join(sample, 'assets/rule.txt'), 'sample method\n');
  writeFileSync(join(sample, 'module.ts'), `import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import type { ModuleDefinition } from '../../foundation/src/module.ts';
import { checkResult } from '../../foundation/src/result.ts';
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
  assert.equal(cli(added, 'init', '--checks', 'sample').agentEntry.action, 'skip');
  assert.equal(existsSync(join(added, 'AGENTS.md')), false);
  assert.match(run(added, join(added, 'node_modules/.bin/repo-seed'), 'init', '--help'), /sample/);
  assert.deepEqual(cli(added, 'resources', 'diff').resources.entries.map(entry => [entry.path, entry.state]), [['rules/sample.txt', 'same']]);
  assert.ok(cli(added, 'lint').ran.includes('sample'));
  writeFileSync(join(added, 'rules/sample.txt'), 'edited');
  assert.equal(cli(added, 'resources', 'diff').resources.entries[0].state, 'different');
  assert.throws(() => cli(added, 'lint'), err => err.status === 1);
  rmSync(sample, { recursive: true });
  let registry = original;
  for (const id of ['notes', 'wiki']) {
    rmSync(join(release, 'modules', id), { recursive: true });
    if (id === 'notes') rmSync(join(release, 'cli/commands/notes.ts'));
    registry = registry.split('\n').filter(line => !line.includes(`import { ${id}Module }`) && line.trim() !== id+'Module,').join('\n');
    writeFileSync(registration, registry);
    const host = install(id === 'notes' ? 'trimmed' : 'base-only');
    const installed = join(host, 'node_modules/@belveth/repo-seed');
    assert.equal(existsSync(join(installed, 'modules/notes')), false);
    const help = run(host, join(host, 'node_modules/.bin/repo-seed'), '--help');
    assert.doesNotMatch(help, /\bnotes\b/i);
    if (id === 'notes') {
      cli(host, 'init', '--pack', 'codebase-wiki');
      assert.ok(existsSync(join(host, '.agents/references/wiki/SCHEMA.md')));
      assert.deepEqual(readdirSync(join(host, 'wiki')).sort(), ['OVERVIEW.md', 'log.md']);
      assert.ok(cli(host, 'lint').ran.length > 1);
    } else {
      assert.equal(existsSync(join(installed, 'modules/wiki')), false);
      assert.doesNotMatch(help, /\bwiki\b/i);
      mkdirSync(join(host, '.agents'));
      cpSync(join(installed, 'foundation/assets/repo-seed-config.yml'), join(host, '.agents/repo-seed-config.yml'));
      cli(host, 'init', '--checks', 'docs,i18n');
      assert.ok(cli(host, 'lint').ran.includes('translation-pairing'));
      assert.equal(cli(host, 'i18n', 'check-prompt').status, 'passed');
    }
  }
  complete = true;
  console.log('Installed optional sample, Wiki without Notes, and Foundation-only releases passed.');
} finally {
  if (complete) rmSync(work, { recursive: true, force: true });
  else console.error('Retained module variant hosts at ' + work);
}
