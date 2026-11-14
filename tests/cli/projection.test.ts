import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { builtins } from '../../cli/builtins.ts';
import { staticProjection } from '../../cli/delivery.ts';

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

test('registered modules can opt into the same material tree independently', t => {
  const pkg = mkdtempSync(join(tmpdir(), 'seed-shared-tree-'));
  t.after(() => rmSync(pkg, { recursive: true, force: true }));
  const source = 'common/rules';
  mkdirSync(join(pkg, source), { recursive: true });
  writeFileSync(join(pkg, source, 'guide.md'), '[Policy](policy.md)\n');
  writeFileSync(join(pkg, source, 'policy.md'), '# Policy\n');
  const tree = { source, destination: '.agents/references/common' };
  const count = builtins.length;
  try {
    builtins.push({ id: 'alpha', materials: [tree] }, { id: 'beta', materials: [tree] });
    for (const checks of [['alpha'], ['alpha', 'beta']]) {
      const projection = staticProjection('/host', pkg, { checks });
      assert.deepEqual([...projection.files.keys()], ['.agents/references/common/guide.md', '.agents/references/common/policy.md']);
      assert.equal(projection.files.get('.agents/references/common/guide.md')!.toString(), '[Policy](policy.md)\n');
    }
  } finally {
    builtins.splice(count);
  }
});
