import { CONFIG_PATH } from './foundation/config/read.ts';
import { yamlData } from './foundation/yaml/parse.ts';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stringify } from 'yaml';
import { loadConfig } from './foundation/config/load.ts'
import { present, projectPath } from './foundation/repository/paths.ts';
import { readPack } from './pack.ts';
import { readMaterials } from './resources.ts';
import { message, type Result } from './foundation/diagnostics/result.ts';

export function seed(root: string, options: { pack?: string; dryRun?: boolean }): Result {
  const result: Result = { status: 'passed', dryRun: options.dryRun ?? false, entries: [], failures: [] };
  let active: string | undefined;
  try {
    const { config, fresh } = loadConfig(root, options.pack);
    const resources = new Map<string, string | Buffer>();
    const materials = config.checks.some(check => check !== 'wiki') ? readMaterials() : new Map<string, Buffer>();
    const initial: Record<string, unknown> = { ...config };
    if (!config.schemas.length) delete initial.schemas;
    if (config.checks.includes('docs') || config.checks.includes('i18n')) {
      const defaults = yamlData(materials.get(CONFIG_PATH)!.toString('utf8'), CONFIG_PATH) as { docs: { include: string[] }; i18n: unknown };
      if (config.checks.includes('docs') && config.docs === undefined) {
        initial.docs = defaults.docs;
        if (fresh && config.content) defaults.docs.include.push(`${config.content.dir}/**/*.md`);
      }
      if (config.checks.includes('i18n') && config.i18n === undefined) initial.i18n = defaults.i18n;
    }
    resources.set(CONFIG_PATH, stringify(initial));
    if (config.checks.includes('wiki')) {
      resources.set('.agents/config/SCHEMA.md', readFileSync(new URL('../assets/common/SCHEMA.md', import.meta.url)));
      const packRoot = fileURLToPath(new URL(`../assets/packs/${config.pack}/`, import.meta.url));
      for (const [path, body] of readPack(packRoot)) resources.set(join(config.content!.dir, path), body);
    }
    if (config.checks.some(check => check !== 'wiki')) {
      for (const [path, body] of materials) {
        if (path === CONFIG_PATH) continue;
        if (path.startsWith('.agents/notes/') && !config.checks.includes('notes')) continue;
        if (path.startsWith('docs/i18n/') && !config.checks.includes('i18n')) continue;
        if (/^docs\/(reference|guide|testing|postmortem)\//.test(path)) continue;
        resources.set(path, body);
      }

    }
    for (const path of resources.keys()) {
      const stat = present(projectPath(root, path));
      if (stat && !stat.isFile()) throw new Error(`Expected file: ${path}`);
      result.entries!.push({ path, kind: 'file', action: stat ? 'preserve' : 'create' });
    }
    if (options.dryRun) return result;
    for (const entry of result.entries!) {
      active = entry.path;
      if (entry.action === 'preserve') continue;
      const path = projectPath(root, entry.path);
      mkdirSync(dirname(path), { recursive: true });
      try { writeFileSync(path, resources.get(entry.path)!, { flag: 'wx' }); }
      catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST' || !present(projectPath(root, entry.path))?.isFile()) throw error;
        entry.action = 'preserve';
        continue;
      }
      entry.action = 'created';
    }
  } catch (error) {
    result.status = 'failed';
    result.failures.push({ message: message(error), ...(active ? { path: active, base: 'project' as const } : {}) });
  }
  return result;
}
