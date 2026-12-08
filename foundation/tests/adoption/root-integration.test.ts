import assert from 'node:assert/strict';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { mock, test, type TestContext } from 'node:test';
import { configurationBytes, ENTRY_LOCK, integrateRootResources, readRootEntry } from '../../src/adoption/root-integration.ts';
import { permissionSkip } from '../../../tests/cli/permissions.ts';

function fixture(t: TestContext, original?: Buffer) {
  const root = fs.mkdtempSync(join(tmpdir(), 'entry publisher '));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  if (original) fs.writeFileSync(join(root, 'AGENTS.md'), original, { mode: 0o640 });
  const run = (dryRun = false, skip = false) => integrateRootResources(root, () => ({
    files: new Map([['.agents/repo-seed-config.yml', 'checks: [docs]\n'], ['resource.md', 'Complete resource bytes.\n']]),
    root: readRootEntry(root, { snippet: 'Follow host methods.', introduction: 'Apply host policy.' }, false, skip), configurationBefore: configurationBytes(root),
  }), dryRun);
  return { root, run, artifacts: () => fs.readdirSync(root).filter(path => path.startsWith('.repo-seed-agent-entry')) };
}
function patch<K extends keyof typeof fs>(member: K, replacement: typeof fs[K]) {
  mock.method(fs, member, replacement as any); syncBuiltinESMExports();
  return () => { mock.restoreAll(); syncBuiltinESMExports(); };
}

test('publication preserves original bytes and mode; previews and repeated results leave no artifacts', t => {
  for (const original of [undefined, Buffer.from('\uFEFF# 宿主\r\n\r\n保留政策。')]) {
    const { root, run, artifacts } = fixture(t, original);
    const initial = fs.readdirSync(root);
    assert.equal(run(true).status, 'passed'); assert.deepEqual(fs.readdirSync(root), initial);
    const result = run(); assert.equal(result.status, 'passed', JSON.stringify(result));
    assert.equal(result.agentEntry!.written, true);
    const bytes = fs.readFileSync(join(root, 'AGENTS.md'));
    if (original) { assert.deepEqual(bytes.subarray(0, original.length), original); assert.equal(fs.statSync(join(root, 'AGENTS.md')).mode & 0o777, 0o640); }
    assert.equal(run().agentEntry!.action, 'preserve');
    assert.deepEqual(fs.readFileSync(join(root, 'AGENTS.md')), bytes); assert.deepEqual(artifacts(), []);
  }
});

test('an existing lock prevents writes and is never deleted by another operation', t => {
  const { root, run } = fixture(t);
  fs.writeFileSync(join(root, ENTRY_LOCK), 'Other operation');
  const result = run(); assert.equal(result.status, 'failed');
  assert.equal(result.agentEntry!.written, false); assert.equal(fs.existsSync(join(root, '.agents')), false);
  assert.equal(fs.readFileSync(join(root, ENTRY_LOCK), 'utf8'), 'Other operation');
});

test('resource partial-byte errors leave the root untouched and require inspected repair before retry', t => {
  for (const failed of ['resource.md', '.agents/repo-seed-config.yml']) {
    const original = Buffer.from('# Host\n\nPolicy.\n');
    const { root, run, artifacts } = fixture(t, original);
    const write = fs.writeFileSync;
    const restore = patch('writeFileSync', ((file: any, data: any, ...rest: any[]) => {
      if (file === join(root, failed)) { write(file, Buffer.from(data).subarray(0, 4)); throw Object.assign(new Error('Injected partial write'), { code: 'EFBIG' }); }
      return (write as any)(file, data, ...rest);
    }) as typeof fs.writeFileSync);
    let result;
    try { result = run(); } finally { restore(); }
    assert.equal(result.status, 'failed'); assert.equal(result.agentEntry!.written, false);
    assert.ok(result.entries!.some(entry => entry.path === failed && entry.action === 'create'));
    assert.equal(fs.readFileSync(join(root, failed)).length, 4);
    assert.match(result.output!.join('\n'), /incomplete bytes/);
    assert.deepEqual(fs.readFileSync(join(root, 'AGENTS.md')), original); assert.deepEqual(artifacts(), []);
    fs.unlinkSync(join(root, failed));
    assert.equal(run().status, 'passed');
  }
});

