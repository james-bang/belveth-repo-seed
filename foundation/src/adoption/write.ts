import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { present, projectPath } from '../../../modules/workspace/src/paths.ts';
import { message, type Result } from '../../../modules/result.ts';

export function applyResources(root: string, plan: () => Map<string, string | Buffer>, dryRun = false, beforeWrite?: () => void): Result {
  const result: Result = { status: 'passed', dryRun, entries: [], failures: [] };
  let active: string | undefined;
  try {
    const resources = plan();
    for (const path of resources.keys()) {
      const stat = present(projectPath(root, path));
      if (stat && !stat.isFile()) throw new Error(`Expected file: ${path}`);
      result.entries!.push({ path, kind: 'file', action: stat ? 'preserve' : 'create' });
    }
    if (dryRun) return result;
    beforeWrite?.();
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
