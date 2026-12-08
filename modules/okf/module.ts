import { readFileSync } from 'node:fs';
import type { ResourceProjection } from '../module.ts';
import { projectPath } from '../workspace/src/paths.ts';

export function okfReferenceAssets(packageRoot: string): ResourceProjection {
  const destination = '.agents/references/okf.md';
  const source = projectPath(packageRoot, 'modules/okf/assets/references/okf.md');
  return {
    files: new Map([[destination, readFileSync(source)]]),
    comparable: new Map([[destination, source]]),
  };
}
