import { isAbsolute, relative, resolve, sep } from 'node:path';
import { ENTRY_PATH } from '../foundation/src/adoption/agent-entry.ts';
import { ENTRY_LOCK } from '../foundation/src/adoption/root-integration.ts';
import { builtins } from './builtins.ts';
import type { HostConfig } from '../foundation/src/module.ts';
import { projectMaterials } from '../foundation/src/adoption/materials.ts';
import { CONFIG_PATH } from '../foundation/src/workspace/config.ts';

export function readMaterials(packageRoot: string, checks: readonly string[], sources = new Map<string, string>()) {
  const selected = builtins.filter(module => checks.includes(module.id));
  const trees = selected.flatMap(module => module.materials ?? []);
  const activeSources = new Set(trees.map(tree => resolve(packageRoot, tree.source)));
  const inactive = builtins.filter(module => !checks.includes(module.id))
    .flatMap(module => module.materials ?? []).map(tree => tree.source)
    .filter(source => !activeSources.has(resolve(packageRoot, source)));
  return projectMaterials(packageRoot, checks, inactive, sources, trees, selected.some(module => module.sharedMethods));
}

function destination(root: string, path: string): string {
  const key = relative(root, resolve(root, path));
  if (!key || key === '..' || key.startsWith('..' + sep) || isAbsolute(key)) throw new Error(`Invalid project resource: ${path}`);
  return key;
}

function addResource<T>(files: Map<string, T>, target: string, bytes: T) {
  for (const other of [ENTRY_PATH, ENTRY_LOCK, ...files.keys()]) {
    if (target === other || target.startsWith(other + sep) || other.startsWith(target + sep)) {
      throw new Error(`Multiple resources target ${target} and ${other}`);
    }
  }
  files.set(target, bytes);
}

/** The common projection is read-only. Stateful first adoption is requested separately. */
export function staticProjection(root: string, packageRoot: string, config: HostConfig) {
  const selected = builtins.filter(module => config.checks.includes(module.id));
  const materialSources = new Map<string, string>();
  const comparable = new Map<string, string>();
  const materials = readMaterials(packageRoot, config.checks, materialSources);
  const files = new Map<string, Buffer>();
  const documentPatterns: string[] = [];
  function collect(path: string, bytes: Buffer, source?: string) {
    const key = destination(root, path);
    const previous = comparable.get(key);
    if (files.has(key) && source && previous && resolve(source) === resolve(previous) && files.get(key)!.equals(bytes)) return;
    addResource(files, key, bytes);
    if (source) comparable.set(key, source);
  }
  for (const module of selected) {
    const resources = module.assets?.(packageRoot, config);
    if (!resources) continue;
    for (const [path, bytes] of resources.files) collect(path, bytes, resources.comparable.get(path));
    documentPatterns.push(...resources.documentPatterns ?? []);
  }
  for (const [path, bytes] of materials) {
    if (path !== CONFIG_PATH) collect(path, bytes, materialSources.get(path));
  }
  return { files, comparable, documentPatterns, materials };
}

export function initialResources(root: string, config: HostConfig, staticFiles: Map<string, Buffer>, configuration: string) {
  const files = new Map<string, string | Buffer>([[CONFIG_PATH, configuration]]);
  for (const [path, bytes] of staticFiles) addResource(files, path, bytes);
  for (const module of builtins) {
    if (!config.checks.includes(module.id) || !module.bootstrap) continue;
    for (const [path, bytes] of module.bootstrap(root)) addResource(files, destination(root, path), bytes);
  }
  return files;
}
