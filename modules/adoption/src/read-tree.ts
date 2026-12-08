import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

/** Read package files, skipping excluded entries and their descendants before access. */
export function readPack(root: string, excludedPaths: readonly string[] = []): Map<string, Buffer> {
  const entry = lstatSync(root);
  if (entry.isSymbolicLink()) throw new Error(`Pack symlinks are not supported: ${root}`);
  if (!entry.isDirectory()) throw new Error(`Expected Pack directory: ${root}`);
  const files = new Map<string, Buffer>();
  function walk(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const path = join(dir, entry.name);
      if (excludedPaths.includes(path)) continue;
      if (entry.isSymbolicLink()) throw new Error(`Pack symlinks are not supported: ${path}`);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) files.set(relative(root, path), readFileSync(path));
      else throw new Error(`Expected regular Pack file: ${path}`);
    }
  }
  walk(root);
  return files;
}
