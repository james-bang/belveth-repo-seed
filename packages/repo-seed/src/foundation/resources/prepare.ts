import { stringify } from 'yaml';
import { CONFIG_PATH } from '../config/read.ts';
import type { Config } from '../config/load.ts';
import { yamlData } from '../formats/yaml.ts';

export function foundationResources(config: Config, fresh: boolean, materials: Map<string, Buffer>, documentPatterns: readonly string[]): Map<string, string | Buffer> {
  const resources = new Map<string, string | Buffer>();
  const initial: Record<string, unknown> = { ...config };
  if (!config.schemas.length) delete initial.schemas;
  if (config.checks.includes('docs') || config.checks.includes('i18n')) {
    const defaults = yamlData(materials.get(CONFIG_PATH)!.toString('utf8'), CONFIG_PATH) as { docs: { include: string[] }; i18n: unknown };
    if (config.checks.includes('docs') && config.docs === undefined) {
      initial.docs = defaults.docs;
      if (fresh) defaults.docs.include.push(...documentPatterns);
    }
    if (config.checks.includes('i18n') && config.i18n === undefined) initial.i18n = defaults.i18n;
  }
  resources.set(CONFIG_PATH, stringify(initial));
  for (const [path, body] of materials) {
    if (path === CONFIG_PATH) continue;
    if (path.startsWith('docs/i18n/') && !config.checks.includes('i18n')) continue;
    if (/^docs\/(reference|guide|testing|postmortem)\//.test(path)) continue;
    resources.set(path, body);
  }

  return resources;
}
