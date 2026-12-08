import { readModuleInit } from '../../foundation/src/adoption/init-template.ts';
import { okfReferenceAssets } from '../../foundation/src/adoption/materials.ts';
import type { ModuleDefinition } from '../../foundation/src/module.ts';
import { noteResources } from './src/resources.ts';
import { noteChecks } from './src/lint.ts';

export const notesModule: ModuleDefinition = {
  id: 'notes',
  sharedMethods: true,
  materials: [
    { source: 'modules/notes/assets/references/notes', destination: '.agents/references/notes' },
    { source: 'modules/notes/assets/skills/seed-notes-archive', destination: '.agents/skills/seed-notes-archive' },
  ],
  assets: okfReferenceAssets,
  bootstrap: noteResources,
  entry(_root, packageRoot) {
    return readModuleInit(packageRoot, this.id);
  },
  checks: (root, _config, target, base) => noteChecks(root, target, base),
};
