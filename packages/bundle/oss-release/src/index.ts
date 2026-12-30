import type { SeedBundle } from '../../../core/adoption/src/index.ts';

export const ossReleaseBundle: SeedBundle = {
  id: 'oss-release',
  title: 'Open-source collaboration & release overlay',
  summary: 'GitHub PR/stacked-PR skills, upgrade guides, publishable manifest checks, and public-content review.',
  packages: ['collaboration/github', 'release/packaging', 'docs/conventions'],
  options: { public_content: true },
};
