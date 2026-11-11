import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Root } from 'mdast';
import { parseMarkdown } from '../../../src/foundation/formats/markdown.ts';
import { defineOkfRule, runOkfRules } from '../../../src/foundation/okf/run.ts';

test('general GFM and OKF retain distinct frontmatter semantics and physical positions', () => {
  const text = '---\ntitle: Example\nlink: "[ref](missing.md)"\n---\n\n# Body\n';
  const general = parseMarkdown(text) as Root;
  let okf: Root | undefined;
  runOkfRules(text, [defineOkfRule('capture-tree', tree => { okf = tree; })]);
  assert.ok(okf);
  assert.deepEqual(general.children.map(node => node.type), ['thematicBreak', 'heading', 'heading']);
  assert.deepEqual(okf.children.map(node => node.type), ['yaml', 'heading']);
  assert.equal(general.children.at(-1)!.position!.start.line, 6);
  assert.equal(okf.children.at(-1)!.position!.start.line, 6);
});
