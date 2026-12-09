import { writingMaterials } from '../writing/module.ts';
import { readModuleInit } from '../adoption/src/init-template.ts';
import { okfReferenceAssets } from '../okf/module.ts';
import type { HostConfig, ModuleDefinition } from '../module.ts';
import { noteResources } from './src/resources.ts';
import { noteChecks } from './src/lint.ts';
import { sealNotes, validateNotesInit, type BeforeSeal } from './src/verify-archived-agent-notes.ts';

export function createNotesModule(prepare?: (config: HostConfig) => BeforeSeal | undefined): ModuleDefinition {
  return {
    id: 'notes',
    config: {
      fields: {},
      validateInit(_config, root) { validateNotesInit(root); },
    },
    materials: [
      ...writingMaterials,
      { source: 'modules/notes/assets/references/notes', destination: '.agents/references/notes' },
      { source: 'modules/notes/assets/skills/seed-notes-archive', destination: '.agents/skills/seed-notes-archive' },
    ],
    assets: okfReferenceAssets,
    bootstrap: noteResources,
    entry(_root, packageRoot) {
      return readModuleInit(packageRoot, this.id);
    },
    checks: (root, _config, target, base) => noteChecks(root, target, base),
    commands(program, context) {
      program.command('notes').command('seal').requiredOption('--base <commit>', 'Trusted pre-change archive baseline')
        .action((options, command) => {
          const root = context.rootOf(command, true);
          const config = context.config(root);
          context.output(sealNotes(root, options.base, prepare?.(config)));
        });
    },
  };
}
