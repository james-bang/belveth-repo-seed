import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { OKF_REFERENCE } from '../../../foundation/src/adoption/materials.ts';
import { projectPath } from '../../../foundation/src/workspace/paths.ts';
import { readPack } from '../../../foundation/src/adoption/read-tree.ts';

export function wikiResources(packageRoot: string, content: string) {
  const files = new Map<string, Buffer>();
  files.set(OKF_REFERENCE, readFileSync(projectPath(packageRoot, 'foundation/assets/references/okf.md')));
  const comparable = new Map([[OKF_REFERENCE, projectPath(packageRoot, 'foundation/assets/references/okf.md')]]);
  for (const [path, body] of readPack(projectPath(packageRoot, 'modules/wiki/assets/pack'))) {
    files.set(join(content, path), body);
  }
  return { files, comparable, documentPatterns: [`${content}/**/*.md`] };
}
