import { z } from 'zod';
import { writingMaterials } from '../writing/module.ts';
import { resolve } from 'node:path';
import { readModuleInit } from '../adoption/src/init-template.ts';
import { translationInputDefaults } from './src/inputs.ts';
import { parseTranslationPairingManifest, translationPairSourcePredicate } from './src/translation-pairing.ts';
import { pairingChecks } from './src/verify-translation-pairing.ts';
import type { ModuleDefinition } from '../module.ts';
import { CONFIG_PATH } from '../workspace/src/config.ts';
import { registerI18nCommands } from './src/commands.ts';

export const i18nModule: ModuleDefinition = {
  id: 'i18n',
  config: {
    fields: { i18n: z.unknown().optional() },
    initialDefaults: () => ({ i18n: {
      include: ['.agents/references/documentation-standard.md', '**/[Rr][Ee][Aa][Dd][Mm][Ee].md', 'docs/**/*.md'],
      ignore: [
        '**/node_modules/**', '**/.pnpm-store/**', '**/.cache/**', '**/coverage/**', '**/tmp/**',
        '**/__pycache__/**', '**/.pytest_cache/**', '**/.artifacts/**', '**/vendor/**',
      ],
      excluded: [],
    } }),
  },
  commands: registerI18nCommands,
  materials: [
    ...writingMaterials,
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
