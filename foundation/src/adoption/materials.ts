import { readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { CONFIG_PATH } from '../../../modules/workspace/src/config.ts';
import { projectPath } from '../../../modules/workspace/src/paths.ts';
import { readPack } from './read-tree.ts';
import { parseMarkdown, visitMarkdown, markdownDestination, splitMarkdownUrlTarget, isExternalOrAbsoluteMarkdownUrl } from '../../../modules/formats/src/markdown.ts';
import { gitBlobHash } from '../../../modules/workspace/src/git.ts';

const OKF_REFERENCE = '.agents/references/okf.md';

export function okfReferenceAssets(packageRoot: string) {
  const source = projectPath(packageRoot, 'foundation/assets/references/okf.md');
  return {
    files: new Map<string, Buffer>([[OKF_REFERENCE, readFileSync(source)]]),
    comparable: new Map([[OKF_REFERENCE, source]]),
  };
}

/** Project standalone capability sections without changing authored Markdown inside them. */
function materialContent(source: string, checks: readonly string[], path: string): string {
  const edits: { start: number; end: number }[] = [];
  let opening: { start: number; end: number; capability: string } | undefined;
  visitMarkdown(parseMarkdown(source), node => {
    if (node.type !== 'html' || !node.value.trimStart().startsWith('<!-- repo-seed:')) return;
    if (!node.value.startsWith('<!-- repo-seed:') || node.position!.start.column !== 1 || node.position!.start.line !== node.position!.end.line) {
      throw new Error(`${path}: capability markers must occupy standalone, unindented lines`);
    }
    const marker = /^<!-- repo-seed:if (notes|i18n) -->$/.exec(node.value);
    const start = node.position!.start.offset!;
    const offset = node.position!.end.offset!;
    const end = offset + (/^\r?\n/.exec(source.slice(offset))?.[0].length ?? 0);
    if (marker) {
      if (opening) throw new Error(`${path}: nested capability sections are not supported`);
      opening = { start, end, capability: marker[1]! };
    } else if (node.value === '<!-- repo-seed:endif -->') {
      if (!opening) throw new Error(`${path}: capability section has no opening marker`);
      if (checks.includes(opening.capability)) edits.push({ start: opening.start, end: opening.end }, { start, end });
      else edits.push({ start: opening.start, end: end + (/^\r?\n/.exec(source.slice(end))?.[0].length ?? 0) });
      opening = undefined;
    } else throw new Error(`${path}: unsupported capability marker ${JSON.stringify(node.value)}`);
  });
  if (opening) throw new Error(`${path}: capability section is missing its closing marker`);
  let body = source;
  for (const edit of edits.sort((a, b) => b.start - a.start)) body = body.slice(0, edit.start) + body.slice(edit.end);
  return body;
}

/** Copy selected materials, project their instructions, then adapt active navigation. */
export function projectMaterials(packageRoot: string, checks: readonly string[], inactive: string[], sources: Map<string, string>, trees: { source: string; destination: string }[], shared: boolean): Map<string, Buffer> {
  const files = new Map<string, Buffer>();
  const assets = join(packageRoot, 'foundation/assets');
  const sharedTrees = shared ? [
    { source: join(assets, 'references'), destination: '.agents/references' },
    { source: join(assets, 'skills'), destination: '.agents/skills' },
  ] : [];
  const owned = trees.map(tree => ({ source: resolve(packageRoot, tree.source), destination: join(tree.destination) }))
    .filter((tree, index, all) => all.findIndex(other => other.source === tree.source && other.destination === tree.destination) === index);
  const roots = [...sharedTrees, ...owned];
  const unselected = inactive.map(path => join(packageRoot, path));
  const excluded = [join(assets, 'references/okf.md'), ...unselected, ...owned.map(tree => tree.source)];
  if (shared) files.set('.agents/repo-seed-config.yml', readFileSync(projectPath(packageRoot, join(assets, 'repo-seed-config.yml'))));
  for (const tree of roots) {
    projectPath(packageRoot, dirname(tree.source));
    for (const [path, bytes] of readPack(tree.source, excluded)) {
      const destination = join(tree.destination, path);
      if (files.has(destination)) throw new Error(`Multiple resources target ${destination}`);
      files.set(destination, bytes);
      sources.set(destination, join(tree.source, path));
    }
  }
  for (const [path, bytes] of files) {
    if (!path.endsWith('.md')) continue;
    let body = materialContent(bytes.toString('utf8'), checks, sources.get(path)!);
    const replacements: { start: number; end: number; text: string }[] = [];
    visitMarkdown(parseMarkdown(body), node => {
      if (node.type !== 'link' && node.type !== 'definition' && node.type !== 'image') return;
      const url = node.url;
      if (isExternalOrAbsoluteMarkdownUrl(url)) return;
      const { path: name, suffix } = splitMarkdownUrlTarget(url);
      if (!name) return;
      const target = resolve(dirname(sources.get(path)!), decodeURIComponent(name!));
      if (unselected.some(directory => target === directory || target.startsWith(directory + sep))) {
        throw new Error(`${sources.get(path)}: link to unselected capability ${JSON.stringify(url)} must be inside a capability section`);
      }
      const tree = roots.findLast(tree => target === tree.source || target.startsWith(tree.source + sep));
      const configuration = target === join(assets, 'repo-seed-config.yml');
      if (!tree && !configuration && target.startsWith(assets + sep)) return;
      const destination = relative(packageRoot, target).split(sep).join('/').replace(/\.zh\.md$/, '.md');
      const adopted = tree ? join(tree.destination, relative(tree.source, target)) : undefined;
      const available = adopted !== undefined && (files.has(adopted) || [...files.keys()].some(path => path.startsWith(adopted + sep)));
      const installed = configuration ? CONFIG_PATH : available ? adopted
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

/** Adapt delivered hashes and recovery guidance while retaining record text layout. */
export function adaptTranslationPairingRecord(path: string, content: string, files: ReadonlyMap<string, Buffer>): string {
  const stem = path.slice(0, -'.i18n.yaml'.length);
  let record = content.replace(/^#   .*$/m, `#   repo-seed i18n confirm ${stem}.md`);
  for (const suffix of ['.md', '.zh.md']) {
    const text = files.get(stem + suffix);
    if (!text) continue;
    const name = (stem + suffix).split(sep).at(-1)!;
    record = record.split('\n').map(line => line.startsWith(name + ': ') ? `${name}: ${gitBlobHash(text)}` : line).join('\n');
  }
  return record;
}
