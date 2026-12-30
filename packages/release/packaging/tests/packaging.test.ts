import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { probeHost } from '../../../core/adoption/src/index.ts';
import { checkPackedManifest, checkUpgradeGuides } from '../src/index.ts';

describe('@belveth/seed-release-packaging', () => {
  it('validates upgrade guides frontmatter and migration sections', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-rel-ug-'));
    try {
      mkdirSync(join(dir, 'docs/upgrade-guide'), { recursive: true });
      const guide = join(dir, 'docs/upgrade-guide/v2.md');
      writeFileSync(guide, '---\nkind: wrong\n---\n\n# V2\n');
      const profile = probeHost(dir, { bundles: ['oss-release'], packages: ['release/packaging'] });

      const bad = checkUpgradeGuides({ repoRoot: dir, profile });
      expect(bad.status).toBe('findings');
      expect(bad.diagnostics.map((d) => d.code)).toEqual(
        expect.arrayContaining([
          'release/upgrade-guide-kind',
          'release/upgrade-guide-description',
          'release/upgrade-guide-missing-migration',
        ]),
      );

      writeFileSync(
        guide,
        '---\nkind: upgrade-guide\ndescription: "Upgrade to v2"\n---\n\n# V2\n\n## Migration\n1. Update config.\n',
      );
      expect(checkUpgradeGuides({ repoRoot: dir, profile }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('catches publishable package.json missing files allowlist or unincluded bin target', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-rel-pkg-'));
    try {
      writeFileSync(
        join(dir, 'package.json'),
        JSON.stringify({ name: 'cli', license: 'MIT', bin: { cli: 'dist/cli.js' }, files: ['README.md'] }),
      );
      const profile = probeHost(dir, { bundles: ['oss-release'], packages: ['release/packaging'] });
      const bad = checkPackedManifest({ repoRoot: dir, profile });
      expect(bad.status).toBe('findings');
      expect(bad.diagnostics[0]?.code).toBe('release/bin-not-in-files');

      writeFileSync(
        join(dir, 'package.json'),
        JSON.stringify({ name: 'cli', license: 'MIT', bin: { cli: 'dist/cli.js' }, files: ['dist/**/*.js', 'README.md'] }),
      );
      expect(checkPackedManifest({ repoRoot: dir, profile }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
