import { toString } from 'mdast-util-to-string';
import { parseFrontmatterData, stripFrontmatter, yamlFindings } from '../../../../modules/formats/src/frontmatter.ts';
import { parseMarkdown } from '../../../../modules/formats/src/markdown.ts';
import type { Diagnostic, Result } from '../../../../modules/result.ts';
import { CONFIG_PATH } from '../../../../modules/workspace/src/config.ts';

import { checkDeclaredPages } from './declared-pages.ts';

const kinds = ['package-group', 'package-reference', 'package-library', 'package-bundle'];

function readmeFindings(file: string, kind: string, source: string): Diagnostic[] {
  const issues = yamlFindings(source, file);
  if (issues.length) return issues;
  const add = (message: string, line = 1) => issues.push({ file, line, column: 1, source: 'package-readmes', code: 'format', severity: 'error', message });
  const { data, keyLines } = parseFrontmatterData(source);
  if (data.kind !== kind) add(`kind must be ${kind}`, (keyLines.get('kind') ?? 0) + 1);
  if (typeof data.description !== 'string' || !data.description.trim()) add('description must be a non-empty string', (keyLines.get('description') ?? 0) + 1);
  for (const field of ['name', 'audience', 'tags', 'i18n']) {
    if (Object.hasOwn(data, field)) add(`Remove redundant package README field ${field}`, keyLines.get(field)! + 1);
  }

  const { body, frontmatter } = stripFrontmatter(source);
  const headings = parseMarkdown(body).children.filter(node => node.type === 'heading');
  const chinese = file.endsWith('.zh.md');
  const [summary, contents, devNote] = chinese ? ['概述', '目录', '开发备注'] as const : ['Summary', 'Table of Contents', 'Dev Note'] as const;
  const required = kind === 'package-group' ? (chinese ? [] : [summary]) : [summary, contents, devNote];
  for (const label of required) {
    const index = headings.findIndex(h => (h.depth === 2 || (label === devNote && h.depth === 3)) && toString(h) === label);
    if (index === -1) { add(`Missing ${label} heading`); continue; }
    if (label === summary && headings.slice(index + 1).some(h => h.depth === 2 && toString(h) === summary)) add(`Duplicate ${summary} heading`);
    if (label === summary && !chinese) {
      const heading = headings[index]!;
      const next = headings.slice(index + 1).find(h => h.depth <= 2);
      const words = body.slice(heading.position!.end.offset, next?.position!.start.offset).match(/\S+/gu)?.length ?? 0;
      if (words > 100) add(`Summary has ${words} words; limit is 100`, frontmatter.split('\n').length - 1 + heading.position!.start.line);
    }
  }
  return issues;
}

/** Host declarations select the expected type independently of the page's own metadata. */
export function checkPackageReadmes(root: string, declarations: unknown, files: string[], target?: string): Result {
  if (!declarations || typeof declarations !== 'object' || Array.isArray(declarations)) throw new Error(`${CONFIG_PATH}: docs.packageReadmes must map English README paths to package kinds`);
  const entries = Object.entries(declarations);
  for (const [file, kind] of entries) {
    if (!/^(?:[^/\\]+\/)*README\.md$/u.test(file) || file.split('/').some(part => part === '.' || part === '..') || !kinds.includes(kind)) {
      throw new Error(`${CONFIG_PATH}: invalid docs.packageReadmes entry ${file}; use an exact English README.md path and one of ${kinds.join(', ')}`);
    }
  }
  return checkDeclaredPages(root, 'package-readmes', entries, files, target, readmeFindings);
}
