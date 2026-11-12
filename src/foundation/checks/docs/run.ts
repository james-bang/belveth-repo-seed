import { relative, resolve } from 'node:path';
import { inside } from '../../workspace/paths.ts';
import { markdownFiles } from './markdown-scope.ts';
import { checkLinks } from './verify-md-links.ts';
import { checkWrap } from './verify-md-wrap.ts';
import { checkBudgets } from './verify-doc-budgets.ts';
import { checkSkillMetadata } from '../skills.ts';
import { checkPackageReadmes } from './package-readmes.ts';
import { requireConfiguration } from '../../workspace/config.ts';

export function documentChecks(root: string, target?: string) {
  const files = markdownFiles(root).map(file => relative(root, file.abs)).filter(file => !target || inside(target, resolve(root, file)));
  if (target && !files.length) return { applicable: false, operations: [] };
  const { packageReadmes } = requireConfiguration(root).docs as { packageReadmes?: unknown };
  return { applicable: true, operations: [
    () => checkLinks(root, files), () => checkWrap(root, files),
    () => checkBudgets(root, false, target ? files : undefined),
    ...(packageReadmes === undefined ? [] : [() => checkPackageReadmes(root, packageReadmes, files, !!target)]),
    () => checkSkillMetadata(root, target ? files : undefined),
  ] };
}
