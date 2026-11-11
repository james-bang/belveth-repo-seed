import { readFileSync } from 'node:fs';
import { present, projectPath } from '../repository/paths.ts';
import { yamlData } from '../formats/yaml.ts';

export const CONFIG_PATH = '.agents/repo-seed-config.yml';
const retired = [
  '.agents/config/config.yml',
  '.agents/config/docs/markdown-scope.manifest.json',
  '.agents/config/docs/doc-budgets.manifest.json',
  '.agents/config/i18n/translation-pairing.manifest.json',
];
type Reader = (path: string) => Buffer | undefined;

/** Read only the caller's selected content plane; section owners validate their own values. */
export function readConfiguration(root: string, read: Reader = path => {
  const file = projectPath(root, path);
  return present(file) ? readFileSync(file) : undefined;
}): Record<string, unknown> | undefined {
  for (const path of retired) {
    if (read(path) !== undefined) throw new Error(`${path} is retired; explicitly combine the root fields and docs/i18n sections in ${CONFIG_PATH}, then remove the old inputs; preserve host settings and resolve conflicts before retrying`);
  }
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
