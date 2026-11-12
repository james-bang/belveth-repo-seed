import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { OKF_REFERENCE } from '../../foundation/adoption/materials.ts';
import { readPack } from '../../foundation/adoption/read-tree.ts';

export function wikiResources(packageRoot: string, content: string) {
  const files = new Map<string, Buffer>();
  files.set(OKF_REFERENCE, readFileSync(join(packageRoot, 'assets/foundation/references/okf.md')));
  for (const [path, body] of readPack(join(packageRoot, 'assets/modules/wiki'))) files.set(join(content, path), body);
  return { files, documentPatterns: [`${content}/**/*.md`] };
}
