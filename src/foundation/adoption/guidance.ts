import { readFileSync } from 'node:fs';
import { join, posix, relative, resolve, sep } from 'node:path';
import { isExternalOrAbsoluteMarkdownUrl, parseMarkdown, splitMarkdownUrlTarget, visitMarkdown } from '../formats/markdown.ts';
import { commandArgument } from '../workspace/paths.ts';
import { CONFIG_PATH } from '../workspace/config.ts';
import type { InitGuidance } from '../result.ts';

/** Recognize historical routes independently of the currently selected capabilities. */
export function isInstructionRoute(url: string): boolean {
  if (isExternalOrAbsoluteMarkdownUrl(url)) return false;
  const path = posix.normalize(decodeURIComponent(splitMarkdownUrlTarget(url).path).replaceAll('\\', '/'));
  return ['.agents/references/documentation-standard.md', '.agents/references/notes/README.md', '.agents/references/i18n/maintenance.md'].includes(path)
    || /(?:^|\/)\.belveth\/SCHEMA\.md$/.test(path);
}

/** Handoff describes remaining host work; resource delivery does not activate an Agent. */
export function initializationGuidance(root: string, packageRoot: string, config: { checks: readonly string[]; content?: { dir: string }; i18n?: unknown }): InitGuidance {
  const command = root === resolve(packageRoot) ? 'node dist/cli.js' : 'npx --no-install repo-seed';
  const snippets: string[] = [];
  const tasks: string[] = [];
  if (config.checks.includes('docs')) {
    snippets.push(`Follow [documentation rules](.agents/references/documentation-standard.md) when editing project documentation. Use the installed \`dsh-doc\` skill for document maintenance.\n\nRun \`${command} lint\` after documentation changes.`);
    tasks.push('Ask the Agent to maintain one target document against its source and tests using dsh-doc; review the reported findings.');
  }
  if (config.checks.includes('wiki')) {
    const guide = readFileSync(join(packageRoot, 'assets/wiki/.belveth/entrance-snippet.md'), 'utf8');
    const blocks: string[] = [];
    visitMarkdown(parseMarkdown(guide), node => { if (node.type === 'code' && node.lang === 'markdown') blocks.push(node.value); });
    if (blocks.length !== 1) throw new Error('Wiki entrance snippet must contain exactly one Markdown block');
    const content = relative(root, resolve(root, config.content!.dir)).split(sep).map(part => encodeURIComponent(part).replace(/[!'()*]/g, char => '%' + char.charCodeAt(0).toString(16).toUpperCase())).join('/');
    snippets.push(blocks[0]!.replaceAll('(wiki/', `(${content}/`));
    tasks.push(`Ask the Agent to read root AGENTS.md and ${config.content!.dir}/.belveth/SCHEMA.md, investigate source, and propose the scope and page list before generating or refreshing Wiki content. Review navigation and source evidence.`);
  }
  if (config.checks.includes('notes')) {
    snippets.push('Follow [Notes rules](.agents/references/notes/README.md) for decision records. The host must state when decisions require a Note and retain trusted-baseline archive checks.');
    tasks.push('Declare the host decision-recording policy in AGENTS.md. Before Notes checks, establish a trusted Git commit; local read-only checks may use committed HEAD. CI and sealing require an explicit trusted pre-change baseline (--base <commit>). Maintain and review a Note under that policy.');
  }
  if (config.checks.includes('i18n')) {
    snippets.push('Follow [bilingual maintenance](.agents/references/i18n/maintenance.md) within the scope declared in .agents/repo-seed-config.yml. Review both sides before confirming named pairs.');
    tasks.push(`Review and declare the bilingual scope in ${CONFIG_PATH}: ${JSON.stringify(config.i18n ?? 'i18n section required')}. Preserve intentionally monolingual content outside it. Read the maintenance contract and selected terminology, update and review counterparts, then confirm named pairs with ${command} i18n confirm <pair>. Run ${command} i18n check <pair>; when adopting prompts, also run ${command} i18n check-prompt. The extended translation Skill requires explicit user invocation.`);
  }
  return {
    project: root,
    checks: config.checks,
    rootInstructions: { path: 'AGENTS.md', snippet: snippets.join('\n\n') },
    nextSteps: [
      `Run subsequent commands from the project root: cd ${commandArgument(root)}`,
      'Review and merge the root instruction snippet into AGENTS.md, creating it if absent and preserving existing instructions. Verify that its links resolve and that your Agent reads the instructions.',
      ...tasks,
      `Run ${command} lint, review the adopted files and content evidence, then commit the host changes. Init delivers resources; checks do not establish factual accuracy, translation quality or Agent discovery.`,
    ],
  };
}
