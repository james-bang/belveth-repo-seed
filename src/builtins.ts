import type { ModuleDefinition } from './foundation/module.ts';
import { documentChecks } from './foundation/checks/docs/run.ts';
import { pairingChecks } from './foundation/i18n/verify-translation-pairing.ts';
import { notesModule } from './modules/notes/module.ts';
import { wikiModule } from './modules/wiki/module.ts';

export const builtins: ModuleDefinition[] = [
  { id: 'docs', checks: (root, _config, target) => documentChecks(root, target) },
  wikiModule,
  notesModule,
  { id: 'i18n', checks: (root, _config, target) => pairingChecks(root, target) },
];

export const capabilities = new Map(builtins.map(definition => [definition.id, definition]));
if (capabilities.size !== builtins.length) throw new Error('Duplicate capability ID');
