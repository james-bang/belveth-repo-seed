import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { wikiModule } from '../module.ts';

test('Wiki scopes starter pages to the configured directory and routes maintenance to shared references', () => {
  const root = '/host', pkg = resolve(import.meta.dirname, '../../..');
  const config = { checks: ['wiki'], pack: 'codebase-wiki', content: { dir: 'knowledge/system' } };
  const projection = wikiModule.assets!(pkg, config);
  assert.deepEqual(projection.documentPatterns, ['knowledge/system/**/*.md']);
  assert.deepEqual([...projection.files.keys()].sort(), ['.agents/references/okf.md', 'knowledge/system/OVERVIEW.md', 'knowledge/system/log.md']);
  assert.deepEqual([...projection.comparable.keys()], ['.agents/references/okf.md']);
  const entry = wikiModule.entry!(root, pkg, config, 'repo-seed');
  assert.ok(entry.snippet.includes('knowledge/system/OVERVIEW.md'));
  assert.ok(entry.snippet.includes('.agents/references/wiki/SCHEMA.md'));
  assert.ok(entry.steps.some(step => step.includes('.agents/references/wiki/SCHEMA.md')));
});
