import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { probeHost } from '../../../core/adoption/src/index.ts';
import { checkPostmortemStructure } from '../../../memory/postmortem/src/index.ts';
import { checkPersistenceChanges } from '../../../engineering/persistence/src/index.ts';
import { checkBenchmarksBaseline } from '../../../verification/benchmarks/src/index.ts';

describe('Wave 4a optional packages', () => {
  it('verifies postmortem structure requires Root Cause and Regression Guard', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-pm-'));
    try {
      mkdirSync(join(dir, 'docs/postmortem'), { recursive: true });
      const file = join(dir, 'docs/postmortem/2026-12-30-outage.md');
      writeFileSync(file, '# Outage\n\n## Incident\nBroke.\n');
      const profile = probeHost(dir, { bundles: [], packages: ['memory/postmortem'] });

      const bad = checkPostmortemStructure({ repoRoot: dir, profile });
      expect(bad.status).toBe('findings');
      expect(bad.diagnostics.map((d) => d.code)).toEqual(
        expect.arrayContaining(['postmortem/missing-root-cause', 'postmortem/missing-regression-guard']),
      );

      writeFileSync(file, '# Outage\n\n## Root Cause\nMissing guard.\n\n## Regression Guard\nAdded unit test.\n');
      expect(checkPostmortemStructure({ repoRoot: dir, profile }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('verifies persistence-changes, historical-formats, and releases kinds', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-persist-'));
    try {
      mkdirSync(join(dir, 'docs/persistence-changes/historical-formats'), { recursive: true });
      mkdirSync(join(dir, 'docs/persistence-changes/releases'), { recursive: true });
      writeFileSync(join(dir, 'docs/persistence-changes/v1-to-v2.md'), '---\nkind: wrong\n---\n');
      writeFileSync(
        join(dir, 'docs/persistence-changes/historical-formats/v1.md'),
        '---\nkind: persistence-format\ndescription: "Format v1"\n---\n',
      );
      writeFileSync(
        join(dir, 'docs/persistence-changes/releases/v2.0.0.md'),
        '---\nkind: persistence-release\ndescription: "Release 2.0.0"\n---\n',
      );

      const profile = probeHost(dir, { bundles: [], packages: ['engineering/persistence'] });
      const bad = checkPersistenceChanges({ repoRoot: dir, profile });
      expect(bad.status).toBe('findings');
      expect(bad.diagnostics.map((d) => d.code)).toEqual(
        expect.arrayContaining(['persistence/kind-mismatch', 'persistence/missing-description']),
      );

      writeFileSync(
        join(dir, 'docs/persistence-changes/v1-to-v2.md'),
        '---\nkind: persistence-change\ndescription: "Migrate v1 to v2"\n---\n',
      );
      expect(checkPersistenceChanges({ repoRoot: dir, profile }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('verifies benchmarks/ guide presence and non-empty documentation', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-bench-'));
    try {
      mkdirSync(join(dir, 'benchmarks'), { recursive: true });
      const profile = probeHost(dir, { bundles: [], packages: ['verification/benchmarks'] });
      expect(checkBenchmarksBaseline({ repoRoot: dir, profile }).status).toBe('findings');

      writeFileSync(join(dir, 'benchmarks/README.md'), '# Benchmarks\n\nRun `pnpm bench` and compare p95.\n');
      expect(checkBenchmarksBaseline({ repoRoot: dir, profile }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
