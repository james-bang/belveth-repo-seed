import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { parseDocument } from 'yaml';
import { z } from 'zod';

const nonempty = z.string().trim().min(1);
const schema = z.object({
  content: z.object({ dir: nonempty }).strict(),
  pack: z.literal('codebase-wiki'),
  schemas: z.array(z.object({ appliesTo: z.union([nonempty, z.array(nonempty).min(1)]), file: nonempty }).strict()).default([]),
}).strict();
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
  const file = projectPath(root, '.belveth/config.yml');
  if (!present(file)) {
    if (pack !== 'codebase-wiki') throw new Error('No configuration; initialize with bv seed --pack codebase-wiki');
    return { config: { content: { dir: 'wiki' }, pack, schemas: [] }, fresh: true };
  }
  const config = schema.parse(yamlData(readFileSync(file, 'utf8')));
  if (pack !== undefined && pack !== config.pack) throw new Error(`Pack conflicts with configuration: ${pack}`);
  projectPath(root, config.content.dir);
  for (const mapping of config.schemas) projectPath(root, mapping.file);
  return { config, fresh: false };
}
