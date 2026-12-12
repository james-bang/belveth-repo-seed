const acceptanceGroups = {
  workspace: ['test:acceptance:workspace'],
  notes: ['test:acceptance:notes'],
  adoption: ['test:acceptance:adoption'],
  package: ['test:acceptance:package', 'test:journeys'],
  modules: ['test:acceptance:modules'],
} as const;
export const sharedPackChecks = [...acceptanceGroups.notes, ...acceptanceGroups.adoption, ...acceptanceGroups.package] as const;
const acceptanceChecks = [...acceptanceGroups.workspace, ...sharedPackChecks, ...acceptanceGroups.modules] as const;
export const sourceChecks = ['test:module', 'test:integration'] as const;
const docsChecks = ['build', 'test:docs'] as const;
const staticChecks = [...docsChecks, 'lint'] as const;
export const groups = {
  docs: docsChecks,
  static: staticChecks,
  core: [...staticChecks, ...sourceChecks],
  acceptance: ['build', ...acceptanceChecks],
  ...acceptanceGroups,
  package: ['build', ...acceptanceGroups.package],
} as const;
export const full = [...groups.core, ...acceptanceChecks];
