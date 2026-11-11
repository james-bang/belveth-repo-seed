import { writeHostConfig } from '../helpers/config.ts';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';
import { checkNoteFormat } from '../../src/modules/notes/verify-agent-note-format.ts';
import { checkPairing } from '../../src/foundation/i18n/verify-translation-pairing.ts';
import { gitBlobHash } from '../../src/foundation/workspace/git.ts';

function host(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'bv-diagnostics-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (path: string, body: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), body);
  };
  const pair = (stem: string, english: string, chinese: string) => {
    write(`${stem}.md`, english);
    write(`${stem}.zh.md`, chinese);
    const name = stem.slice(stem.lastIndexOf('/') + 1);
    write(`${stem}.i18n.yaml`, `${name}.md: ${gitBlobHash(Buffer.from(english))}\n${name}.zh.md: ${gitBlobHash(Buffer.from(chinese))}\n`);
  };
  writeHostConfig(root, { i18n: { include: ['docs/*.md'], ignore: [], excluded: [] } });
  return { root, write, pair };
}

const english = '# Guide\n\nEnglish | [中文](guide.zh.md)\n\nText.\n';
const chinese = '# 指南\n\n[English](guide.md) | 中文\n\n正文。\n';

test('Notes format diagnostics retain the actual file and physical lines outside code fences', t => {
  const { root, write } = host(t);
  const file = '.agents/notes/implemented/architecture/2026-11-09-example.md';
  write(file, '# Agent Note: Example\n\nStatus: proposed\n\n## Problem\n\n```text\nStatus: implemented\n## Proposal\n```\n\n## Decision\n\nText.\n\n## Proposal\n\nStatus: implemented\n\n## Alternatives considered\n\nNone.\n\n## Consequences\n\nText.\n');
  const checked = checkNoteFormat(root);
  assert.equal(checked.status, 'findings');
  assert.deepEqual(checked.diagnostics!.map(({ file, line, code }) => ({ file, line, code })), [
    { file, line: 3, code: 'invalid-status' },
    { file, line: 18, code: 'duplicate-status' },
    { file, line: 16, code: 'proposal-section' },
  ]);
});

test('pairing diagnostics identify the source and malformed record without parsing messages', t => {
  const { root, write, pair } = host(t);
  write('docs/guide.md', english);
  const missing = checkPairing(root);
  assert.equal(missing.status, 'findings');
  assert.deepEqual(missing.diagnostics!.map(({ file, line, code }) => ({ file, line, code })), [
    { file: 'docs/guide.md', line: 1, code: 'missing-translation' },
  ]);
  pair('docs/guide', english, chinese);
  write('docs/guide.i18n.yaml', 'malformed\n');
  const malformed = checkPairing(root, {"input": "worktree", "mode": "check", "scope": "pairs", "anchors": ["docs/guide.md"]});
  assert.equal(malformed.status, 'findings');
  assert.deepEqual(malformed.diagnostics!.map(({ file, line, code }) => ({ file, line, code })), [
    { file: 'docs/guide.i18n.yaml', line: 1, code: 'invalid-record' },
  ]);
});

test('pairing locale diagnostics retain the offending language file and link line', t => {
  const { root, write, pair } = host(t);
  pair('docs/guide', english + '\n[Peer](peer.md)\n', chinese + '\n[同级](peer.md)\n');
  write('docs/peer.md', '# Peer\n');
  write('docs/peer.zh.md', '# 同级\n');
  const checked = checkPairing(root, {"input": "worktree", "mode": "check", "scope": "pairs", "anchors": ["docs/guide.md"]});
  assert.equal(checked.status, 'findings');
  const wrongLocale = checked.diagnostics!.find(item => item.message.includes('uses the wrong locale'));
  assert.ok(wrongLocale);
  assert.deepEqual([wrongLocale.file, wrongLocale.line, wrongLocale.code], ['docs/guide.zh.md', 7, 'wrong-locale']);
});

test('pairing drift diagnostics retain read-only list and staged-input semantics', t => {
  const { root, write, pair } = host(t);
  pair('docs/guide', english, chinese);
  execFileSync('git', ['init', '--quiet', root]);
  execFileSync('git', ['-C', root, 'add', '.']);
  const before = readFileSync(join(root, 'docs/guide.i18n.yaml'));
  const index = readFileSync(join(root, '.git/index'));
  write('docs/guide.zh.md', chinese + '\n更新。\n');
  const drift = checkPairing(root, {"input": "worktree", "mode": "check", "scope": "pairs", "anchors": ["docs/guide.md"]});
  assert.equal(drift.status, 'findings');
  assert.deepEqual(drift.diagnostics!.map(({ file, line, code }) => ({ file, line, code })), [
    { file: 'docs/guide.zh.md', line: 1, code: 'out-of-sync' },
  ]);
  assert.match(drift.diagnostics![0]!.message, /repo-seed i18n confirm docs\/guide\.md/);
  assert.ok(!drift.diagnostics![0]!.message.includes('--write'));
  const listed = checkPairing(root, {"input": "worktree", "mode": "list", "scope": "corpus", "anchors": []});
  assert.equal(listed.status, 'passed');
  assert.deepEqual(listed.diagnostics, []);
  assert.ok(listed.output!.some(line => line.startsWith('out-of-sync')));
  const staged = checkPairing(root, {"input": "index", "mode": "check", "scope": "pairs", "anchors": ["docs/guide.md"]});
  assert.equal(staged.status, 'passed');
  assert.deepEqual(staged.diagnostics, []);
  assert.deepEqual(readFileSync(join(root, 'docs/guide.i18n.yaml')), before);
  assert.deepEqual(readFileSync(join(root, '.git/index')), index);
});


