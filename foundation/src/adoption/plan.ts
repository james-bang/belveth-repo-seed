import { stringify } from 'yaml';
import { CONFIG_PATH } from '../../../modules/workspace/src/config.ts';
import { yamlData } from '../../../modules/formats/src/yaml.ts';

export function initialConfiguration(config: { checks: readonly string[]; schemas?: unknown; docs?: unknown; i18n?: unknown }, fresh: boolean, materials: Map<string, Buffer>, documentPatterns: readonly string[]): string {
  const initial: Record<string, unknown> = { ...config };
  if (Array.isArray(config.schemas) && !config.schemas.length) delete initial.schemas;
  if (config.checks.includes('docs') || config.checks.includes('i18n')) {
    const defaults = yamlData(materials.get(CONFIG_PATH)!.toString('utf8'), CONFIG_PATH) as { docs: { include: string[] }; i18n: unknown };
    if (config.checks.includes('docs') && config.docs === undefined) {
      initial.docs = defaults.docs;
      if (fresh) defaults.docs.include.push(...documentPatterns);
    }
    if (config.checks.includes('i18n') && config.i18n === undefined) initial.i18n = defaults.i18n;
  }
  return stringify(initial);
}
