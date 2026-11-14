import type { ModuleDefinition } from '../../foundation/module.ts';
import { noteChecks } from './lint.ts';

export const notesModule: ModuleDefinition = {
  id: 'notes',
  checks: (root, _config, target, base) => noteChecks(root, target, base),
};
