import { stringify } from 'yaml';
import type { HostConfig, ModuleDefinition } from '../../module.ts';

export function initialConfiguration(
  config: HostConfig, fresh: boolean, documentPatterns: readonly string[], modules: readonly ModuleDefinition[],
): string {
  const initial = { ...config };
  if (Array.isArray(initial.schemas) && !initial.schemas.length) delete initial.schemas;
  for (const module of modules) {
    if (!config.checks.includes(module.id)) continue;
    const defaults = module.config?.initialDefaults?.(fresh, documentPatterns);
    for (const [key, value] of Object.entries(defaults ?? {})) {
      if (initial[key] === undefined) initial[key] = value;
    }
  }
  return stringify(initial);
}
