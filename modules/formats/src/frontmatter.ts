import { isMap, isScalar, LineCounter, parseDocument } from 'yaml';
import type { Diagnostic } from '../../result.ts';

export const FRONTMATTER_RE = /^---[ \t]*\r?\n([\s\S]*?\r?\n)?---[ \t]*(\r?\n|$)/;

export function stripFrontmatter(markdown: string): { frontmatter: string; body: string } {
  const match = markdown.match(FRONTMATTER_RE);
  if (match) {
    return {
      frontmatter: match[0],
      body: markdown.slice(match[0].length),
    };
  }
  return { frontmatter: '', body: markdown };
}

export function unwrapFrontmatterFences(fenced: string): string {
  if (fenced === '') return '';
  const match = fenced.match(FRONTMATTER_RE);
  if (!match) return fenced;
  const body = match[1] ?? '';
  return body.replace(/\r?\n$/, '');
}

export function yamlFindings(text: string, file: string): Diagnostic[] {
  if (!/^---[ \t]*\r?\n/.test(text)) return [];
  const match = text.match(FRONTMATTER_RE);
  const make = (message: string, line = 1, column = 1): Diagnostic => ({ file, line, column, message, source: 'frontmatter', code: 'yaml-syntax', severity: 'error' });
  if (!match) return [make('Unclosed YAML frontmatter')];
  const counter = new LineCounter();
  const doc = parseDocument(match[1] ?? '', { lineCounter: counter });
  if (doc.errors.length) return doc.errors.map(error => {
    const position = counter.linePos(error.pos[0]);
    return make(error.message, position.line + 1, position.col);
  });
  if (doc.contents !== null && !isMap(doc.contents)) return [make('Frontmatter must be a YAML mapping', 2)];
  return [];
}

export function parseFrontmatterData(text: string): {
  data: Record<string, unknown>;
  keyLines: Map<string, number>;
} {
  const keyLines = new Map<string, number>();
  if (!FRONTMATTER_RE.test(text)) return { data: {}, keyLines };
  const { frontmatter } = stripFrontmatter(text);
  const yamlBody = unwrapFrontmatterFences(frontmatter);
  if (yamlBody.trim() === '') return { data: {}, keyLines };

  const doc = parseDocument(yamlBody, { uniqueKeys: false });
  if (doc.errors.length > 0) return { data: {}, keyLines };
  const data: unknown = doc.toJS();
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    return { data: {}, keyLines };
  }

  if (isMap(doc.contents)) {
    for (const pair of doc.contents.items) {
      const key = pair.key;
      if (!isScalar(key) || typeof key.value !== 'string' || !key.range) continue;
      let line = 0;
      const cap = Math.min(key.range[0], yamlBody.length);
      for (let i = 0; i < cap; i++) {
        if (yamlBody.charCodeAt(i) === 10) line++;
      }
      if (!keyLines.has(key.value)) keyLines.set(key.value, line + 1);
    }
  }
  return { data: data as Record<string, unknown>, keyLines };
}
