import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stringify } from 'yaml';
import { loadConfig, present, projectPath } from './config.ts';
import { readPack } from './pack.ts';
import { readMaterials } from './resources.ts';
import { message, type Result } from './result.ts';

export function seed(root: string, options: { pack?: string; dryRun?: boolean }): Result {
  const result: Result = { status: 'passed', dryRun: options.dryRun ?? false, entries: [], failures: [] };
  let active: string | undefined;
  try {
    const { config } = loadConfig(root, options.pack);
    const resources = new Map<string, string | Buffer>();
    resources.set('.belveth/config.yml', stringify({ checks: config.checks, ...(config.content ? { content: config.content } : {}), ...(config.pack ? { pack: config.pack } : {}) }));
    if (config.checks.includes('wiki')) {
      resources.set('.belveth/SCHEMA.md', readFileSync(new URL('../assets/common/SCHEMA.md', import.meta.url)));
      const packRoot = fileURLToPath(new URL(`../assets/packs/${config.pack}/`, import.meta.url));
      for (const [path, body] of readPack(packRoot)) resources.set(join(config.content!.dir, path), body);
    }
    if (config.checks.some(check => check !== 'wiki')) {
      for (const [name, directory] of [
        ['markdown-scope.manifest.json', 'docs'],
        ['doc-budgets.manifest.json', 'docs'],
        ['translation-pairing.manifest.json', 'i18n'],
      ]) {
        const legacy = `.belveth/legacy/${name}`;
        if (present(projectPath(root, legacy))) throw new Error(`${legacy}: move the existing manifest to .belveth/${directory}/${name} before running seed; preserve its configuration`);
      }
      for (const [path, body] of readMaterials()) {
        if (path.startsWith('.agents/notes/') && !config.checks.includes('notes')) continue;
        if ((path.startsWith('docs/i18n/') || path.endsWith('translation-pairing.manifest.json')) && !config.checks.includes('i18n')) continue;
        if (/^docs\/(reference|guide|testing|postmortem)\//.test(path)) continue;
        resources.set(path, body);
      }
      if (config.content) {
        const path = '.belveth/docs/markdown-scope.manifest.json';
        const manifest = JSON.parse(resources.get(path)!.toString());
        manifest.include.push(`${config.content.dir}/**/*.md`);
        resources.set(path, JSON.stringify(manifest, null, 2) + '\n');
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
