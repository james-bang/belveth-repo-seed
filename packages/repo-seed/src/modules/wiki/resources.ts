import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readPack } from '../../foundation/adoption/read-tree.ts';

export function wikiResources(packageRoot: string, content: string, pack: string) {
  const files = new Map<string, Buffer>();
  files.set('.agents/config/SCHEMA.md', readFileSync(join(packageRoot, 'assets/common/SCHEMA.md')));
  for (const [path, body] of readPack(join(packageRoot, 'assets/packs', pack))) files.set(join(content, path), body);
  return { files, documentPatterns: [`${content}/**/*.md`] };
}
