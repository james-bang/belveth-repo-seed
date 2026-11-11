import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { adaptTranslationPairingRecord } from '../../../src/foundation/i18n/translation-pairing-record.ts';

test('material adaptation retains custom comments, field order and blank lines', () => {
  const stem = join('docs', 'b');
  const files = new Map([[stem + '.md', Buffer.from('')], [stem + '.zh.md', Buffer.from('x\n')]]);
  const input = '# Reviewed material with a local preface\n#   old command\n\nb.zh.md: ' + '1'.repeat(40) + '\n# Keep this note.\nb.md: ' + '0'.repeat(40) + '\n';
  const expected = '# Reviewed material with a local preface\n#   repo-seed i18n confirm ' + stem + '.md\n\nb.zh.md: 587be6b4c3f93f93c489c0111bba5596147a26cb\n# Keep this note.\nb.md: e69de29bb2d1d6434b8b29ae775ad8c2e48c5391\n';
  assert.equal(adaptTranslationPairingRecord(stem + '.i18n.yaml', input, files), expected);
});
