import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { probeHost } from '../../../core/adoption/src/index.ts';
import { checkDocRefs, checkDocStandardTests, checkMarkdownLinks, docsConventionsPackage } from '../src/index.ts';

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

  it('verifies root-relative doc-refs in multi-language source files and ignores valid refs', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-doc-refs-'));
    try {
      mkdirSync(join(dir, 'docs'), { recursive: true });
      mkdirSync(join(dir, 'src'), { recursive: true });
      writeFileSync(join(dir, 'docs/design.md'), '# Design\n');
      writeFileSync(
        join(dir, 'src/app.py'),
        '# See docs/design.md and docs/missing.md\nurl = "https://example.com/docs/ignored.md"\n',
      );
      mkdirSync(join(dir, 'tests'), { recursive: true });
      writeFileSync(join(dir, 'tests/test_app.py'), 'FAKE = "docs/never-exists.md"\n');

      const profile = probeHost(dir, { bundles: ['default'], packages: ['docs/conventions'] });
      const res = checkDocRefs({ repoRoot: dir, profile });
      expect(res.status).toBe('findings');
      expect(res.filesChecked).toBe(1);
      expect(res.diagnostics).toEqual([
        expect.objectContaining({
          file: 'src/app.py',
          line: 1,
          code: 'doc-refs/broken',
        }),
      ]);

      writeFileSync(join(dir, 'docs/missing.md'), '# Now present\n');
      expect(checkDocRefs({ repoRoot: dir, profile }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('enforces skill frontmatter and kind-document metadata standards in doc-standard-tests', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-doc-std-'));
    try {
      mkdirSync(join(dir, '.agents/skills/seed-demo'), { recursive: true });
      mkdirSync(join(dir, 'docs'), { recursive: true });
      writeFileSync(
        join(dir, '.agents/skills/seed-demo/SKILL.md'),
        '---\nname: wrong-name\ndescription: ""\n---\n\n# Demo\n',
      );
      writeFileSync(
        join(dir, 'docs/guide.md'),
        '---\nkind: guide\naudience: devs\n---\n\n# Guide\n',
      );

      const profile = probeHost(dir, { bundles: ['default'], packages: ['docs/conventions'] });
      const res = checkDocStandardTests({ repoRoot: dir, profile });
      expect(res.status).toBe('findings');
      const codes = res.diagnostics.map((d) => d.code);
      expect(codes).toContain('doc-standard/skill-name-mismatch');
      expect(codes).toContain('doc-standard/skill-missing-description');
      expect(codes).toContain('doc-standard/missing-description');
      expect(codes).toContain('doc-standard/redundant-metadata');

      writeFileSync(
        join(dir, '.agents/skills/seed-demo/SKILL.md'),
        '---\nname: seed-demo\ndescription: "Valid demo skill"\n---\n\n# Demo\n',
      );
      writeFileSync(
        join(dir, 'docs/guide.md'),
        '---\nkind: guide\ndescription: "Clean guide description"\n---\n\n# Guide\n',
      );
      expect(checkDocStandardTests({ repoRoot: dir, profile }).status).toBe('passed');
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
