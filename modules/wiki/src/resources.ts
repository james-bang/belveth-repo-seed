import { join } from 'node:path';
import { okfReferenceAssets } from '../../okf/module.ts';
import { projectPath } from '../../workspace/src/paths.ts';
import { readPack } from '../../adoption/src/read-tree.ts';

export function wikiResources(packageRoot: string, content: string) {
  const { files, comparable } = okfReferenceAssets(packageRoot);
  for (const [path, body] of readPack(projectPath(packageRoot, 'modules/wiki/assets/pack'))) {
    files.set(join(content, path), body);
  }
  return { files, comparable, documentPatterns: [`${content}/**/*.md`] };
}
