import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { probeHost } from '../../../core/adoption/src/index.ts';
import { checkCssSelectors } from '../src/index.ts';

describe('@belveth/seed-ui-client-ux', () => {
  it('catches uncapped mobile min-width overflow and !important custom properties while allowing scoped desktop rules', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-ui-css-'));
    try {
      mkdirSync(join(dir, 'public'), { recursive: true });
      const cssFile = join(dir, 'public/styles.css');
      writeFileSync(
        cssFile,
        ':root { --accent: #0055ff !important; }\n.toolbar { min-width: 900px; max-width: 100%; display: flex; }\n',
      );
      const profile = probeHost(dir, { bundles: ['web'], packages: ['ui/client-ux'] });

      const bad = checkCssSelectors({ repoRoot: dir, profile });
      expect(bad.status).toBe('findings');
      expect(bad.diagnostics.map((d) => d.code)).toEqual(
        expect.arrayContaining(['ui/token-important', 'ui/mobile-min-width-overflow']),
      );

      // Scoped targetPath check on a clean sibling CSS file passes cleanly
      writeFileSync(join(dir, 'public/clean.css'), '.ok { display: flex; }\n');
      expect(checkCssSelectors({ repoRoot: dir, profile, targetPath: 'public/clean.css' }).status).toBe('passed');
      expect(checkCssSelectors({ repoRoot: dir, profile, targetPath: 'public/missing.css' }).status).toBe('findings');

      writeFileSync(
        cssFile,
        [
          ':root { --accent: #0055ff; }',
          '.toolbar { display: flex; flex-wrap: wrap; max-width: 100%; }',
          '@media (min-width: 768px) { .toolbar { min-width: 900px; } }',
          '',
        ].join('\n'),
      );
      expect(checkCssSelectors({ repoRoot: dir, profile }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
