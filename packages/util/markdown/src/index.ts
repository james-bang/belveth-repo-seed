import { posix } from 'node:path';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfm } from 'micromark-extension-gfm';
import { parse as parseYaml } from 'yaml';

export type BudgetUnit = 'tokens_approx' | 'words' | 'chars';

export interface LocalMarkdownLink {
  readonly rawUrl: string;
  readonly targetPath: string;
  readonly anchor?: string;
  readonly line: number;
  readonly column: number;
}

export interface ParsedFrontmatter {
  readonly data: Record<string, unknown> | undefined;
  readonly body: string;
}

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const CJK_CHAR_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu;
const NON_CJK_TOKEN_RE = /[^\s\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+/gu;

/** Split optional leading YAML frontmatter from Markdown body. */
export function parseFrontmatter(markdown: string): ParsedFrontmatter {
  const match = FRONTMATTER_RE.exec(markdown);
  if (!match) {
    return { data: undefined, body: markdown };
  }
  const rawYaml = match[1] ?? '';
  const parsed: unknown = parseYaml(rawYaml);
  const data =
    parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : undefined;
  return {
    data,
    body: markdown.slice(match[0].length),
  };
}

/**
 * Count document size using the selected budget unit:
 * - `words`: `wc -w` whitespace-delimited words (DSH default for English)
 * - `tokens_approx`: each CJK character = 1 unit + each non-CJK word = 1 unit (fair for Chinese & English)
 * - `chars`: non-whitespace Unicode characters
 */
export function countBudgetUnits(markdown: string, unit: BudgetUnit = 'tokens_approx'): number {
  const text = parseFrontmatter(markdown).body;
  switch (unit) {
    case 'words':
      return text.split(/\s+/).filter(Boolean).length;
    case 'chars':
      return [...text.replace(/\s+/g, '')].length;
    case 'tokens_approx': {
      const cjkCount = text.match(CJK_CHAR_RE)?.length ?? 0;
      const nonCjkWords = text.match(NON_CJK_TOKEN_RE)?.length ?? 0;
      return cjkCount + nonCjkWords;
    }
    default: {
      const _exhaustive: never = unit;
      return _exhaustive;
    }
  }
}

/**
 * Extract all repository-relative local links and link definitions from a Markdown file,
 * recording 1-based line and column positions for diagnostics.
 */
export function extractLocalLinks(markdown: string, sourceRelPath: string): LocalMarkdownLink[] {
  const tree = fromMarkdown(markdown, { extensions: [gfm()] });
  const baseDir = posix.dirname(sourceRelPath);
  const links: LocalMarkdownLink[] = [];

  const walk = (node: unknown): void => {
    if (!node || typeof node !== 'object') return;
    const record = node as {
      type?: unknown;
      url?: unknown;
      position?: { start?: { line?: number; column?: number } };
      children?: unknown;
    };
    if ((record.type === 'link' || record.type === 'definition') && typeof record.url === 'string') {
      const trimmed = record.url.trim();
      if (trimmed && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !trimmed.startsWith('#') && !trimmed.startsWith('/')) {
        const [withoutHash, anchor] = trimmed.split('#');
        const pathPart = (withoutHash ?? '').split('?')[0] ?? '';
        if (pathPart) {
          const decoded = safeDecodeUriPath(pathPart);
          const targetPath = posix.normalize(posix.join(baseDir, decoded));
          links.push({
            rawUrl: trimmed,
            targetPath,
            anchor: anchor || undefined,
            line: record.position?.start?.line ?? 1,
            column: record.position?.start?.column ?? 1,
          });
        }
      }
    }
    if (Array.isArray(record.children)) {
      for (const child of record.children) walk(child);
    }
  };

  walk(tree);
  return links;
}

function safeDecodeUriPath(pathPart: string): string {
  try {
    return decodeURIComponent(pathPart);
  } catch {
    return pathPart;
  }
}
