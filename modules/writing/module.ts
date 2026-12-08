import type { ModuleDefinition } from '../module.ts';

export const writingMaterials = [
  { source: 'modules/writing/assets/references', destination: '.agents/references' },
  { source: 'modules/writing/assets/skills', destination: '.agents/skills' },
] satisfies NonNullable<ModuleDefinition['materials']>;
