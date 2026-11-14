import { resolve } from 'node:path';
import { CONFIG_PATH } from '../foundation/src/workspace/config.ts';
import { sealNotes } from './seal-notes.ts';
import { initializationGuidance } from '../foundation/src/adoption/guidance.ts';

import type { HostConfig, ModuleDefinition } from '../foundation/src/module.ts';
import { documentChecks } from '../foundation/src/checks/docs/run.ts';
import { pairingChecks } from '../foundation/src/i18n/verify-translation-pairing.ts';
import { notesModule } from '../modules/notes/module.ts';
import { wikiModule } from '../modules/wiki/module.ts';

export const builtins: ModuleDefinition[] = [
  { id: 'docs', sharedMethods: true, entry(_root, _pkg, _config, command) {
    return { snippet: `Follow [documentation rules](.agents/references/documentation-standard.md) when editing project documentation. Use the installed \`seed-maintain-docs\` skill for document maintenance.\n\nRun \`${command} lint\` after documentation changes.`, task: 'Ask the Agent to maintain one target document against its source and tests using seed-maintain-docs; review the reported findings.' };
  }, checks: (root, _config, target) => documentChecks(root, target) },
  wikiModule,
  { ...notesModule, commands(program, context) {
    program.command('notes').command('seal').requiredOption('--base <commit>', 'Trusted pre-change archive baseline')
      .action((options, command) => {
        const root = context.rootOf(command, true);
        context.output(sealNotes(root, options.base, context.config(root)));
      });
  } },
  { id: 'i18n', sharedMethods: true, materials: [
    { source: 'foundation/assets/references/i18n', destination: '.agents/references/i18n' },
    { source: 'foundation/assets/skills/seed-translate-docs', destination: '.agents/skills/seed-translate-docs' },
  ], entry(_root, _pkg, config, command) {
    return { snippet: 'Follow [bilingual maintenance](.agents/references/i18n/maintenance.md) within the scope declared in .agents/repo-seed-config.yml. Review both sides before confirming named pairs. Before freezing records, apply the [original-path pairing procedure](.agents/references/i18n/maintenance.md#freezing-pairs).', task: `Review and declare the bilingual scope in ${CONFIG_PATH}: ${JSON.stringify(config.i18n ?? 'i18n section required')}. Preserve intentionally monolingual content outside it. Read the maintenance contract and selected terminology, update and review counterparts, then confirm named pairs with ${command} i18n confirm <pair>. Run ${command} i18n check <pair>; when adopting prompts, also run ${command} i18n check-prompt. The extended translation Skill requires explicit user invocation.` };
  }, checks: (root, _config, target) => pairingChecks(root, target) },
];

export const capabilities = new Map(builtins.map(definition => [definition.id, definition]));
if (capabilities.size !== builtins.length) throw new Error('Duplicate capability ID');

export function hostGuidance(root: string, packageRoot: string, config: HostConfig) {
  const command = root === resolve(packageRoot) ? 'node dist/cli.js' : 'npx --no-install repo-seed';
  const entries = builtins.filter(module => config.checks.includes(module.id) && module.entry)
    .map(module => module.entry!(root, packageRoot, config, command));
  return initializationGuidance(root, config, command, entries);
}
