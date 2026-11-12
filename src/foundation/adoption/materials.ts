import { readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { readPack } from './read-tree.ts';
import { parseMarkdown, visitMarkdown, markdownDestination, splitMarkdownUrlTarget, isExternalOrAbsoluteMarkdownUrl } from '../formats/markdown.ts';
import { adaptTranslationPairingRecord } from '../i18n/translation-pairing-record.ts';

export const OKF_REFERENCE = '.agents/references/okf.md';

/** Copy selected capability materials and adapt optional navigation to the installed package. Runtime inputs do not use this navigation fallback. */
export function readMaterials(packageRoot: string, checks: readonly string[]): Map<string, Buffer> {
  const files = new Map<string, Buffer>();
  const assets = join(packageRoot, 'assets');
  const roots = [
    { source: join(assets, 'references'), destination: '.agents/references' },
    { source: join(assets, 'skills'), destination: '.agents/skills' },
  ];
  files.set('.agents/repo-seed-config.yml', readFileSync(join(assets, 'repo-seed-config.yml')));
  const sources = new Map<string, string>();
  for (const tree of roots) {
    for (const [path, bytes] of readPack(tree.source, join(assets, 'references/okf.md'))) {
      if (tree.destination === '.agents/references') {
        if (path.startsWith('notes/') && !checks.includes('notes')) continue;
        if (path.startsWith('i18n/') && !checks.includes('i18n')) continue;
      } else {
        if (path.startsWith('dsh-archive-agent-notes/') && !checks.includes('notes')) continue;
        if (path.startsWith('dsh-translate-docs/') && !checks.includes('i18n')) continue;
      }
      const destination = join(tree.destination, path);
      files.set(destination, bytes);
      sources.set(destination, join(tree.source, path));
    }
  }
  for (const [path, bytes] of files) {
    if (!path.endsWith('.md')) continue;
    let body = bytes.toString('utf8');
    const replacements: { start: number; end: number; text: string }[] = [];
    visitMarkdown(parseMarkdown(body), node => {
      if (node.type !== 'link' && node.type !== 'definition' && node.type !== 'image') return;
      const url = node.url;
      if (isExternalOrAbsoluteMarkdownUrl(url)) return;
      const { path: name, suffix } = splitMarkdownUrlTarget(url);
      if (!name) return;
      const target = resolve(dirname(sources.get(path)!), decodeURIComponent(name!));
      const tree = roots.find(tree => target === tree.source || target.startsWith(tree.source + sep));
      if (!tree && target.startsWith(assets + sep)) return;
      const destination = relative(packageRoot, target).split(sep).join('/').replace(/\.zh\.md$/, '.md');
      const adopted = tree ? join(tree.destination, relative(tree.source, target)) : undefined;
      const available = adopted !== undefined && (files.has(adopted) || [...files.keys()].some(path => path.startsWith(adopted + sep)));
      const installed = available ? adopted
        : destination === 'AGENTS.md' ? 'AGENTS.md' : `node_modules/@belveth/repo-seed/${destination}`;
      const adapted = relative(dirname(path), installed).split(sep).join('/') + (name.endsWith('/') ? '/' : '') + suffix;
      const { start, end } = markdownDestination(body, node);
      replacements.push({ start, end, text: adapted });
    });
    for (const change of replacements.sort((a, b) => b.start - a.start)) body = body.slice(0, change.start) + change.text + body.slice(change.end);
    files.set(path, Buffer.from(body));
  }
  for (const [path, bytes] of files) {
    if (!path.endsWith('.i18n.yaml')) continue;
    files.set(path, Buffer.from(adaptTranslationPairingRecord(path, bytes.toString('utf8'), files)));
  }
  return files;
}
