import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { probeHost } from '../../../core/adoption/src/index.ts';
import { checkSnapshotGuard } from '../src/index.ts';

describe('@belveth/seed-verification-snapshots', () => {
  it('flags missing snapshots guide and stray .actual artifacts, and passes when clean', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-snap-'));
    try {
      mkdirSync(join(dir, 'snapshots/case1/workspace.expected'), { recursive: true });
      writeFileSync(join(dir, 'snapshots/case1/out.actual'), 'drift\n');

      const profile = probeHost(dir, { bundles: ['web'], packages: ['verification/snapshots'] });
      const bad = checkSnapshotGuard({ repoRoot: dir, profile });
      expect(bad.status).toBe('findings');
      expect(bad.diagnostics.map((d) => d.code)).toEqual(
        expect.arrayContaining(['snapshots/missing-guide', 'snapshots/stray-actual-artifact']),
      );

      writeFileSync(join(dir, 'snapshots/README.md'), '# Snapshots\n');
      rmSync(join(dir, 'snapshots/case1/out.actual'));
      expect(checkSnapshotGuard({ repoRoot: dir, profile }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
