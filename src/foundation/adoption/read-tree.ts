import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

/** Read the packaged content tree before seed writes any project files. */
export function readPack(root: string, excludedFile?: string): Map<string, Buffer> {
  if (!lstatSync(root).isDirectory()) throw new Error(`Expected Pack directory: ${root}`);
  const files = new Map<string, Buffer>();
  function walk(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const path = join(dir, entry.name);
      if (path === excludedFile) continue;
      if (entry.isSymbolicLink()) throw new Error(`Pack symlinks are not supported: ${path}`);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) files.set(relative(root, path), readFileSync(path));
      else throw new Error(`Expected regular Pack file: ${path}`);
    }
  }
  walk(root);
  return files;
}
