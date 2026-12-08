import { posix } from 'node:path';
import { isExternalOrAbsoluteMarkdownUrl, splitMarkdownUrlTarget } from '../../formats/src/markdown.ts';
import { commandArgument } from '../../workspace/src/paths.ts';
import { handoffSteps, readInitTemplate } from './init-template.ts';
import type { InitGuidance } from '../../result.ts';

export function instructionPath(url: string): string | undefined {
  if (isExternalOrAbsoluteMarkdownUrl(url)) return undefined;
  return posix.normalize(decodeURIComponent(splitMarkdownUrlTarget(url).path).replaceAll('\\', '/'));
}

export function isInstructionRoute(url: string, selected: Set<string>): boolean {
  const path = instructionPath(url);
  if (!path) return false;
  return selected.has(path) || [
    '.agents/references/documentation-standard.md',
    '.agents/skills/seed-maintain-docs/SKILL.md',
    '.agents/references/notes/README.md',
    '.agents/references/i18n/maintenance.md',
    '.agents/references/wiki/SCHEMA.md',
  ].includes(path);
}

export type RootEntryInstructions = { snippet: string; introduction: string };
export type RootEntryMode = 'auto' | 'manual';

export function initializationGuidance({ root, packageRoot, checks, command, entries }: {
  root: string;
  packageRoot: string;
  checks: readonly string[];
  command: string;
  entries: { id: string; snippet: string; steps: string[] }[];
}): { guidanceFor: (mode: RootEntryMode) => InitGuidance; rootEntry: RootEntryInstructions } {
  const render = readInitTemplate(packageRoot, 'modules/adoption/assets/init/common.md');
  const moduleInstructions = entries.filter(entry => entry.snippet).map(({ id, snippet }) => [
    `<!-- repo-seed:module:${id}:start -->`,
    `#### \`${id}\``,
    snippet,
    `<!-- repo-seed:module:${id}:end -->`,
  ].join('\n\n'));
  const snippet = moduleInstructions.length ? [render({ language: 'markdown', name: 'enabled-modules' }), ...moduleInstructions].join('\n\n') : '';
  const introduction = render({ language: 'text', name: 'root-introduction' });
  const projectDirectory = render({ language: 'text', name: 'project-directory', variables: { project: commandArgument(root) } });
  const mergeEntry = entries.length ? [render({ language: 'text', name: 'merge-root-entry' })] : [];
  const confirmEntry = snippet ? [render({ language: 'text', name: 'confirm-root-entry' })] : mergeEntry;
  const modules = entries.filter(entry => entry.steps.length).map(({ id, steps }) => ({ id, steps }));
  const finish = handoffSteps(render({ language: 'text', name: 'final-checks', variables: { command } }));
  return {
    guidanceFor(mode) {
      const prepare = [projectDirectory, ...(mode === 'auto' ? confirmEntry : mergeEntry)];
      const nextSteps = { prepare, modules, finish };
      return { project: root, checks, rootInstructions: { path: 'AGENTS.md', snippet }, nextSteps };
    },
    rootEntry: { snippet, introduction },
  };
}