test('temporary-file partial write cannot truncate root and cleans only owned files', t => {
  const original = Buffer.from('# Host\n\nKeep policy.\n');
  const { root, run, artifacts } = fixture(t, original);
  fs.writeFileSync(join(root, '.repo-seed-agent-entry.unrelated.tmp'), 'Other operation');
  const write = fs.writeFileSync;
  const restore = patch('writeFileSync', ((file: any, data: any, ...rest: any[]) => {
    if (typeof file === 'number') { write(file, Buffer.from(data).subarray(0, 5)); throw new Error('Injected temporary write failure'); }
    return (write as any)(file, data, ...rest);
  }) as typeof fs.writeFileSync);
  let result;
  try { result = run(); } finally { restore(); }
  assert.equal(result.status, 'failed'); assert.equal(result.agentEntry!.written, false);
  assert.deepEqual(fs.readFileSync(join(root, 'AGENTS.md')), original);
  assert.deepEqual(artifacts(), ['.repo-seed-agent-entry.unrelated.tmp']);
  assert.equal(run().status, 'passed');
});

test('publication failure leaves old root complete and resources available for retry', t => {
  const original = Buffer.from('# Host\n\nPolicy.\n');
  const { root, run, artifacts } = fixture(t, original);
  const restore = patch('renameSync', (() => { throw new Error('Injected publication failure'); }) as typeof fs.renameSync);
  let result;
  try { result = run(); } finally { restore(); }
  assert.equal(result.status, 'failed'); assert.equal(result.agentEntry!.written, false);
  assert.ok(result.entries!.every(entry => entry.action === 'created'));
  assert.deepEqual(fs.readFileSync(join(root, 'AGENTS.md')), original); assert.deepEqual(artifacts(), []);
  const retried = run(); assert.equal(retried.status, 'passed'); assert.ok(retried.entries!.every(entry => entry.action === 'preserve'));
});

test('exclusive creation never replaces a root that appears at publication', t => {
  const { root, run, artifacts } = fixture(t);
  const link = fs.linkSync;
  const restore = patch('linkSync', ((from: any, to: any) => { fs.writeFileSync(to, 'New host content'); return link(from, to); }) as typeof fs.linkSync);
  let result;
  try { result = run(); } finally { restore(); }
  assert.equal(result.status, 'failed'); assert.equal(result.agentEntry!.written, false);
  assert.equal(fs.readFileSync(join(root, 'AGENTS.md'), 'utf8'), 'New host content'); assert.deepEqual(artifacts(), []);
});

test('cleanup failure after publication reports written true and leaves a recoverable lock', t => {
  const { root, run } = fixture(t);
  const unlink = fs.unlinkSync;
  const restore = patch('unlinkSync', ((path: any) => { if (path === join(root, ENTRY_LOCK)) throw new Error('Injected cleanup failure'); return unlink(path); }) as typeof fs.unlinkSync);
  let result;
  try { result = run(); } finally { restore(); }
  assert.equal(result.status, 'failed'); assert.equal(result.agentEntry!.written, true);
  const bytes = fs.readFileSync(join(root, 'AGENTS.md'));
  assert.equal(run().status, 'failed', 'an abandoned lock still requires inspection');
  fs.unlinkSync(join(root, ENTRY_LOCK));
  assert.equal(run().agentEntry!.action, 'preserve'); assert.deepEqual(fs.readFileSync(join(root, 'AGENTS.md')), bytes);
});

test('observed root changes before resource writes stop without overwriting the editor', t => {
  const { root, run } = fixture(t, Buffer.from('# Host\n'));
  const open = fs.openSync;
  const restore = patch('openSync', ((path: any, ...args: any[]) => {
    if (path === join(root, ENTRY_LOCK)) fs.writeFileSync(join(root, 'AGENTS.md'), 'Edited concurrently');
    return (open as any)(path, ...args);
  }) as typeof fs.openSync);
  let result;
  try { result = run(); } finally { restore(); }
  assert.equal(result.status, 'failed'); assert.equal(fs.existsSync(join(root, 'resource.md')), false);
  assert.equal(fs.readFileSync(join(root, 'AGENTS.md'), 'utf8'), 'Edited concurrently');
});

test('opt-out avoids inspecting a symlink root; read-only matching roots require no rewrite', { skip: permissionSkip }, t => {
  const { root, run } = fixture(t);
  fs.symlinkSync('/nonexistent', join(root, 'AGENTS.md'));
  assert.equal(run(false, true).status, 'passed');
  assert.ok(fs.lstatSync(join(root, 'AGENTS.md')).isSymbolicLink());
  fs.unlinkSync(join(root, 'AGENTS.md'));
  assert.equal(run().status, 'passed');
  fs.chmodSync(join(root, 'AGENTS.md'), 0o444);
  assert.equal(run().status, 'passed');
});
