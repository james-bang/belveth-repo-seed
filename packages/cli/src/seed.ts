import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stringify } from 'yaml';
import { loadConfig, present, projectPath } from './config.ts';
import { readPack } from './pack.ts';
import { message, type Result } from './result.ts';

export function seed(root: string, options: { pack?: string; dryRun?: boolean; skillsDir?: string }): Result {
  const result: Result = { status: 'passed', dryRun: options.dryRun ?? false, entries: [], failures: [] };
  let active: string | undefined;
  try {
    const { config } = loadConfig(root, options.pack);
    const resources = new Map<string, string | Buffer>();
    resources.set('.belveth/config.yml', stringify({ content: config.content, pack: config.pack }));
    const packRoot = fileURLToPath(new URL(`../assets/packs/${config.pack}/`, import.meta.url));
    for (const [path, body] of readPack(packRoot)) resources.set(join(config.content.dir, path), body);
    const skills = new Map<string, string>();
    for (const name of ['codebase-wiki', 'okf']) {
      const source = fileURLToPath(new URL(`../assets/skills/${name}/`, import.meta.url));
      // Read every resource during planning so dry-run detects incomplete installations.
      for (const file of readdirSync(source, { recursive: true, withFileTypes: true })) {
        if (file.isFile()) readFileSync(join(file.parentPath, file.name));
      }
      readFileSync(join(source, 'SKILL.md'));
      skills.set(join(options.skillsDir ?? '.agents/skills', name), source);
    }
    for (const path of resources.keys()) {
      const stat = present(projectPath(root, path));
      if (stat && !stat.isFile()) throw new Error(`Expected file: ${path}`);
      result.entries!.push({ path, kind: 'file', action: stat ? 'preserve' : 'create' });
    }
    for (const path of skills.keys()) {
      const stat = present(projectPath(root, path));
      if (stat && !stat.isDirectory()) throw new Error(`Expected Skill directory: ${path}`);
      result.entries!.push({ path, kind: 'skill', action: stat ? 'preserve' : 'create' });
    }
    if (options.dryRun) return result;
    for (const entry of result.entries!) {
      active = entry.path;
      if (entry.action === 'preserve') continue;
      const path = projectPath(root, entry.path);
      mkdirSync(dirname(path), { recursive: true });
      if (entry.kind === 'file') {
        try { writeFileSync(path, resources.get(entry.path)!, { flag: 'wx' }); }
        catch (error) {
          if ((error as NodeJS.ErrnoException).code !== 'EEXIST' || !present(projectPath(root, entry.path))?.isFile()) throw error;
          entry.action = 'preserve';
          continue;
        }
      } else {
        const temp = mkdtempSync(join(dirname(path), '.bv-skill-'));
        try {
          cpSync(skills.get(entry.path)!, temp, { recursive: true });
          const existing = present(projectPath(root, entry.path));
          if (existing) {
            if (!existing.isDirectory()) throw new Error(`Expected Skill directory: ${entry.path}`);
            entry.action = 'preserve';
            continue;
          }
          renameSync(temp, path);
        } finally { rmSync(temp, { recursive: true, force: true }); }
      }
      entry.action = 'created';
    }
  } catch (error) {
    result.status = 'failed';
    result.failures.push({ message: message(error), ...(active ? { path: active, base: 'project' as const } : {}) });
  }
  return result;
}
