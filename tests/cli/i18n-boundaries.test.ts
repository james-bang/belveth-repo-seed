import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';
import { writeHostConfig } from '../helpers/config.ts';

const cli = resolve(import.meta.dirname, '../../dist/cli.js');
const english = '# Guide\n\nEnglish | [中文](guide.zh.md)\n\n```ts\nx()\n```\n';
const chinese = '# 指南\n\n[English](guide.md) | 中文\n\n```ts\nx()\n```\n';

function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'seed-i18n-boundaries-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...args: string[]) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' }).trim();
  git('init', '-q');
  mkdirSync(join(root, 'docs'));
  mkdirSync(join(root, '.agents/references/i18n'), { recursive: true });
  writeFileSync(join(root, '.agents/references/i18n/terminology.md'), '# Terms\n');
  writeHostConfig(root, { checks: ['i18n'], i18n: { include: ['docs/*.md'], ignore: [], excluded: [] } });
  writeFileSync(join(root, 'docs/guide.md'), english);
  writeFileSync(join(root, 'docs/guide.zh.md'), chinese);
  const invoke = (args: string[], environment: NodeJS.ProcessEnv = {}) => {
    const result = spawnSync(process.execPath, [cli, '--project', root, '--json', 'i18n', ...args], { encoding: 'utf8', env: { ...process.env, ...environment } });
    assert.ifError(result.error);
    return { code: result.status, result: JSON.parse(result.stdout), stderr: result.stderr };
  };
  return { root, git, invoke };
}

test('explicit project confirmation and cached reads isolate another repository context', t => {
  const target = fixture(t);
  const other = fixture(t);
  const injected = { GIT_DIR: join(other.root, '.git'), GIT_WORK_TREE: other.root, GIT_INDEX_FILE: join(other.root, '.git/index') };
  const foreignBefore = other.git('for-each-ref');
  for (const environment of [{ GIT_DIR: injected.GIT_DIR }, { GIT_WORK_TREE: injected.GIT_WORK_TREE }, { GIT_INDEX_FILE: injected.GIT_INDEX_FILE }, injected]) {
    const confirmed = target.invoke(['confirm', 'docs/guide.md'], environment);
    assert.equal(confirmed.code, 0, JSON.stringify(confirmed));
  }
  assert.equal(other.git('for-each-ref'), foreignBefore);
  assert.equal(target.git('for-each-ref', '--format=%(refname)', 'refs/dsh').split('\n').length, 2);
  writeFileSync(join(target.root, 'docs/guide.md'), english.replace('x()', 'y()'));
  const brief = target.invoke(['brief', 'docs/guide.md']);
  assert.equal(brief.code, 0, JSON.stringify(brief));
  target.git('add', '.');
  // A drifted target index must remain drifted even if a foreign index is empty.
  const checked = target.invoke(['check', '--cached', 'docs/guide.md'], injected);
  assert.equal(checked.code, 1, JSON.stringify(checked));
});

for (const parentLink of [false, true]) {
  test(`apply refuses an external ${parentLink ? 'parent directory' : 'counterpart'} symlink before writing`, t => {
    const host = fixture(t);
    const outside = fixture(t);
    assert.equal(host.invoke(['confirm', 'docs/guide.md']).code, 0);
    const record = readFileSync(join(host.root, 'docs/guide.i18n.yaml'));
    writeFileSync(join(host.root, 'docs/guide.md'), english.replace('x()', 'y()'));
    if (parentLink) {
      // Both roots hold the same recorded baseline, so the external tree is a valid apply candidate.
      writeFileSync(join(outside.root, 'docs/guide.md'), english.replace('x()', 'y()'));
      writeFileSync(join(outside.root, 'docs/guide.i18n.yaml'), record);
      rmSync(join(host.root, 'docs'), { recursive: true });
      symlinkSync(join(outside.root, 'docs'), join(host.root, 'docs'), 'dir');
    } else {
      rmSync(join(host.root, 'docs/guide.zh.md'));
      symlinkSync(join(outside.root, 'docs/guide.zh.md'), join(host.root, 'docs/guide.zh.md'));
    }
    const externalBefore = readFileSync(join(outside.root, 'docs/guide.zh.md'));
    const result = host.invoke(['brief', '--apply', 'docs/guide.md']);
    assert.equal(result.code, 2, JSON.stringify(result));
    assert.match(JSON.stringify(result.result), /[Ss]ymlink/);
    assert.deepEqual(readFileSync(join(outside.root, 'docs/guide.zh.md')), externalBefore);
    assert.deepEqual(readFileSync(join(host.root, 'docs/guide.i18n.yaml')), record);
  });
}

