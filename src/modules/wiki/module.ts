import type { HostConfig, ModuleDefinition } from '../../foundation/module.ts';
import { DEFAULT_WIKI_CONFIG, validateWikiPaths, wikiConfigSchema, type WikiConfig } from './config.ts';
import { wikiChecks } from './lint.ts';

/** The configuration loader has parsed the fields declared by this module. */
export function wikiSettings(config: HostConfig): WikiConfig {
  return config as HostConfig & WikiConfig;
}

export const wikiModule: ModuleDefinition = {
  id: 'wiki',
  config: {
    fields: wikiConfigSchema.shape,
    pack: 'codebase-wiki',
    defaults: DEFAULT_WIKI_CONFIG,
    refine(config, context) {
      const settings = wikiSettings(config);
      if (config.checks.includes('wiki') && (!settings.content || !settings.pack)) {
        context.addIssue({ code: 'custom', message: 'Wiki checks require content.dir and pack' });
      }
    },
    validate(root, config, readOnly) {
      validateWikiPaths(root, wikiSettings(config), readOnly);
    },
  },
  checks: (root, config, target) => wikiChecks(root, wikiSettings(config), target),
};
