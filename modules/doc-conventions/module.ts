import { z } from 'zod';
import { writingMaterials } from '../writing/module.ts';
import { readModuleInit } from '../adoption/src/init-template.ts';
import { documentChecks } from './src/checks/run.ts';
import { parseMarkdownScope } from './src/checks/markdown-scope.ts';
import { checkBudgets, parseDocBudgets } from './src/checks/verify-doc-budgets.ts';
import type { ModuleDefinition } from '../module.ts';

export const docConventionsModule: ModuleDefinition = {
  id: 'docs',
  materials: writingMaterials,
  config: {
    fields: { docs: z.unknown().optional() },
    validateInit(config) {
      parseMarkdownScope(config.docs);
      parseDocBudgets(config.docs);
    },
    initialDefaults(fresh, documentPatterns) {
      return { docs: {
        include: [
          'README*.md', 'AGENTS.md', 'docs/**/*.md', '.agents/skills/**/*.md',
          '.agents/references/**/*.md', '.agents/notes/**/*.md',
          ...(fresh ? documentPatterns : []),
        ],
        ignore: ['.agents/notes/archived/**'],
        budgets: { 'AGENTS.md': 1950, '.agents/references/documentation-standard.md': 1320 },
      } };
    },
  },
  commands(program, context) {
    program.command('docs').command('budgets').option('--list', 'Report word usage without failing for excess')
      .action((options, command) => context.output(checkBudgets(context.rootOf(command), options.list)));
  },
  entry(_root, packageRoot, _config, command) {
    return readModuleInit(packageRoot, 'doc-conventions', { command });
  },
  checks: (root, _config, target) => documentChecks(root, target),
};
