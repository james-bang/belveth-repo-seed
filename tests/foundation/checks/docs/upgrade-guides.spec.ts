import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { checkUpgradeGuides } from '../../../../src/foundation/checks/docs/upgrade-guides.ts';

let root: string;
beforeEach(() => { root = mkdtempSync(join(tmpdir(), 'guide-')); });
afterEach(() => { rmSync(root, { recursive: true, force: true }); });
const guide = '---\nkind: upgrade-guide\ndescription: Migration\n---\n# Upgrade\n\n## Change\n\n## Migration\n';

it('checks the two real sections in order and only the declared metadata', () => {
  const file = 'new-api.md';
  for (const [text, expected] of [
    [guide, 'passed'], [guide.replace('# Upgrade', '# #'), 'findings'],
    [guide.replace('# Upgrade', '# <!-- TODO -->'), 'findings'], [guide.replace('## Change', '```md\n## Change\n```'), 'findings'],
    [guide.replace('## Migration', '## Change'), 'findings'], [guide.replace('description:', 'extra: 0\ndescription:'), 'findings'],
    [guide.replace('upgrade-guide', 'package-group'), 'findings'], [guide.replace('description: Migration','description: ""'), 'findings'],
  ]) {
    writeFileSync(join(root, file), text!);
    expect(checkUpgradeGuides(root, [file], [file]).status).toBe(expected);
  }
});

it('validates a selected Chinese sibling without imposing an English word budget or enrolling unrelated pages', () => {
  const zh = 'new-api.zh.md';
  writeFileSync(join(root, zh), guide.replace('## Change', '## 变更').replace('## Migration', '## 迁移') + '词 '.repeat(510));
  expect(checkUpgradeGuides(root, ['new-api.md'], [zh], join(root, zh)).diagnostics).toEqual([]);
  expect(checkUpgradeGuides(root, ['new-api.md'], ['unrelated.md'], join(root, 'unrelated.md')).files).toEqual([]);
  expect(() => checkUpgradeGuides(root, ['new-api.md'], [zh], root)).toThrow('outside docs scope');
  expect(() => checkUpgradeGuides(root, ['new-api.md'], [zh])).toThrow('outside docs scope');
  expect(() => checkUpgradeGuides(root, [zh], [zh], join(root, zh))).toThrow('invalid docs.upgradeGuides');
});
