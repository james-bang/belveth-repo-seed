import assert from 'node:assert/strict';
import { test } from 'node:test';
import { builtins } from '../../src/builtins.ts';
import { staticProjection } from '../../src/delivery.ts';

test('projection shares one source and rejects competing targets before delivery', () => {
  const id = 'projection-fixture';
  const data = Buffer.from('contract');
  const config = { checks: [id, 'second-fixture'] };
  let secondTarget = './contract.md', secondSource = '/package/shared.md';
  const resource = (target: string, source: string) => ({
    files: new Map([[target, data]]), comparable: new Map([[target, source]]),
  });
  const count = builtins.length;
  try {
    builtins.push({ id, assets: () => resource('contract.md', '/package/shared.md') },
      { id: 'second-fixture', assets: () => resource(secondTarget, secondSource) });
    assert.deepEqual([...staticProjection('/host', '/package', config).files.keys()], ['contract.md']);
    secondSource = '/package/other.md';
    for (secondTarget of ['./contract.md', 'contract.md/child', 'AGENTS.md', 'AGENTS.md/file', '/host/AGENTS.md/file', 'contract.md/']) {
      assert.throws(() => staticProjection('/host', '/package', config), /Multiple resources target/);
    }
  } finally {
    builtins.splice(count);
  }
});
