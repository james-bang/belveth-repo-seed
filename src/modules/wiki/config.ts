import { dirname, join, relative, sep } from 'node:path';
import { present, projectPath, readOnlyProjectPath } from '../../../foundation/src/workspace/paths.ts';
import { z } from 'zod';

const nonempty = z.string().trim().min(1);
export const wikiConfigSchema = z.object({
  content: z.object({ dir: nonempty }).strict().optional(),
  pack: z.literal('codebase-wiki').optional(),
  schemas: z.array(z.object({ appliesTo: z.union([nonempty, z.array(nonempty).min(1)]), file: nonempty }).strict()).default([]),
});
export type WikiConfig = z.infer<typeof wikiConfigSchema>;
export const DEFAULT_WIKI_CONFIG: WikiConfig = { content: { dir: 'wiki' }, pack: 'codebase-wiki', schemas: [] };

export function validateWikiPaths(root: string, config: WikiConfig, readOnly = false): void {
  const selectedPath = readOnly ? readOnlyProjectPath : projectPath;
  if (!config.content) {
    for (const mapping of config.schemas) selectedPath(root, mapping.file);
    return;
  }
  const content = selectedPath(root, config.content.dir);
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
  for (const mapping of config.schemas) selectedPath(root, mapping.file);
}
