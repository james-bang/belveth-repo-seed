import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parse, stringify } from 'yaml';

export const configPath = '.agents/repo-seed-config.yml';
export function readHostConfig(root: string): Record<string, any> {
  return parse(readFileSync(join(root, configPath), 'utf8'));
}
/** Change a fixture's declared sections while retaining unrelated host configuration. */
export function writeHostConfig(root: string, patch: Record<string, unknown>): void {
  const file = join(root, configPath);
  const current = existsSync(file) ? readHostConfig(root) : {};
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, stringify({ ...current, ...patch }));
}
export function writeDocsConfig(root: string, value: unknown): void {
  const current = existsSync(join(root, configPath)) ? readHostConfig(root) : {};
  const docs = value !== null && typeof value === 'object' && !Array.isArray(value)
    ? { ...current.docs, ...value } : value;
  writeHostConfig(root, { docs });
}
export function removeConfigSection(root: string, section: string): void {
  const current = readHostConfig(root);
  delete current[section];
  writeFileSync(join(root, configPath), stringify(current));
}
