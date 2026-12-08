import { readModuleInit } from '../../foundation/src/adoption/init-template.ts';
import { documentChecks } from './src/checks/run.ts';
import { checkBudgets } from './src/checks/verify-doc-budgets.ts';
import type { ModuleDefinition } from '../module.ts';

export const docsModule: ModuleDefinition = {
  id: 'docs',
  sharedMethods: true,
  commands(program, context) {
    program.command('docs').command('budgets').option('--list', 'Report word usage without failing for excess')
      .action((options, command) => context.output(checkBudgets(context.rootOf(command), options.list)));
  },
  entry(_root, packageRoot, _config, command) {
    return readModuleInit(packageRoot, this.id, { command });
  },
  checks: (root, _config, target) => documentChecks(root, target),
};
