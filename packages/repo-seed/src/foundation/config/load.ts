import { dirname, join, relative, sep } from 'node:path';
import { present, projectPath } from '../repository/paths.ts';
import { CONFIG_PATH, readConfiguration } from './read.ts';
import { z } from 'zod';

const nonempty = z.string().trim().min(1);
const schema = z.object({
  checks: z.array(z.enum(['docs', 'wiki', 'notes', 'i18n'])).min(1).default(['wiki']),
  content: z.object({ dir: nonempty }).strict().optional(),
  pack: z.literal('codebase-wiki').optional(),
  docs: z.unknown().optional(),
  i18n: z.unknown().optional(),
  schemas: z.array(z.object({ appliesTo: z.union([nonempty, z.array(nonempty).min(1)]), file: nonempty }).strict()).default([]),
}).strict().superRefine((config, context) => {
  if (config.checks.includes('wiki') && (!config.content || !config.pack)) context.addIssue({ code: 'custom', message: 'Wiki checks require content.dir and pack' });
});
export type Config = z.infer<typeof schema>;
export function loadConfig(root: string, pack?: string): { config: Config; fresh: boolean } {
  if (present(projectPath(root, '.belveth'))) {
    throw new Error('Root .belveth/ is retired; move its runtime configuration to .agents/repo-seed-config.yml and shared contract to .agents/config/SCHEMA.md before running repo-seed; preserve existing settings and review destination conflicts. Wiki-local .belveth/ resources stay with their content.');
  }
  const input = readConfiguration(root);
  const fresh = input === undefined;
  if (fresh && pack !== 'codebase-wiki') throw new Error(`No configuration at ${CONFIG_PATH}; initialize with repo-seed init --pack codebase-wiki`);
  const config: Config = fresh ? { checks: ['docs', 'wiki', 'notes', 'i18n'], content: { dir: 'wiki' }, pack: 'codebase-wiki', schemas: [] } : schema.parse(input);
  if (pack !== undefined && pack !== config.pack) throw new Error(`Pack conflicts with configuration: ${pack}`);
  if (!config.content) {
    for (const mapping of config.schemas) projectPath(root, mapping.file);
    return { config, fresh };
  }
  const content = projectPath(root, config.content.dir);
  if (content === root) {
    throw new Error('content.dir must be a non-root directory inside the project; move knowledge content into a subdirectory and update .agents/repo-seed-config.yml');
  }
  if (relative(root, content).split(sep).some(part => part.startsWith('.') || part === 'node_modules')) {
    throw new Error(`content.dir is inside an excluded resource directory: ${config.content.dir}; choose a visible content directory outside node_modules`);
  }
  let current = content;
  while (true) {
    if (present(join(current, 'SKILL.md'))?.isFile()) throw new Error(`content.dir is inside a Skill resource directory: ${config.content.dir}; choose a content directory outside Skills`);
    if (current === root) break;
    current = dirname(current);
  }
  for (const mapping of config.schemas) projectPath(root, mapping.file);
  return { config, fresh };
}
