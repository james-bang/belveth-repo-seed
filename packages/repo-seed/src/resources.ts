import { dirname, join, relative, resolve, sep } from 'node:path';
import { readPack } from './pack.ts';
import { packagePath } from './package-path.ts';
import { parseMarkdown, visitMarkdown, markdownDestination, splitMarkdownUrlTarget, isExternalOrAbsoluteMarkdownUrl } from './foundation/markdown/parse.ts';
import { gitBlobHash } from './foundation/repository/git-blob.ts';

/** Adapt package-owned source links to installed code without maintaining a generated materials tree. */
export function readMaterials(): Map<string, Buffer> {
  const files = new Map<string, Buffer>();
  const assets = packagePath('assets');
  for (const directory of ['docs', '.agents']) {
    for (const [path, bytes] of readPack(join(assets, directory))) files.set(join(directory, path), bytes);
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
      const target = resolve(assets, dirname(path), decodeURIComponent(name!));
      if (target.startsWith(assets + sep)) return;
      const destination = relative(packagePath(''), target).split(sep).join('/').replace(/\.zh\.md$/, '.md');
      const installed = destination === 'AGENTS.md' ? 'AGENTS.md' : `node_modules/@belveth/repo-seed/${destination}`;
      const adapted = relative(dirname(path), installed).split(sep).join('/') + suffix;
      const { start, end } = markdownDestination(body, node);
      replacements.push({ start, end, text: adapted });
    });
    for (const change of replacements.sort((a, b) => b.start - a.start)) body = body.slice(0, change.start) + change.text + body.slice(change.end);
    files.set(path, Buffer.from(body));
  }
  for (const [path, bytes] of files) {
    if (!path.endsWith('.i18n.yaml')) continue;
    const stem = path.slice(0, -'.i18n.yaml'.length);
    let record = bytes.toString('utf8').replace(/^#   .*$/m, `#   repo-seed i18n confirm ${stem}.md`);
    for (const suffix of ['.md', '.zh.md']) {
      const text = files.get(stem + suffix);
      if (!text) continue;
      const name = (stem + suffix).split(sep).at(-1)!;
      record = record.split('\n').map(line => line.startsWith(name + ': ') ? `${name}: ${gitBlobHash(text)}` : line).join('\n');
    }
    files.set(path, Buffer.from(record));
  }
  return files;
}
