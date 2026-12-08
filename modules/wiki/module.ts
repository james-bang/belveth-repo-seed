import { relative, resolve, sep } from 'node:path';
import { readModuleInit } from '../../foundation/src/adoption/init-template.ts';
import { wikiResources } from './src/resources.ts';
import type { HostConfig, ModuleDefinition } from '../../foundation/src/module.ts';
import { DEFAULT_WIKI_CONFIG, validateWikiPaths, wikiConfigSchema, type WikiConfig } from './src/config.ts';
import { wikiChecks } from './src/lint.ts';

const wikiReferences = { source: 'modules/wiki/assets/references/wiki', destination: '.agents/references/wiki' };

/** The configuration loader has parsed the fields declared by this module. */
export function wikiSettings(config: HostConfig): WikiConfig {
  return config as HostConfig & WikiConfig;
}

export const wikiModule: ModuleDefinition = {
  id: 'wiki',
  materials: [wikiReferences],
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
  assets(packageRoot, config) {
    const content = wikiSettings(config).content!.dir;
    return wikiResources(packageRoot, content);
  },
  entry(root, packageRoot, config) {
    const content = relative(root, resolve(root, wikiSettings(config).content!.dir)).split(sep).map(part => encodeURIComponent(part).replace(/[!'()*]/g, char => '%' + char.charCodeAt(0).toString(16).toUpperCase())).join('/');
    return readModuleInit(packageRoot, this.id, { content, contract: wikiReferences.destination });
  },
  checks: (root, config, target) => wikiChecks(root, wikiSettings(config), target),
};
