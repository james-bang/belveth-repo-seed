import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolve } from 'node:path';
import { instructionBlock, planAgentEntry, ENTRY_START, ENTRY_END } from '../../../src/foundation/adoption/agent-entry.ts';
import { hostGuidance as initializationGuidance } from '../../../src/builtins.ts';

const pkg = resolve(import.meta.dirname, '../../..');
const snippet = (checks: string[] = ['docs'], dir = 'wiki') => initializationGuidance('/tmp/host', pkg, { checks, content: { dir } }).rootInstructions.snippet;

test('a selection without root instructions preserves both absent and existing root files', () => {
  for (const before of [undefined, Buffer.from('# Custom policy')]) {
    const result = planAgentEntry(before, '');
    assert.equal(result.entry.action, 'skip');
    assert.equal(result.after, undefined);
  }
});

test('entry planning creates or appends without changing any original byte', () => {
  for (const original of [undefined, Buffer.alloc(0), Buffer.from('# Host\n\nKeep policy.'), Buffer.from('\uFEFF# 宿主\r\n\r\n保留政策。\nLast line')]) {
    const before = original && Buffer.from(original);
    const plan = planAgentEntry(original, snippet());
    assert.equal(plan.entry.action, original === undefined ? 'create' : 'append');
    assert.equal(plan.entry.written, false);
    assert.ok(plan.after);
    assert.deepEqual(plan.after.subarray(0, original?.length ?? 0), original ?? Buffer.alloc(0));
    assert.deepEqual(original, before);
    assert.match(plan.entry.diff!, /\+<!-- repo-seed:entry:start -->/);
    assert.equal(planAgentEntry(plan.after, snippet()).entry.action, 'preserve');
  }
});

test('new instructions follow the first existing newline while original mixed endings survive', () => {
  const original = Buffer.from('\uFEFFHost\r\n\nPolicy');
  const plan = planAgentEntry(original, snippet());
  const appended = plan.after!.subarray(original.length).toString();
  assert.ok(appended.includes('\r\n'));
  assert.ok(!/(?!\r)\n/.test(appended.replaceAll('\r\n', '')));
  assert.deepEqual(plan.after!.subarray(0, original.length), original);
  assert.equal(planAgentEntry(plan.after, snippet()).entry.action, 'preserve');
});

test('a complete legacy manual entry is preserved, including adjoining host policy', () => {
  for (const checks of [['docs'], ['wiki'], ['notes'], ['i18n'], ['docs', 'wiki', 'notes', 'i18n']]) {
    const body = snippet(checks, 'docs/knowledge (a)');
    const before = Buffer.from('# Host\r\n\r\nKeep policy.\r\n\r\n' + body.replaceAll('\n', '\r\n') + '\r\n\r\nMore host policy.\r\n');
    const result = planAgentEntry(before, body);
    assert.equal(result.entry.action, 'preserve', result.entry.reason);
    assert.equal(result.after, undefined);
    assert.match(result.entry.reason!, /manual/);
  }
});

test('markers and links in fenced, indented or quoted examples do not establish live integration', () => {
  for (const example of ['```markdown\n' + instructionBlock(snippet()) + '```\n', instructionBlock(snippet()).split('\n').map(line => '    ' + line).join('\n'), instructionBlock(snippet()).split('\n').map(line => '> ' + line).join('\n')]) {
    const result = planAgentEntry(Buffer.from('# Host\n\n' + example), snippet());
    assert.equal(result.entry.action, 'append', result.entry.reason);
    assert.equal(planAgentEntry(result.after, snippet()).entry.action, 'preserve');
  }
});

test('unclosed Markdown constructs cannot swallow the appended instructions', () => {
  for (const tail of ['```markdown\nunfinished', '<!-- unfinished', '<script>\nunclosed', '~~~\nunclosed']) {
    const result = planAgentEntry(Buffer.from('# Host\n\n' + tail), snippet());
    assert.equal(result.entry.action, 'review', tail);
    assert.equal(result.after, undefined);
  }
});

