import { resolve } from 'node:path';
import { initializationGuidance } from '../modules/adoption/src/guidance.ts';

import type { HostConfig, ModuleDefinition } from '../modules/module.ts';
import { docConventionsModule } from '../modules/doc-conventions/module.ts';
import { i18nModule } from '../modules/i18n/module.ts';
import { createNotesModule } from '../modules/notes/module.ts';
import { prepareNotesI18n } from './commands/notes.ts';
import { wikiModule } from '../modules/wiki/module.ts';

export const builtins: ModuleDefinition[] = [
  docConventionsModule,
  wikiModule,
  createNotesModule(prepareNotesI18n),
  i18nModule,
];

export const capabilities = new Map(builtins.map(definition => [definition.id, definition]));
if (capabilities.size !== builtins.length) throw new Error('Duplicate capability ID');
export const defaultChecks = ['docs', 'notes'].filter(id => capabilities.has(id));

export function hostGuidance(root: string, packageRoot: string, config: HostConfig) {
  const command = root === resolve(packageRoot) ? 'node dist/cli.js' : 'repo-seed';
  const entries = builtins.flatMap(module => config.checks.includes(module.id) && module.entry
    ? [{ id: module.id, ...module.entry(root, packageRoot, config, command) }] : []);
  return initializationGuidance({ root, packageRoot, checks: config.checks, command, entries });
}
