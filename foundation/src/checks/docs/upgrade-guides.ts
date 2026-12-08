import { toString } from 'mdast-util-to-string';
import { parseFrontmatterData, stripFrontmatter, yamlFindings } from '../../../../modules/formats/src/frontmatter.ts';
import { parseMarkdown } from '../../../../modules/formats/src/markdown.ts';
import { CONFIG_PATH } from '../../../../modules/workspace/src/config.ts';
import { checkDeclaredPages } from './declared-pages.ts';

function guideFindings(file: string, kind: string, source: string) {
  const issues = yamlFindings(source, file);
  if (issues.length) return issues;
  const add = (message: string) => issues.push({ file, line: 1, column: 1, source: 'upgrade-guides', code: 'format', severity: 'error', message });
  const { data } = parseFrontmatterData(source);
  if (Object.keys(data).sort().join(',') !== 'description,kind') add('Frontmatter must contain exactly description and kind');
  if (data.kind !== kind) add(`kind must be ${kind}`);
  if (typeof data.description !== 'string' || !data.description.trim()) add('description must be a non-empty string');
  const chinese = file.endsWith('.zh.md');
  if (!chinese) {
    const words = source.match(/\S+/gu)?.length ?? 0;
    if (words > 500) add(`Guide has ${words} words; limit is 500 including frontmatter and headings`);
  }
  const { body } = stripFrontmatter(source);
  const headings = parseMarkdown(body).children.filter(node => node.type === 'heading' && node.depth <= 2);
  const outline = headings.map(node => body.slice(node.position!.start.offset, node.position!.end.offset));
  const [change, migration] = chinese ? ['## 变更', '## 迁移'] : ['## Change', '## Migration'];
  if (outline.length !== 3 || !toString(headings[0]!, { includeHtml: false }).trim() || !outline[0]?.startsWith('# ') || outline[1] !== change || outline[2] !== migration) {
    add(`Expected one # title followed by ${change} and ${migration} in order`);
  }
  return issues;
}

export function checkUpgradeGuides(root: string, declarations: unknown, files: string[], target?: string) {
  if (!Array.isArray(declarations)) throw new Error(`${CONFIG_PATH}: docs.upgradeGuides must be a list of exact English Markdown paths`);
  const entries = new Map<string, string>();
  for (const file of declarations) {
    if (typeof file !== 'string' || !/^(?:[^/\\]+\/)*[^/\\]+\.md$/u.test(file) || file.endsWith('.zh.md') || file.split('/').some(part => part === '.' || part === '..')) {
      throw new Error(`${CONFIG_PATH}: invalid docs.upgradeGuides path: ${JSON.stringify(file)}`);
    }
    entries.set(file, 'upgrade-guide');
  }
  return checkDeclaredPages(root, 'upgrade-guides', [...entries], files, target, guideFindings);
}
