import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { checkResult, type Diagnostic } from '../../../../modules/result.ts';
import { inside } from '../../../../modules/workspace/src/paths.ts';
import { CONFIG_PATH } from '../../../../modules/workspace/src/config.ts';

/** Resolve enrolled English pages and their selected siblings inside the ordinary documentation scope. */
export function checkDeclaredPages(root: string, source: string, entries: [string, string][], files: string[], target: string | undefined,
  inspect: (file: string, kind: string, text: string) => Diagnostic[]) {
  const inScope = new Set(files.map(file => file.split(sep).join('/')));
  const selected: string[] = [];
  const diagnostics: Diagnostic[] = [];
  for (const [file, kind] of entries) {
    if ((!target || inside(target, resolve(root, file))) && !inScope.has(file)) throw new Error(`${CONFIG_PATH}: ${source} page ${file} is missing or outside docs scope`);
    for (const path of [file, file.replace(/\.md$/, '.zh.md')]) {
      if (!inScope.has(path)) continue;
      selected.push(path);
      diagnostics.push(...inspect(path, kind, readFileSync(resolve(root, path), 'utf8')));
    }
  }
  const result = checkResult(source, selected);
  result.diagnostics = diagnostics;
  if (diagnostics.length) result.status = 'findings';
  return result;
}
