import { relative, resolve } from 'node:path';
import { inside } from '../../../workspace/src/paths.ts';
import { markdownFiles } from './markdown-scope.ts';
import { checkLinks } from './verify-md-links.ts';
import { checkWrap } from './verify-md-wrap.ts';
import { checkBudgets } from './verify-doc-budgets.ts';
import { checkSkillMetadata } from './skills.ts';
import { checkUpgradeGuides } from './upgrade-guides.ts';
import { checkPackageReadmes } from './package-readmes.ts';
import { requireConfiguration } from '../../../workspace/src/config.ts';

export function documentChecks(root: string, target?: string) {
  const scope = markdownFiles(root).filter(file => !target || inside(target, file.abs));
  const files = scope.map(file => relative(root, file.abs));
  const { packageReadmes, upgradeGuides } = requireConfiguration(root).docs as { packageReadmes?: unknown; upgradeGuides?: unknown };
  if (target && !files.length) {
    const registered = [...Object.keys(packageReadmes ?? {}), ...(Array.isArray(upgradeGuides) ? upgradeGuides : [])];
    if (!registered.some(file => typeof file === 'string' && inside(target, resolve(root, file)))) return { applicable: false, operations: [] };
  }
  return { applicable: true, operations: [
    () => checkLinks(root, scope), () => checkWrap(root, scope),
    () => checkBudgets(root, false, target ? files : undefined),
    ...(packageReadmes === undefined ? [] : [() => checkPackageReadmes(root, packageReadmes, files, target)]),
    ...(upgradeGuides === undefined ? [] : [() => checkUpgradeGuides(root, upgradeGuides, files, target)]),
    () => checkSkillMetadata(root, target ? files : undefined),
  ] };
}
