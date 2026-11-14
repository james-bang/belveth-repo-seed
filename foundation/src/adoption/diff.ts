import { readFileSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { diff } from 'node:util';
import { present, readOnlyProjectPath } from '../workspace/paths.ts';
import { message, type Result, type ResourceComparison } from '../result.ts';

/** Unified host-to-package patch using Node's line diff, with three context lines. */
export function resourcePatch(path: string, before: string, after: string): string {
  if (before === after) return '';
  const lines = (text: string) => text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
  const entries = diff(lines(before), lines(after));
  if (!entries.length) return '';
  const ranges: { start: number; end: number }[] = [];
  const oldPositions = [0], newPositions = [0];
  entries.forEach(([operation], index) => {
    oldPositions.push(oldPositions[index]! + (operation === -1 ? 0 : 1));
    newPositions.push(newPositions[index]! + (operation === 1 ? 0 : 1));
    if (operation === 0) return;
    const start = Math.max(0, index - 3), end = Math.min(entries.length, index + 4);
    const last = ranges.at(-1);
    if (last && start <= last.end) last.end = end;
    else ranges.push({ start, end });
  });
  let patch = `--- host/${path}\n+++ package/${path}\n`;
  for (const { start, end } of ranges) {
    const oldCount = oldPositions[end]! - oldPositions[start]!, newCount = newPositions[end]! - newPositions[start]!;
    patch += `@@ -${oldPositions[start]! + (oldCount ? 1 : 0)},${oldCount} +${newPositions[start]! + (newCount ? 1 : 0)},${newCount} @@\n`;
    for (const [operation, line] of entries.slice(start, end)) {
      patch += (operation === 0 ? ' ' : operation === 1 ? '-' : '+') + line;
      if (!line.endsWith('\n')) patch += '\n\\ No newline at end of file\n';
    }
  }
  return patch;
}

/** Resolve only known resources; allow confined read-only aliases, including parent aliases. */
function readResource(root: string, path: string): Buffer | undefined {
  const target = readOnlyProjectPath(root, path);
  if (!present(target)) return undefined;
  if (!statSync(target).isFile()) throw new Error(`Expected resource file: ${path}`);
  return readFileSync(target);
}

/** Compare current projected bytes without preparing or modifying host lifecycle data. */
export function resourceDifferences(root: string, packageRoot: string, checks: readonly string[], plan: () => { files: Map<string, Buffer>; sources: Map<string, string>; customInputs: { kind: string; path: string }[] }, requested?: string): Result {
  const comparison: ResourceComparison = { project: root, version: '', checks, entries: [], customInputs: [] };
  const result: Result = { status: 'passed', failures: [], resources: comparison, output: [] };
  try {
    comparison.version = (JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8')) as { version: string }).version;
    const { files, sources, customInputs } = plan();
    comparison.customInputs = customInputs;
    const selected = requested === undefined ? undefined : resolve(root, requested);
    if (selected !== undefined && ![...files.keys()].some(path => resolve(root, path) === selected)) throw new Error(`Not a selected static resource: ${requested}; choose a path from resources diff --json`);
    for (const [path, bytes] of files) {
      if (selected !== undefined && resolve(root, path) !== selected) continue;
      try {
        const actual = readResource(root, path);
        const state = actual === undefined ? 'missing' : actual.equals(bytes) ? 'same' : 'different';
        comparison.entries.push({ path, source: sources.get(path)!, target: resolve(root, path), state,
          ...(selected !== undefined && state !== 'same' ? { diff: resourcePatch(path.split(sep).join('/'), actual?.toString('utf8') ?? '', bytes.toString('utf8')) } : {}) });
      } catch (error) { result.failures.push({ path, base: 'project', message: message(error) }); }
    }
  } catch (error) { result.failures.push({ message: message(error) }); }
  if (result.failures.length) result.status = 'failed';
  const count = (state: string) => comparison.entries.filter(entry => entry.state === state).length;
  result.output = [
    `Package: @belveth/repo-seed ${comparison.version}\nProject: ${root}\nSelected checks: ${checks.join(', ')}`,
    `Resources: ${count('same')} same, ${count('missing')} missing, ${count('different')} different (review required)`,
    ...comparison.entries.filter(entry => entry.state !== 'same' || requested !== undefined).map(entry => `${entry.state}\t${entry.path}${entry.diff ? '\n' + entry.diff : ''}`),
    ...comparison.customInputs.map(input => `Custom ${input.kind} input (host-owned): ${input.path}`),
    'Read-only comparison with the current package. Differences may be host customizations, package changes or capability projection changes. Files outside the current delivery set, including removed or renamed package paths, are not classified. Review paired documents and their sidecars together; init only creates missing resources.',
  ];
  return result;
}
