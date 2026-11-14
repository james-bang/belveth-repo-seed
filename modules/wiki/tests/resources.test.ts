import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { wikiModule } from '../module.ts';

test('Wiki uses the configured directory for its contract, handoff and content scope', () => {
  const root = '/host', pkg = resolve(import.meta.dirname, '../../..');
  const config = { checks: ['wiki'], pack: 'codebase-wiki', content: { dir: 'knowledge/system' } };
  const projection = wikiModule.assets!(pkg, config);
  assert.deepEqual(projection.documentPatterns, ['knowledge/system/**/*.md']);
  const contract = 'knowledge/system/.belveth/SCHEMA.md';
  assert.ok(projection.files.has(contract) && projection.comparable.has(contract));
  assert.ok(projection.files.has('knowledge/system/OVERVIEW.md'));
  assert.ok(!projection.comparable.has('knowledge/system/OVERVIEW.md'));
  assert.ok(wikiModule.entry!(root, pkg, config, 'repo-seed').snippet.includes(contract));
});
