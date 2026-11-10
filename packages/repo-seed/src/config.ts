import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { parseDocument } from 'yaml';
import { z } from 'zod';

const nonempty = z.string().trim().min(1);
const schema = z.object({
  checks: z.array(z.enum(['docs', 'wiki', 'notes', 'i18n'])).min(1).default(['wiki']),
  content: z.object({ dir: nonempty }).strict().optional(),
  pack: z.literal('codebase-wiki').optional(),
  schemas: z.array(z.object({ appliesTo: z.union([nonempty, z.array(nonempty).min(1)]), file: nonempty }).strict()).default([]),
}).strict().superRefine((config, context) => {
  if (config.checks.includes('wiki') && (!config.content || !config.pack)) context.addIssue({ code: 'custom', message: 'Wiki checks require content.dir and pack' });
});
export type Config = z.infer<typeof schema>;
export function present(path: string) {
  try { return lstatSync(path); } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
}
export function inside(root: string, path: string): boolean {
  const rel = relative(root, path);
  return rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
}
/** Validate project-owned paths, including absent leaves and dangling symlinks. */
export function projectPath(root: string, input: string): string {
  const target = resolve(root, input);
  if (!inside(root, target)) throw new Error(`Path outside project: ${input}`);
  let current = target;
  while (current !== root) {
    const stat = present(current);
    if (stat?.isSymbolicLink()) throw new Error(`Symlink is not supported: ${relative(root, current)}`);
    if (stat && current !== target && !stat.isDirectory()) throw new Error(`Expected directory: ${current}`);
    current = dirname(current);
  }
  return target;
}
export function projectRoot(input: string): string {
  const root = realpathSync(resolve(input));
  if (!lstatSync(root).isDirectory()) throw new Error(`Expected project directory: ${input}`);
  return root;
}
export function yamlData(text: string): unknown {
  const document = parseDocument(text);
  if (document.errors.length) throw new Error(document.errors.map(error => error.message).join('; '));
  return document.toJS();
}
export function loadConfig(root: string, pack?: string): { config: Config; fresh: boolean } {
  if (present(projectPath(root, '.belveth'))) {
    throw new Error('Root .belveth/ is retired; move its project configuration and shared contract to .agents/config/ before running repo-seed; preserve existing settings and review destination conflicts. Wiki-local .belveth/ resources stay with their content.');
  }
  const file = projectPath(root, '.agents/config/config.yml');
  const fresh = !present(file);
  if (fresh && pack !== 'codebase-wiki') throw new Error('No configuration; initialize with repo-seed init --pack codebase-wiki');
  const config: Config = fresh ? { checks: ['docs', 'wiki', 'notes', 'i18n'], content: { dir: 'wiki' }, pack: 'codebase-wiki', schemas: [] } : schema.parse(yamlData(readFileSync(file, 'utf8')));
  if (pack !== undefined && pack !== config.pack) throw new Error(`Pack conflicts with configuration: ${pack}`);
  if (!config.content) {
    for (const mapping of config.schemas) projectPath(root, mapping.file);
    return { config, fresh };
  }
  const content = projectPath(root, config.content.dir);
  if (content === root) {
    throw new Error('content.dir must be a non-root directory inside the project; move knowledge content into a subdirectory and update .agents/config/config.yml');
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
