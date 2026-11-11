import { relative, resolve } from 'node:path';
import { inside } from '../../repository/paths.ts';
import { markdownFiles } from './markdown-scope.ts';
import { checkLinks } from './verify-md-links.ts';
import { checkWrap } from './verify-md-wrap.ts';
import { checkBudgets } from './verify-doc-budgets.ts';
import { checkSkillMetadata } from '../../skills/verify-skill-invocation-metadata.ts';

export function documentChecks(root: string, target?: string) {
  const files = markdownFiles(root).map(file => relative(root, file.abs)).filter(file => !target || inside(target, resolve(root, file)));
  if (target && !files.length) return { applicable: false, operations: [] };
  return { applicable: true, operations: [
    () => checkLinks(root, files), () => checkWrap(root, files),
    () => checkBudgets(root, false, target ? files : undefined),
    () => checkSkillMetadata(root, target ? files : undefined),
  ] };
}