test('automatic briefs report surviving unrecorded sources and translations while respecting exclusions', t => {
  const host = fixture(t);
  assert.equal(host.invoke(['confirm', 'docs/guide.md']).code, 0);
  for (const artifacts of [['new.md'], ['new.zh.md'], ['new.md', 'new.zh.md']]) {
    for (const file of artifacts) writeFileSync(join(host.root, 'docs', file), '# New\n');
    const result = host.invoke(['brief']);
    assert.equal(result.code, 2, JSON.stringify(result));
    assert.match(JSON.stringify(result.result), /docs\/new.md.*incomplete pair/);
    for (const file of artifacts) rmSync(join(host.root, 'docs', file));
  }
  writeFileSync(join(host.root, 'docs/excluded.md'), '# Excluded\n');
  writeFileSync(join(host.root, 'docs/ignored.md'), '# Ignored\n');
  writeHostConfig(host.root, { i18n: { include: ['docs/*.md'], ignore: ['docs/ignored.md'], excluded: ['docs/excluded.md'] } });
  assert.equal(host.invoke(['brief']).code, 0);
});

test('confirmation refuses an external sidecar link without creating snapshots', t => {
  const host = fixture(t);
  const outside = fixture(t);
  const external = join(outside.root, 'untouched.yaml');
  writeFileSync(external, 'host-owned record\n');
  symlinkSync(external, join(host.root, 'docs/guide.i18n.yaml'));
  const result = host.invoke(['confirm', 'docs/guide.md']);
  assert.equal(result.code, 2, JSON.stringify(result));
  assert.equal(readFileSync(external, 'utf8'), 'host-owned record\n');
  assert.equal(host.git('for-each-ref', 'refs/dsh'), '');
});

test('commit -a hooks check the pending commit index instead of the old index', t => {
  const host = fixture(t);
  host.git('config', 'user.name', 'Test');
  host.git('config', 'user.email', 'test@example.invalid');
  assert.equal(host.invoke(['confirm', 'docs/guide.md']).code, 0);
  host.git('add', '.');
  host.git('commit', '-qm', 'confirmed pair');
  const before = host.git('rev-parse', 'HEAD');
  const hook = join(host.root, '.git/hooks/pre-commit');
  const args = [cli, '--project', host.root, '--json', 'i18n', 'check', '--cached', 'docs/guide.md'];
  writeFileSync(hook, '#!/usr/bin/env node\nconst {spawnSync} = require("node:child_process");\nconst r = spawnSync(' + JSON.stringify(process.execPath) + ', ' + JSON.stringify(args) + ', {stdio:"inherit"});\nif (r.error) throw r.error;\nprocess.exit(r.status);\n', { mode: 0o755 });
  writeFileSync(join(host.root, 'docs/guide.md'), english.replace('x()', 'y()'));
  const committed = spawnSync('git', ['-C', host.root, 'commit', '-am', 'drifted'], { encoding: 'utf8' });
  assert.ifError(committed.error);
  assert.equal(committed.status, 1, committed.stdout + committed.stderr);
  assert.match(committed.stdout + committed.stderr, /out-of-sync/);
  assert.equal(host.git('rev-parse', 'HEAD'), before);
});
