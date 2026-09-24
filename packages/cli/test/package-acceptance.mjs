import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync, realpathSync, lstatSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, relative } from 'node:path';
import { createHash } from 'node:crypto';

const pkg = resolve(import.meta.dirname, '..');
const artifacts = join(pkg, '.artifacts');
mkdirSync(artifacts, { recursive: true });
const temp = mkdtempSync(join(tmpdir(), 'bv-install-'));
const report = { status: 'failed', node: process.version, platform: process.platform, at: new Date().toISOString(), checks: [], failures: [] };
let log = '';
function command(bin, args, cwd) {
  const result = spawnSync(bin, args, { cwd, encoding: 'utf8', timeout: 180_000, maxBuffer: 10 * 1024 * 1024 });
  log += `$ ${bin} ${args.join(' ')}\n${result.stdout ?? ''}${result.stderr ?? ''}\n`;
  if (result.error) throw result.error;
  assert.equal(result.status, 0, `${bin} failed: ${result.stdout}${result.stderr}`);
  return result.stdout;
}
function files(root) {
  return readdirSync(root, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => relative(root, join(e.parentPath, e.name))).sort();
}
try {
  const packed = JSON.parse(command('npm', ['pack', '--json', '--pack-destination', temp], pkg))[0];
  const tarball = join(temp, packed.filename);
  report.tarballSha256 = createHash('sha256').update(readFileSync(tarball)).digest('hex');
  const install = join(temp, 'tools'); mkdirSync(install);
  writeFileSync(join(install, 'package.json'), '{"private":true}\n');
  command('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--prefix', install, tarball], temp);
  const installed = join(install, 'node_modules/@belveth/cli');
  assert.equal(lstatSync(installed).isSymbolicLink(), false);
  for (const entry of readdirSync(join(install, 'node_modules'), { recursive: true, withFileTypes: true })) {
    if (!entry.isSymbolicLink()) continue;
    const target = realpathSync(join(entry.parentPath, entry.name));
    assert.ok(target.startsWith(`${install}/`), `Dependency escapes installation: ${target}`);
  }
  assert.deepEqual(files(join(installed, 'assets')), files(join(pkg, 'assets')));
  for (const file of files(join(pkg, 'assets'))) assert.deepEqual(readFileSync(join(installed, 'assets', file)), readFileSync(join(pkg, 'assets', file)), file);
  report.checks.push('real tarball and dependencies installed without workspace links; all asset paths and bytes match');
  const host = join(temp, 'host'); mkdirSync(host);
  const bv = join(install, 'node_modules/.bin/bv');
  function run(...args) {
    const out = spawnSync(bv, ['--project', host, '--json', ...args], { cwd: temp, encoding: 'utf8', timeout: 30_000 });
    if (out.error) throw out.error;
    assert.equal(out.stderr, '');
    log += `$ bv ${args.join(' ')}\n${out.stdout}\n`;
    return { code: out.status, result: JSON.parse(out.stdout) };
  }
  assert.equal(run('seed', '--pack', 'codebase-wiki', '--dry-run').code, 0);
  assert.deepEqual(readdirSync(host), []);
  const seeded = run('seed', '--pack', 'codebase-wiki'); assert.equal(seeded.code, 0);
  assert.ok(seeded.result.entries.every(e => e.action === 'created'));
  for (const file of files(join(pkg, 'assets/packs/codebase-wiki'))) assert.deepEqual(readFileSync(join(host, 'wiki', file)), readFileSync(join(pkg, 'assets/packs/codebase-wiki', file)), file);
  for (const file of files(join(pkg, 'assets/skills'))) assert.deepEqual(readFileSync(join(host, '.agents/skills', file)), readFileSync(join(pkg, 'assets/skills', file)), file);
  report.checks.push('installed executable dry-run and seed deliver hidden Pack resources and complete Skills byte-for-byte');
  const clean = run('lint'); assert.equal(clean.code, 0); assert.equal(clean.result.fileCount, 2);
  writeFileSync(join(host, 'wiki/OVERVIEW.md'), '# User edited\n');
  writeFileSync(join(host, '.agents/skills/codebase-wiki/SKILL.md'), 'User method\n');
  const before = files(host).map(file => [file, readFileSync(join(host, file)).toString('base64')]);
  assert.equal(run('seed').code, 0);
  assert.deepEqual(files(host).map(file => [file, readFileSync(join(host, file)).toString('base64')]), before);
  const bad = run('lint'); assert.equal(bad.code, 1);
  assert.ok(bad.result.diagnostics.some(d => d.code === 'frontmatter-required' && d.file === 'OVERVIEW.md'));
  writeFileSync(join(host, '.belveth/config.yml'), 'content: [\n');
  const failed = run('lint'); assert.equal(failed.code, 2); assert.equal(failed.result.status, 'failed'); assert.ok(failed.result.failures.length);
  report.checks.push('repeat seed preserves edits; lint positive, negative and configuration failure exit 0/1/2');
  report.status = 'passed';
} catch (error) {
  report.failures.push(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
} finally {
  writeFileSync(join(artifacts, 'package-acceptance.log'), log);
  writeFileSync(join(artifacts, 'package-acceptance.json'), JSON.stringify(report, null, 2) + '\n');
  rmSync(temp, { recursive: true, force: true });
}
console.log(JSON.stringify(report, null, 2));
