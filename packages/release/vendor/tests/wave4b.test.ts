import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { probeHost } from '../../../core/adoption/src/index.ts';
import { runGit } from '../../../util/git/src/index.ts';
import { checkTranslationPairing } from '../../../docs/i18n/src/index.ts';
import { checkMermaidBlocks } from '../../../docs/site/src/index.ts';
import { checkRescopeVendor } from '../../../release/vendor/src/index.ts';

describe('Wave 4b optional packages', () => {
  it('enforces bilingual translation pairing and sidecar validity', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-i18n-'));
    try {
      mkdirSync(join(dir, 'docs'), { recursive: true });
      writeFileSync(join(dir, 'docs/guide.zh.md'), '# 指南\n');
      writeFileSync(join(dir, 'docs/guide.i18n.yaml'), 'not: [valid\n');
      const profile = probeHost(dir, { bundles: [], packages: ['docs/i18n'] });

      const bad = checkTranslationPairing({ repoRoot: dir, profile });
      expect(bad.status).toBe('findings');
      expect(bad.diagnostics.map((d) => d.code)).toEqual(
        expect.arrayContaining(['i18n/orphan-translation', 'i18n/missing-source', 'i18n/invalid-sidecar']),
      );

      writeFileSync(join(dir, 'docs/guide.md'), '# Guide\n');
      writeFileSync(join(dir, 'docs/guide.i18n.yaml'), '{}\n');
      expect(checkTranslationPairing({ repoRoot: dir, profile }).diagnostics[0]?.code).toBe('i18n/empty-sidecar');

      writeFileSync(join(dir, 'docs/guide.i18n.yaml'), '/:\n  en: abcdef0123456789\n  zh: abcdef0123456789\n');
      expect(checkTranslationPairing({ repoRoot: dir, profile }).status).toBe('passed');

      // --cached must catch staged .zh.md when .md is only untracked on disk
      runGit(dir, ['init', '-b', 'main'], 'git init');
      runGit(dir, ['add', 'docs/guide.zh.md'], 'stage zh only');
      const cachedBad = checkTranslationPairing({ repoRoot: dir, profile, cached: true });
      expect(cachedBad.status).toBe('findings');
      expect(cachedBad.diagnostics[0]?.code).toBe('i18n/orphan-translation');

      runGit(dir, ['add', 'docs/guide.md', 'docs/guide.i18n.yaml'], 'stage pair');
      expect(checkTranslationPairing({ repoRoot: dir, profile, cached: true }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('validates Mermaid diagram headers across backtick and tilde fences', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-site-'));
    try {
      writeFileSync(
        join(dir, 'README.md'),
        '# Site\n\n~~~mermaid\nbogusDiagram\n  A --> B\n~~~\n',
      );
      const profile = probeHost(dir, { bundles: [], packages: ['docs/site'] });
      const bad = checkMermaidBlocks({ repoRoot: dir, profile });
      expect(bad.status).toBe('findings');
      expect(bad.diagnostics[0]?.code).toBe('docs-site/invalid-mermaid-type');

      writeFileSync(
        join(dir, 'README.md'),
        '# Site\n\n```mermaid\nflowchart LR\n  A --> B\n```\n',
      );
      expect(checkMermaidBlocks({ repoRoot: dir, profile }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('enforces vendor/ tracking doc and root NOTICE attribution', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-vendor-'));
    try {
      mkdirSync(join(dir, 'vendor/libfoo'), { recursive: true });
      writeFileSync(join(dir, 'vendor/libfoo/index.js'), 'export const x = 1;\n');
      const profile = probeHost(dir, { bundles: [], packages: ['release/vendor'] });

      const bad = checkRescopeVendor({ repoRoot: dir, profile });
      expect(bad.status).toBe('findings');
      expect(bad.diagnostics.map((d) => d.code)).toEqual(
        expect.arrayContaining(['vendor/missing-manifest-doc', 'vendor/missing-notices']),
      );

      writeFileSync(join(dir, 'vendor/README.md'), '# Vendor\n- `libfoo` (MIT, pinned v1.0.0)\n');
      writeFileSync(join(dir, 'NOTICE'), 'Includes libfoo (MIT).\n');
      expect(checkRescopeVendor({ repoRoot: dir, profile }).status).toBe('passed');

      // --cached must fail when vendor/README.md and NOTICE exist only untracked on disk
      runGit(dir, ['init', '-b', 'main'], 'git init');
      runGit(dir, ['add', 'vendor/libfoo/index.js'], 'stage vendor code only');
      const cachedBad = checkRescopeVendor({ repoRoot: dir, profile, cached: true });
      expect(cachedBad.status).toBe('findings');
      expect(cachedBad.diagnostics.map((d) => d.code)).toEqual(
        expect.arrayContaining(['vendor/missing-manifest-doc', 'vendor/missing-notices']),
      );

      runGit(dir, ['add', 'vendor/README.md', 'NOTICE'], 'stage manifest and notice');
      expect(checkRescopeVendor({ repoRoot: dir, profile, cached: true }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
