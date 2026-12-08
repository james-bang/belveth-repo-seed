import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { present, projectPath } from './paths.ts';
import { yamlData } from '../../formats/src/yaml.ts';

export const CONFIG_PATH = '.agents/repo-seed-config.yml';
type Reader = (path: string) => Buffer | undefined;

/** Read only the caller's selected content plane; section owners validate their own values. */
export function readConfiguration(root: string, read: Reader = path => {
  const file = projectPath(root, path);
  return present(file) ? readFileSync(file) : undefined;
}): Record<string, unknown> | undefined {
  const content = read(CONFIG_PATH);
  if (content === undefined) return undefined;
  const value = yamlData(content.toString('utf8'), CONFIG_PATH);
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${CONFIG_PATH}: expected a YAML mapping`);
  return value as Record<string, unknown>;
}

export function requireConfiguration(root: string, read?: Reader): Record<string, unknown> {
  const config = readConfiguration(root, read);
  if (config === undefined) throw new Error(`${CONFIG_PATH} is missing from the selected content plane`);
  return config;
}

/** Locate the nearest configured ancestor for an explicit diagnostic, without changing the target. */
export function configuredAncestor(root: string): string | undefined {
  let current = dirname(root);
  while (current !== root) {
    if (present(resolve(current, CONFIG_PATH))) return current;
    root = current;
    current = dirname(current);
  }
  return undefined;
}
