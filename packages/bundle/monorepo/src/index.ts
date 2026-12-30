import type { SeedBundle } from '../../../core/adoption/src/index.ts';

export const monorepoBundle: SeedBundle = {
  id: 'monorepo',
  title: 'Monorepo workspace overlay',
  summary: 'Two-level package layout rules, 4 package README templates, subsystem indexing, and license checks.',
  packages: ['monorepo/workspace'],
};
