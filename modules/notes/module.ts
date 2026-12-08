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
  entry() {
    return {
      snippet: 'Before a non-trivial change, search `.agents/notes/` for relevant active decisions and read them. Follow [Notes rules](.agents/references/notes/README.md) for decision records. The host must state when decisions require a Note and retain trusted-baseline archive checks.',
      task: 'Declare the host decision-recording policy in AGENTS.md. Before Notes checks, establish a trusted Git commit; local read-only checks may use committed HEAD. CI and sealing require an explicit trusted pre-change baseline (--base <commit>). Apply the host policy when the work requires a Note.',
    };
  },
  checks: (root, _config, target, base) => noteChecks(root, target, base),
};