test('aggregate and direct CLI pairing checks preserve locations in JSON and text', t => {
  const { root, write, pair } = host(t);
  writeHostConfig(root, { checks: ['i18n'] });
  pair('docs/guide', english, chinese);
  const record = readFileSync(join(root, 'docs/guide.i18n.yaml'));
  write('docs/guide.zh.md', chinese + '\n更新。\n');
  const cli = resolve(import.meta.dirname, '../../dist/cli.js');
  for (const command of [['lint'], ['i18n', 'check', 'docs/guide.md']]) {
    const json = spawnSync(process.execPath, [cli, '--project', root, '--json', ...command], { encoding: 'utf8' });
    assert.ifError(json.error);
    assert.equal(json.status, 1, json.stdout + json.stderr);
    const result = JSON.parse(json.stdout);
    assert.equal(result.status, 'findings');
    assert.deepEqual(result.diagnostics.map(({ file, line, code }: { file: string; line: number; code: string }) => ({ file, line, code })), [{ file: 'docs/guide.zh.md', line: 1, code: 'out-of-sync' }]);
  }
  const text = spawnSync(process.execPath, [cli, '--project', root, 'i18n', 'check', 'docs/guide.md'], { encoding: 'utf8' });
  assert.ifError(text.error);
  assert.equal(text.status, 1);
  assert.match(text.stderr, /docs\/guide\.zh\.md:1:1 translation-pairing\/out-of-sync:/);
  assert.deepEqual(readFileSync(join(root, 'docs/guide.i18n.yaml')), record);
});

test('literal CLI pair arguments cannot turn read-only operations into writes', t => {
  const { root, write, pair } = host(t);
  const code = '\n```ts\nconst value = 1;\n```\n';
  pair('docs/guide', english + code, chinese + code);
  write('.agents/references/i18n/terminology.md', '# Terminology\n');
  execFileSync('git', ['init', '--quiet', root]);
  const cli = resolve(import.meta.dirname, '../../dist/cli.js');
  const invoke = (...args: string[]) => spawnSync(process.execPath, [cli, '--project', root, '--json', 'i18n', ...args], { encoding: 'utf8' });
  const confirmed = invoke('confirm', 'docs/guide.md');
  assert.equal(confirmed.status, 0, confirmed.stdout + confirmed.stderr);
  execFileSync('git', ['-C', root, 'add', '.']);
  write('docs/guide.zh.md', chinese.replace('正文。', '修改后的正文。') + code);
  const record = readFileSync(join(root, 'docs/guide.i18n.yaml'));
  const index = readFileSync(join(root, '.git/index'));
  const refs = execFileSync('git', ['-C', root, 'for-each-ref', '--format=%(refname) %(objectname)']);
  const checked = invoke('check', '--', '--write', 'docs/guide.md');
  assert.equal(checked.status, 2, checked.stdout + checked.stderr);
  assert.match(checked.stdout, /not an in-scope pair/);
  assert.deepEqual(readFileSync(join(root, 'docs/guide.i18n.yaml')), record);
  assert.deepEqual(readFileSync(join(root, '.git/index')), index);
  assert.deepEqual(execFileSync('git', ['-C', root, 'for-each-ref', '--format=%(refname) %(objectname)']), refs);
  write('docs/guide.zh.md', chinese + code);
  write('docs/guide.md', english + code.replace('value = 1', 'value = 2'));
  const counterpart = readFileSync(join(root, 'docs/guide.zh.md'));
  const briefed = invoke('brief', '--', '--apply', 'docs/guide.md');
  assert.equal(briefed.status, 2, briefed.stdout + briefed.stderr);
  assert.match(briefed.stdout, /not an in-scope documentation pair/);
  assert.deepEqual(readFileSync(join(root, 'docs/guide.zh.md')), counterpart);
  assert.deepEqual(readFileSync(join(root, 'docs/guide.i18n.yaml')), record);
  assert.deepEqual(readFileSync(join(root, '.git/index')), index);
  assert.deepEqual(execFileSync('git', ['-C', root, 'for-each-ref', '--format=%(refname) %(objectname)']), refs);
});