test('malformed, nested, inline and duplicate markers require review', () => {
  for (const body of [ENTRY_START, ENTRY_END, ENTRY_END + '\n' + ENTRY_START, ENTRY_START + '\n' + ENTRY_START + '\n' + ENTRY_END, instructionBlock(snippet()).repeat(2), 'Text ' + ENTRY_START, '<!-- repo-seed:entry:unknown -->', ENTRY_START + ' extra\n' + ENTRY_END]) {
    assert.equal(planAgentEntry(Buffer.from(body), snippet()).entry.action, 'review', body);
  }
});

test('different or hand-edited blocks never become replacements', () => {
  const original = Buffer.from('# Host\n\n' + instructionBlock(snippet()).replace('after documentation changes.', 'only after host approval.'));
  const result = planAgentEntry(original, snippet());
  assert.equal(result.entry.action, 'review');
  assert.equal(result.after, undefined);
  assert.match(result.entry.diff!, /-Run .*only after host approval/);
  assert.ok(!result.entry.diff!.includes('-# Host'));
});

test('partial and duplicate legacy entries require review', () => {
  const payload = snippet();
  for (const body of [payload.split('\n\n')[0]!, payload + '\n\n' + payload, instructionBlock(payload) + '\n' + payload, payload + ' Host caveat.', '[Rules][doc]\n\n[doc]: .agents/references/documentation-standard.md']) {
    assert.equal(planAgentEntry(Buffer.from(body), payload).entry.action, 'review', body);
  }
});

test('historical routes remain detectable across Wiki directory and disjoint capability changes', () => {
  const cases = [
    [snippet(['wiki'], 'old/wiki'), snippet(['wiki'], 'new/wiki')],
    [snippet(['docs']), snippet(['wiki'])],
    [snippet(['wiki'], 'old/wiki'), snippet(['docs'])],
    [snippet(['notes']), snippet(['i18n'])],
    ['[Contract](docs/old/.belveth/SCHEMA.md)', snippet(['docs'])],
  ];
  for (const [before, next] of cases) {
    const result = planAgentEntry(Buffer.from(before!), next!);
    assert.equal(result.entry.action, 'review', result.entry.reason);
    assert.equal(result.after, undefined);
    assert.match(result.entry.diff!, /AGENTS\.md:entry-excerpt/);
  }
});

test('paired roots cannot be changed, but matching entries can be retained', () => {
  for (const before of [undefined, Buffer.from('# Paired root\n')]) {
    const plan = planAgentEntry(before, snippet(), true);
    assert.equal(plan.entry.action, 'review');
    assert.match(plan.entry.reason!, /bilingual/);
  }
  assert.equal(planAgentEntry(Buffer.from(instructionBlock(snippet())), snippet(), true).entry.action, 'preserve');
  assert.equal(planAgentEntry(Buffer.from(snippet()), snippet(), true).entry.action, 'preserve');
});

test('opt-out avoids decoding and classification; invalid UTF-8 otherwise requires review', () => {
  const bytes = Buffer.from([0xff, 0xfe, 0xfd]);
  assert.equal(planAgentEntry(bytes, snippet(), true, true).entry.action, 'skip');
  assert.equal(planAgentEntry(bytes, snippet()).entry.action, 'review');
});

test('malformed local URLs produce a review plan, and reference links use their first definition', () => {
  const invalid = planAgentEntry(Buffer.from('[Host](file%name.md)'), snippet());
  assert.equal(invalid.entry.action, 'review');
  assert.match(invalid.entry.reason!, /percent encoding/);
  const known = '.agents/references/documentation-standard.md';
  assert.equal(planAgentEntry(Buffer.from(`[Rules][ref]\n\n[ref]: ${known}\n[ref]: host.md`), snippet()).entry.action, 'review');
  assert.equal(planAgentEntry(Buffer.from(`[Rules][ref]\n\n[ref]: host.md\n[ref]: ${known}`), snippet()).entry.action, 'append');
  assert.equal(planAgentEntry(Buffer.from(`> [ref]: ${known}\n\n[Rules][ref]`), snippet()).entry.action, 'review');
});

test('module-defined manual entries match lists and detect an edited route', () => {
  const guide = '- Follow [the guide](.agents/references/sample.md).';
  assert.equal(planAgentEntry(Buffer.from(guide), guide).entry.action, 'preserve');
  const edited = 'Review [custom rules](./.agents/references/sample.md#usage).';
  assert.equal(planAgentEntry(Buffer.from(edited), guide).entry.action, 'review');
});
