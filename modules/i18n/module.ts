import { readModuleInit } from '../../foundation/src/adoption/init-template.ts';
import { pairingChecks } from '../../foundation/src/i18n/verify-translation-pairing.ts';
import type { ModuleDefinition } from '../../foundation/src/module.ts';
import { CONFIG_PATH } from '../../foundation/src/workspace/config.ts';

export const i18nModule: ModuleDefinition = {
  id: 'i18n',
  sharedMethods: true,
  materials: [
    { source: 'foundation/assets/references/i18n', destination: '.agents/references/i18n' },
    { source: 'foundation/assets/skills/seed-translate-docs', destination: '.agents/skills/seed-translate-docs' },
  ],
  entry(_root, packageRoot, config, command) {
    const variables: Record<string, string> = { command, configPath: CONFIG_PATH };
    if (config.i18n != null) variables.scope = JSON.stringify(config.i18n);
    return readModuleInit(packageRoot, this.id, variables);
  },
  checks: (root, _config, target) => pairingChecks(root, target),
};
