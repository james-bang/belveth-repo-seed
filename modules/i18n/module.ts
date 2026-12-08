import { resolve } from 'node:path';
import { readModuleInit } from '../../foundation/src/adoption/init-template.ts';
import { translationInputDefaults } from './src/inputs.ts';
import { parseTranslationPairingManifest, translationPairSourcePredicate } from './src/translation-pairing.ts';
import { pairingChecks } from './src/verify-translation-pairing.ts';
import type { ModuleDefinition } from '../module.ts';
import { CONFIG_PATH } from '../workspace/src/config.ts';
import { registerI18nCommands } from './src/commands.ts';

export const i18nModule: ModuleDefinition = {
  id: 'i18n',
  sharedMethods: true,
  commands: registerI18nCommands,
  materials: [
    { source: 'modules/i18n/assets/references/i18n', destination: '.agents/references/i18n' },
    { source: 'modules/i18n/assets/skills/seed-translate-docs', destination: '.agents/skills/seed-translate-docs' },
  ],
  pairsRootEntry(config) {
    return translationPairSourcePredicate(parseTranslationPairingManifest(config.i18n))('AGENTS.md');
  },
  resourceDiffInputs(root, config) {
    const inputs = parseTranslationPairingManifest(config.i18n);
    return (['terminology', 'prompt'] as const).flatMap(kind => {
      const path = inputs[kind];
      return path !== undefined && resolve(root, path) !== resolve(root, translationInputDefaults[kind])
        ? [{ kind, path }] : [];
    });
  },
  entry(_root, packageRoot, config, command) {
    const variables: Record<string, string> = { command, configPath: CONFIG_PATH };
    if (config.i18n != null) variables.scope = JSON.stringify(config.i18n);
    return readModuleInit(packageRoot, this.id, variables);
  },
  checks: (root, _config, target) => pairingChecks(root, target),
};
