import { join } from 'node:path';
import { okfReferenceAssets } from '../../../foundation/src/adoption/materials.ts';
import { projectPath } from '../../../foundation/src/workspace/paths.ts';
import { readPack } from '../../../foundation/src/adoption/read-tree.ts';

export function wikiResources(packageRoot: string, content: string) {
  const { files, comparable } = okfReferenceAssets(packageRoot);
  for (const [path, body] of readPack(projectPath(packageRoot, 'modules/wiki/assets/pack'))) {
    files.set(join(content, path), body);
  }
  return { files, comparable, documentPatterns: [`${content}/**/*.md`] };
}
