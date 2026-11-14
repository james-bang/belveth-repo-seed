import { posix } from 'node:path';
import { isExternalOrAbsoluteMarkdownUrl, splitMarkdownUrlTarget } from '../formats/markdown.ts';
import { commandArgument } from '../workspace/paths.ts';
import type { InitGuidance } from '../result.ts';

/** Recognize historical routes independently of the currently selected capabilities. */
export function instructionPath(url: string): string | undefined {
  if (isExternalOrAbsoluteMarkdownUrl(url)) return undefined;
  return posix.normalize(decodeURIComponent(splitMarkdownUrlTarget(url).path).replaceAll('\\', '/'));
}

export function isInstructionRoute(url: string, selected: Set<string>): boolean {
  const path = instructionPath(url);
  if (!path) return false;
  return selected.has(path) || ['.agents/references/documentation-standard.md', '.agents/references/notes/README.md', '.agents/references/i18n/maintenance.md'].includes(path)
    || /(?:^|\/)\.belveth\/SCHEMA\.md$/.test(path);
}

export function initializationGuidance(root: string, config: { checks: readonly string[] }, command: string, entries: { snippet: string; task: string }[]): InitGuidance {
  return {
    project: root,
    checks: config.checks,
    rootInstructions: { path: 'AGENTS.md', snippet: entries.map(entry => entry.snippet).join('\n\n') },
    nextSteps: [
      `Run subsequent commands from the project root: cd ${commandArgument(root)}`,
      ...(entries.length ? ['Review and merge the root instruction snippet into AGENTS.md, creating it if absent and preserving existing instructions. Verify that its links resolve and that your Agent reads the instructions.'] : []),
      ...entries.map(entry => entry.task),
      `Run ${command} lint, review the adopted files and content evidence, then commit the host changes. Init delivers resources; checks do not establish factual accuracy, translation quality or Agent discovery.`,
    ],
  };
}
