import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { probeHost } from '../../../core/adoption/src/index.ts';
import { checkMarkdownLinks, docsConventionsPackage } from '../src/index.ts';

describe('@belveth/seed-docs-conventions', () => {
  it('detects broken relative Markdown links with exact file and line coordinates', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-links-'));
    try {
      mkdirSync(join(dir, 'docs'), { recursive: true });
      writeFileSync(join(dir, 'docs/setup.md'), '# Setup\n');
      writeFileSync(join(dir, 'README.md'), '# Demo\n\nSee [install](docs/install.md).\n');

      const profile = probeHost(dir, { bundles: ['default'], packages: ['docs/conventions'] });
      const broken = checkMarkdownLinks({ repoRoot: dir, profile });
      expect(broken.status).toBe('findings');
      expect(broken.diagnostics).toEqual([
        expect.objectContaining({
          file: 'README.md',
          line: 3,
          code: 'markdown-links/broken',
        }),
      ]);

      writeFileSync(join(dir, 'README.md'), '# Demo\n\nSee [setup](docs/setup.md).\n');
      const fixed = checkMarkdownLinks({ repoRoot: dir, profile });
      expect(fixed.status).toBe('passed');
      expect(fixed.filesChecked).toBe(2);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('includes seed-public-content-check only when options.public_content is enabled', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-pub-'));
    try {
      const base = probeHost(dir, { bundles: ['default'], packages: ['docs/conventions'] });
      const withoutPublic = docsConventionsPackage.render({
        repoRoot: dir,
        profile: base,
        enabledPackages: new Set(base.packages),
      });
      expect(withoutPublic.some((a) => a.path.includes('seed-public-content-check'))).toBe(false);

      const withPublic = docsConventionsPackage.render({
        repoRoot: dir,
        profile: { ...base, options: { ...base.options, public_content: true } },
        enabledPackages: new Set(base.packages),
      });
      expect(withPublic.some((a) => a.path.includes('seed-public-content-check'))).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
