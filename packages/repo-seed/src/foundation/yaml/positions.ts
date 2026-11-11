import { isMap, LineCounter, parseDocument } from 'yaml';
import { FRONTMATTER_RE } from '../markdown/frontmatter.ts';
import type { Diagnostic } from '../diagnostics/types.ts';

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
