import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { probeHost } from '../../../core/adoption/src/index.ts';
import {
  checkDocOwnership,
  checkPackageLicenses,
  checkPackagePaths,
  checkSubsystemPages,
} from '../src/index.ts';

describe('@belveth/seed-monorepo-workspace', () => {
  it('enforces two-level pure-container layout, group indexing, subsystem pages, and license matching', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-ws-'));
    try {
      writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'root', license: 'MIT' }));
      mkdirSync(join(dir, 'packages/core/engine'), { recursive: true });
      mkdirSync(join(dir, 'packages/badgroup/src'), { recursive: true });
      mkdirSync(join(dir, 'docs/subsystems'), { recursive: true });

      writeFileSync(join(dir, 'packages/README.md'), '# Packages\n- `core/`\n');
      writeFileSync(join(dir, 'packages/core/README.md'), '# Core\n');
      writeFileSync(join(dir, 'packages/core/engine/package.json'), JSON.stringify({ name: 'engine', license: 'Apache-2.0' }));
      writeFileSync(join(dir, 'packages/badgroup/package.json'), JSON.stringify({ name: 'badgroup' }));
      writeFileSync(join(dir, 'docs/subsystems/README.md'), '# Subsystems\n');
      writeFileSync(join(dir, 'docs/subsystems/auth.md'), '# Auth\n');

      const profile = probeHost(dir, { bundles: ['monorepo'], packages: ['monorepo/workspace'] });

      const pathsRes = checkPackagePaths({ repoRoot: dir, profile });
      expect(pathsRes.status).toBe('findings');
      expect(pathsRes.diagnostics.some((d) => d.code === 'workspace/group-not-pure-container')).toBe(true);
      expect(pathsRes.diagnostics.some((d) => d.code === 'workspace/group-missing-readme')).toBe(true);

      const ownerRes = checkDocOwnership({ repoRoot: dir, profile });
      expect(ownerRes.status).toBe('findings');
      expect(ownerRes.diagnostics[0]?.code).toBe('workspace/unindexed-group');

      const subRes = checkSubsystemPages({ repoRoot: dir, profile });
      expect(subRes.status).toBe('findings');
      expect(subRes.diagnostics[0]?.code).toBe('workspace/unindexed-subsystem-page');

      const licRes = checkPackageLicenses({ repoRoot: dir, profile });
      expect(licRes.status).toBe('findings');
      expect(licRes.diagnostics[0]?.code).toBe('workspace/license-mismatch');

      // Fix all violations and re-verify
      rmSync(join(dir, 'packages/badgroup'), { recursive: true, force: true });
      writeFileSync(join(dir, 'packages/core/engine/package.json'), JSON.stringify({ name: 'engine', license: 'MIT' }));
      writeFileSync(join(dir, 'docs/subsystems/README.md'), '# Subsystems\n- [Auth](auth.md)\n');

      expect(checkPackagePaths({ repoRoot: dir, profile }).status).toBe('passed');
      expect(checkDocOwnership({ repoRoot: dir, profile }).status).toBe('passed');
      expect(checkSubsystemPages({ repoRoot: dir, profile }).status).toBe('passed');
      expect(checkPackageLicenses({ repoRoot: dir, profile }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
