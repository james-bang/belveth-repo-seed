import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolve } from 'node:path';
import { instructionBlock, planAgentEntry, ENTRY_START, ENTRY_END } from '../../src/adoption/agent-entry.ts';
import { hostGuidance } from '../../../cli/builtins.ts';

const pkg = resolve(import.meta.dirname, '../../..');
const instructions = (checks: string[] = ['docs'], dir = 'wiki') => hostGuidance('/tmp/host', pkg, { checks, content: { dir } }).rootEntry;

test('a selection without root instructions preserves both absent and existing root files', () => {
  for (const before of [undefined, Buffer.from('# Custom policy')]) {
    const result = planAgentEntry(before, instructions([]));
    assert.equal(result.entry.action, 'skip');
    assert.equal(result.after, undefined);
  }
});

test('entry planning creates or appends without changing any original byte', () => {
  for (const original of [undefined, Buffer.alloc(0), Buffer.from('# Host\n\nKeep policy.'), Buffer.from('\uFEFF# 宿主\r\n\r\n保留政策。\nLast line')]) {
    const before = original && Buffer.from(original);
    const plan = planAgentEntry(original, instructions());
    assert.equal(plan.entry.action, original === undefined ? 'create' : 'append');
    assert.equal(plan.entry.written, false);
    assert.ok(plan.after);
    assert.deepEqual(plan.after.subarray(0, original?.length ?? 0), original ?? Buffer.alloc(0));
    assert.deepEqual(original, before);
    assert.match(plan.entry.diff!, /\+<!-- repo-seed:entry:start -->/);
    assert.equal(planAgentEntry(plan.after, instructions()).entry.action, 'preserve');
  }
});

test('new instructions follow the first existing newline while original mixed endings survive', () => {
  const original = Buffer.from('\uFEFFHost\r\n\nPolicy');
  const plan = planAgentEntry(original, instructions());
  const appended = plan.after!.subarray(original.length).toString();
  assert.ok(appended.includes('\r\n'));
  assert.ok(!/(?!\r)\n/.test(appended.replaceAll('\r\n', '')));
  assert.deepEqual(plan.after!.subarray(0, original.length), original);
  assert.equal(planAgentEntry(plan.after, instructions()).entry.action, 'preserve');
});

test('a complete manual entry is preserved, including adjoining host policy', () => {
  for (const checks of [['docs'], ['wiki'], ['notes'], ['i18n'], ['docs', 'wiki', 'notes', 'i18n']]) {
    const entry = instructions(checks, 'docs/knowledge (a)');
    const body = entry.snippet;
    const before = Buffer.from('# Host\r\n\r\nKeep policy.\r\n\r\n' + body.replaceAll('\n', '\r\n') + '\r\n\r\nMore host policy.\r\n');
    const result = planAgentEntry(before, entry);
    assert.equal(result.entry.action, 'preserve', result.entry.reason);
    assert.equal(result.after, undefined);
    assert.match(result.entry.reason!, /manual/);
  }
});

test('markers and links in fenced, indented or quoted examples do not establish live integration', () => {
  for (const example of ['```markdown\n' + instructionBlock(instructions()) + '```\n', instructionBlock(instructions()).split('\n').map(line => '    ' + line).join('\n'), instructionBlock(instructions()).split('\n').map(line => '> ' + line).join('\n')]) {
    const result = planAgentEntry(Buffer.from('# Host\n\n' + example), instructions());
    assert.equal(result.entry.action, 'append', result.entry.reason);
    assert.equal(planAgentEntry(result.after, instructions()).entry.action, 'preserve');
  }
});

test('unclosed Markdown constructs cannot swallow the appended instructions', () => {
  for (const tail of ['```markdown\nunfinished', '<!-- unfinished', '<script>\nunclosed', '~~~\nunclosed']) {
    const result = planAgentEntry(Buffer.from('# Host\n\n' + tail), instructions());
    assert.equal(result.entry.action, 'review', tail);
    assert.equal(result.after, undefined);
  }
});

test('malformed, nested, inline and duplicate markers require review', () => {
  for (const body of [ENTRY_START, ENTRY_END, ENTRY_END + '\n' + ENTRY_START, ENTRY_START + '\n' + ENTRY_START + '\n' + ENTRY_END, instructionBlock(instructions()).repeat(2), 'Text ' + ENTRY_START, '<!-- repo-seed:entry:unknown -->', ENTRY_START + ' extra\n' + ENTRY_END]) {
    assert.equal(planAgentEntry(Buffer.from(body), instructions()).entry.action, 'review', body);
  }
});

