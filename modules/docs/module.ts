import { readModuleInit } from '../../foundation/src/adoption/init-template.ts';
import { documentChecks } from '../../foundation/src/checks/docs/run.ts';
import type { ModuleDefinition } from '../../foundation/src/module.ts';

export const docsModule: ModuleDefinition = {
  id: 'docs',
  sharedMethods: true,
  entry(_root, packageRoot, _config, command) {
    return readModuleInit(packageRoot, this.id, { command });
  },
  checks: (root, _config, target) => documentChecks(root, target),
};
