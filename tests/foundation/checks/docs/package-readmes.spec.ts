import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { checkPackageReadmes } from '../../../../src/foundation/checks/docs/package-readmes.ts';

let root: string;
beforeEach(() => { root = mkdtempSync(join(tmpdir(), 'package-readme-')); });
afterEach(() => { rmSync(root, { recursive: true, force: true }); });

const page = '---\nkind: package-library\ndescription: Parser\n---\n# Parser\n\n## Summary\n\nParser.\n\n## Table of Contents\n\n### Dev Note\n';
function findings(source: string) {
  writeFileSync(join(root, 'README.md'), source);
  return checkPackageReadmes(root, { 'README.md': 'package-library' }, ['README.md']).diagnostics!.map(d => d.message);
}

it('checks the enrolled kind, metadata and actual top-level headings', () => {
  expect(findings(page)).toEqual([]);
  expect(findings(page.replace('package-library', 'package-bundle'))).toContain('kind must be package-library');
  expect(findings(page.replace('description: Parser', 'tags: []'))).toHaveLength(2);
  expect(findings(page.replace('## Summary', '```md\n## Summary\n```'))).toContain('Missing Summary heading');
  expect(findings(page.replace('Parser.','```md\n## Foo\n```\n\n' + 'word '.repeat(101)))).toContainEqual(expect.stringMatching(/Summary has .* limit is 100/));
  expect(findings(page.replace('### Dev Note', '> ### Dev Note'))).toContain('Missing Dev Note heading');
});

it('checks Chinese headings on a selected sibling and reports enrollment drift on full lint', () => {
  const declared = { 'README.md': 'package-library' };
  writeFileSync(join(root, 'README.zh.md'), page.replace('## Summary', '## 概述').replace('## Table of Contents', '## 目录').replace('### Dev Note', '### 开发备注'));
  expect(checkPackageReadmes(root, declared, ['README.zh.md'], join(root, 'README.zh.md')).status).toBe('passed');
  expect(() => checkPackageReadmes(root, declared, ['README.zh.md'])).toThrow('outside docs scope');
});

it('allows group maps to use their own navigation and localized headings', () => {
  const declared = { 'README.md': 'package-group' };
  const group = page.replace('package-library', 'package-group').split('## Table of Contents')[0]!;
  writeFileSync(join(root, 'README.md'), group);
  writeFileSync(join(root, 'README.zh.md'), group.replace('## Summary', '## 概要'));
  expect(checkPackageReadmes(root, declared, ['README.md', 'README.zh.md']).diagnostics).toEqual([]);
  writeFileSync(join(root, 'README.md'), group.replace('## Summary', '## About'));
  expect(checkPackageReadmes(root, declared, ['README.md']).status).toBe('findings');
});

it('rejects a repeated Summary even when the first is short', () => {
  const repeated = page.replace('## Table of Contents', '## Summary\n\n' + 'word '.repeat(101) + '\n\n## Table of Contents');
  expect(findings(repeated)).toContain('Duplicate Summary heading');
  writeFileSync(join(root, 'README.zh.md'), repeated.replaceAll('## Summary', '## 概述').replace('## Table of Contents', '## 目录').replace('### Dev Note', '### 开发备注'));
  const chinese = checkPackageReadmes(root, { 'README.md': 'package-library' }, ['README.zh.md'], join(root, 'README.zh.md'));
  expect(chinese.diagnostics!.map(d => d.message)).toContain('Duplicate 概述 heading');
  expect(findings(page.replace('Parser.', 'Parser.\n\n```md\n## Summary\n```'))).toEqual([]);
});
