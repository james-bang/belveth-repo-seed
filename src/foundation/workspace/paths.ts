import { lstatSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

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

/** Validate existing ancestors for read-only access; missing leaves remain addressable. */
export function readOnlyProjectPath(root: string, input: string): string {
  const target = resolve(root, input);
  if (!inside(root, target)) throw new Error(`Path outside project: ${input}`);
  let current = root;
  for (const part of relative(root, target).split(sep)) {
    current = join(current, part);
    if (!present(current)) break;
    if (!inside(root, realpathSync(current))) throw new Error(`Path outside project: ${input}`);
  }
  return target;
}

/** Quote one argument for the host's POSIX shell or PowerShell command examples. */
export function commandArgument(value: string): string {
  return "'" + value.replaceAll("'", process.platform === 'win32' ? "''" : "'\"'\"'") + "'";
}