test('different or hand-edited blocks never become replacements', () => {
  const original = Buffer.from('# Host\n\n' + instructionBlock(instructions()).replace('after documentation changes.', 'only after host approval.'));
  const result = planAgentEntry(original, instructions());
  assert.equal(result.entry.action, 'review');
  assert.equal(result.after, undefined);
  assert.match(result.entry.diff!, /^-.*Run .*only after host approval/m);
  assert.ok(!result.entry.diff!.includes('-# Host'));
});

test('partial and duplicate manual entries require review', () => {
  const entry = instructions();
  const payload = entry.snippet;
  const partial = '### Enabled modules\n\n<!-- repo-seed:module:docs:start -->\n\n#### `docs`\n\n- Follow [documentation rules](.agents/references/documentation-standard.md).';
  for (const body of [partial, payload + '\n\n' + payload, instructionBlock(entry) + '\n' + payload, payload + ' Host caveat.', '[Rules][doc]\n\n[doc]: .agents/references/documentation-standard.md']) {
    assert.equal(planAgentEntry(Buffer.from(body), entry).entry.action, 'review', body);
  }
});

test('manual routes require review after Wiki directory or capability changes', () => {
  const cases: [string, ReturnType<typeof instructions>][] = [
    [instructions(['wiki'], 'old/wiki').snippet, instructions(['wiki'], 'new/wiki')],
    [instructions(['docs']).snippet, instructions(['wiki'])],
    [instructions(['wiki'], 'old/wiki').snippet, instructions(['docs'])],
    [instructions(['notes']).snippet, instructions(['i18n'])],
    ['[Contract](.agents/references/wiki/SCHEMA.md)', instructions(['docs'])],
  ];
  for (const [before, next] of cases) {
    const result = planAgentEntry(Buffer.from(before), next);
    assert.equal(result.entry.action, 'review', result.entry.reason);
    assert.equal(result.after, undefined);
    assert.match(result.entry.diff!, /AGENTS\.md:entry-excerpt/);
  }
});

test('paired roots cannot be changed, but matching entries can be retained', () => {
  for (const before of [undefined, Buffer.from('# Paired root\n')]) {
    const plan = planAgentEntry(before, instructions(), true);
    assert.equal(plan.entry.action, 'review');
    assert.match(plan.entry.reason!, /bilingual/);
  }
  assert.equal(planAgentEntry(Buffer.from(instructionBlock(instructions())), instructions(), true).entry.action, 'preserve');
  assert.equal(planAgentEntry(Buffer.from(instructions().snippet), instructions(), true).entry.action, 'preserve');
});

test('opt-out avoids decoding and classification; invalid UTF-8 otherwise requires review', () => {
  const bytes = Buffer.from([0xff, 0xfe, 0xfd]);
  assert.equal(planAgentEntry(bytes, instructions(), true, true).entry.action, 'skip');
  assert.equal(planAgentEntry(bytes, instructions()).entry.action, 'review');
});

test('malformed local URLs produce a review plan, and reference links use their first definition', () => {
  const invalid = planAgentEntry(Buffer.from('[Host](file%name.md)'), instructions());
  assert.equal(invalid.entry.action, 'review');
  assert.match(invalid.entry.reason!, /percent encoding/);
  const known = '.agents/references/documentation-standard.md';
  assert.equal(planAgentEntry(Buffer.from(`[Rules][ref]\n\n[ref]: ${known}\n[ref]: host.md`), instructions()).entry.action, 'review');
  assert.equal(planAgentEntry(Buffer.from(`[Rules][ref]\n\n[ref]: host.md\n[ref]: ${known}`), instructions()).entry.action, 'append');
  assert.equal(planAgentEntry(Buffer.from(`> [ref]: ${known}\n\n[Rules][ref]`), instructions()).entry.action, 'review');
});

test('module-defined manual entries match lists and detect an edited route', () => {
  const guide = { snippet: '- Follow [the guide](.agents/references/sample.md).', introduction: 'Follow host policy.' };
  assert.equal(planAgentEntry(Buffer.from(guide.snippet), guide).entry.action, 'preserve');
  const edited = 'Review [custom rules](./.agents/references/sample.md#usage).';
  assert.equal(planAgentEntry(Buffer.from(edited), guide).entry.action, 'review');
});
