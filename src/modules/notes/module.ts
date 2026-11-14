import type { ModuleDefinition } from '../../../foundation/src/module.ts';
import { noteResources } from './resources.ts';
import { noteChecks } from './lint.ts';

export const notesModule: ModuleDefinition = {
  id: 'notes',
  sharedMethods: true,
  materials: ['foundation/assets/references/notes', 'foundation/assets/skills/dsh-archive-agent-notes'],
  bootstrap: noteResources,
  entry() {
    return { snippet: 'Follow [Notes rules](.agents/references/notes/README.md) for decision records. The host must state when decisions require a Note and retain trusted-baseline archive checks.', task: 'Declare the host decision-recording policy in AGENTS.md. Before Notes checks, establish a trusted Git commit; local read-only checks may use committed HEAD. CI and sealing require an explicit trusted pre-change baseline (--base <commit>). Maintain and review a Note under that policy.' };
  },
  checks: (root, _config, target, base) => noteChecks(root, target, base),
};
