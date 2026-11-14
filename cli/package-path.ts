import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

/** Works from cli/ and the bundled dist entry; package data never comes from the host. */
export function packagePath(path: string): string {
  return resolve(fileURLToPath(new URL('../', import.meta.url)), path);
}
