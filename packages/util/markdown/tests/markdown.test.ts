import { describe, expect, it } from 'vitest';
import { countBudgetUnits, extractLocalLinks, parseFrontmatter } from '../src/index.ts';

describe('@belveth/seed-util-markdown', () => {
  it('counts CJK characters and English words fairly under tokens_approx', () => {
    const english = 'Hello world from Repo Seed.';
    expect(countBudgetUnits(english, 'words')).toBe(5);
    expect(countBudgetUnits(english, 'tokens_approx')).toBe(5);

    const chinese = '---\ntitle: 测试\n---\n这是一个测试文档，包含 Repo Seed 两个英文词。';
    // Frontmatter excluded; CJK chars + Latin words + punctuation tokens are counted without undercounting Chinese
    expect(countBudgetUnits(chinese, 'words')).toBe(4);
    expect(countBudgetUnits(chinese, 'tokens_approx')).toBeGreaterThan(15);
  });

  it('extracts local relative links with line/column positions while ignoring URLs and anchors', () => {
    const md = [
      '# Title',
      '',
      'Read [guide](../docs/guide.md#intro) and [web](https://example.com) and [self](#title).',
      '',
      '[ref]: ./notes/README.md',
    ].join('\n');

    const links = extractLocalLinks(md, 'packages/demo/README.md');
    expect(links).toEqual([
      {
        rawUrl: '../docs/guide.md#intro',
        targetPath: 'packages/docs/guide.md',
        anchor: 'intro',
        line: 3,
        column: 6,
      },
      {
        rawUrl: './notes/README.md',
        targetPath: 'packages/demo/notes/README.md',
        anchor: undefined,
        line: 5,
        column: 1,
      },
    ]);
  });

  it('parses YAML frontmatter cleanly', () => {
    const parsed = parseFrontmatter('---\ntype: Decision\ndecision_status: implemented\n---\n\n# Body\n');
    expect(parsed.data).toEqual({ type: 'Decision', decision_status: 'implemented' });
    expect(parsed.body).toBe('\n# Body\n');
  });
});
