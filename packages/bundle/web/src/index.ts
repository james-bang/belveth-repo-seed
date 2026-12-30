import type { SeedBundle } from '../../../core/adoption/src/index.ts';

export const webBundle: SeedBundle = {
  id: 'web',
  title: 'Web & desktop client overlay',
  summary: 'Client UI/UX skills, responsive CSS guards, browser recording workflow, and snapshot replay hygiene.',
  packages: ['ui/client-ux', 'verification/snapshots'],
};
