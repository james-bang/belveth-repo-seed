import type { Nodes, RootContent } from 'mdast';
import { parseMarkdown, visitMarkdown } from '../../../modules/formats/src/markdown.ts';
import type { AgentEntry } from '../../../modules/result.ts';
import { resourcePatch } from './diff.ts';
import { instructionPath, isInstructionRoute, type RootEntryInstructions } from './guidance.ts';

export const ENTRY_PATH = 'AGENTS.md';
export const ENTRY_START = '<!-- repo-seed:entry:start -->';
export const ENTRY_END = '<!-- repo-seed:entry:end -->';
const lf = (text: string) => text.replaceAll('\r\n', '\n');
const offset = (node: Nodes) => node.position!.start.offset!;
const end = (node: Nodes) => node.position!.end.offset!;

export interface EntryPlan {
  entry: AgentEntry;
  before?: Buffer;
  after?: Buffer;
}

export function instructionBlock({ snippet, introduction }: RootEntryInstructions): string {
  return `${ENTRY_START}\n## Repo Seed\n\n${lf(introduction)}\n\n${lf(snippet)}\n${ENTRY_END}\n`;
}

function markers(source: string): { nodes: RootContent[]; start?: number; end?: number; error?: string } {
  const tree = parseMarkdown(source);
  const found: Nodes[] = [];
  let error: string | undefined;
  function inspect(node: Nodes, root = false): void {
    if (node.type === 'code' || node.type === 'blockquote') return;
    if (node.type === 'html' && node.value.includes('<!-- repo-seed:entry:')) {
      if (!root || ![ENTRY_START, ENTRY_END].includes(node.value) || node.position!.start.column !== 1 || node.position!.start.line !== node.position!.end.line) error = 'Entry markers must be standalone root-level comments';
      found.push(node);
    }
    if ('children' in node) for (const child of node.children) inspect(child, node.type === 'root');
  }
  inspect(tree);
  if (error) return { nodes: tree.children, error };
  if (!found.length) return { nodes: tree.children };
  if (found.length !== 2 || found[0]!.type !== 'html' || found[0]!.value !== ENTRY_START || found[1]!.type !== 'html' || found[1]!.value !== ENTRY_END) {
    return { nodes: tree.children, error: 'Expected one ordered, non-nested entry marker pair' };
  }
  return { nodes: tree.children, start: offset(found[0]!), end: end(found[1]!) };
}

/** Classify and plan a root append; all existing bytes remain outside the append. */
export function planAgentEntry(before: Buffer | undefined, instructions: RootEntryInstructions, paired = false, skip = false): EntryPlan {
  const { snippet } = instructions;
  const entry: AgentEntry = { path: ENTRY_PATH, action: 'preserve', written: false };
  const plan: EntryPlan = { entry, before };
  if (!snippet) { entry.action = 'skip'; entry.reason = 'No root instructions for this selection'; return plan; }
  if (skip) { entry.action = 'skip'; entry.reason = 'Root integration skipped; review and merge instructions manually'; return plan; }
  const review = (reason: string, diff?: string) => {
    entry.action = 'review'; entry.reason = `${ENTRY_PATH}: ${reason}; review the entry or use --no-agent-entry`;
    if (diff) entry.diff = diff;
    return plan;
  };
  let original: string;
  try { original = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(before ?? Buffer.alloc(0)); }
  catch { return review('invalid UTF-8'); }
  const bom = original.startsWith('\uFEFF') ? '\uFEFF' : '';
  const source = original.slice(bom.length);
  const parsed = markers(source);
  if (parsed.error) return review(parsed.error);
  const block = instructionBlock(instructions);
  const outside = parsed.nodes.filter(node => parsed.start === undefined || end(node) <= parsed.start || offset(node) >= parsed.end!);
  const wanted = parseMarkdown(lf(snippet)).children;
  const matches: { start: number; end: number }[] = [];
  for (let index = 0; index <= outside.length - wanted.length; index++) {
    const group = outside.slice(index, index + wanted.length);
    if (group.some((node, position) => node.type !== wanted[position]!.type)) continue;
    const first = offset(group[0]!), last = end(group.at(-1)!);
    if (lf(source.slice(first, last)) === lf(snippet)) matches.push({ start: first, end: last });
  }
  if (matches.length > 1 || parsed.start !== undefined && matches.length) {
    const excerpts = matches.map(match => source.slice(match.start, match.end));
    if (parsed.start !== undefined) excerpts.unshift(source.slice(parsed.start, parsed.end));
    return review('duplicate manual or marked instructions; diff compares entry excerpts only, preserve surrounding host policy', resourcePatch('AGENTS.md:entry-excerpt', excerpts.join('\n\n') + '\n', block));
  }
  const definitions = new Map<string, string>();
  visitMarkdown(parseMarkdown(source), child => {
    if (child.type === 'code') return false;
    if (child.type === 'definition' && !definitions.has(child.identifier.toLowerCase())) definitions.set(child.identifier.toLowerCase(), child.url);
  });
  const selectedRoutes = new Set<string>();
  visitMarkdown(parseMarkdown(snippet), child => {
    if (child.type === 'link' || child.type === 'definition') {
      const path = instructionPath(child.url);
      if (path && path !== '.') selectedRoutes.add(path);
    }
  });
  const manualRoutes = new Set<RootContent>();
  let malformedLink = false;
  for (const node of outside) visitMarkdown(node, child => {
    if (child.type === 'code' || child.type === 'blockquote') return false;
    if (matches.some(match => offset(child) >= match.start && end(child) <= match.end)) return false;
    const url = child.type === 'link' ? child.url : child.type === 'linkReference' ? definitions.get(child.identifier.toLowerCase()) : undefined;
    if (url !== undefined) {
      try { if (isInstructionRoute(url, selectedRoutes)) manualRoutes.add(node); }
      catch (error) { if (!(error instanceof URIError)) throw error; malformedLink = true; }
    }
  });
  if (malformedLink) return review('invalid percent encoding in a root link');
  if (manualRoutes.size) return review('partial or differing manual Repo Seed entry; diff compares entry excerpts only, preserve surrounding host policy', resourcePatch('AGENTS.md:entry-excerpt', [...manualRoutes].map(node => source.slice(offset(node), end(node))).join('\n\n') + '\n', block));
  if (parsed.start !== undefined) {
    if (lf(source.slice(parsed.start, parsed.end)) !== block.slice(0, -1)) {
      const eol = /\r?\n/.exec(source)?.[0] ?? '\n';
      const expected = bom + source.slice(0, parsed.start) + block.slice(0, -1).replaceAll('\n', eol) + source.slice(parsed.end);
      return review('existing block differs; preserve host edits and review the diff', resourcePatch(ENTRY_PATH, original, expected));
    }
    entry.reason = 'Matching root entry already present'; return plan;
  }
  if (matches.length) { entry.reason = 'Matching manual entry already present; host ownership retained'; return plan; }
  if (paired) return review('root instructions have bilingual maintenance obligations; maintain the complete pair manually');
  const eol = /\r?\n/.exec(source)?.[0] ?? '\n';
  const separator = !source || /\r?\n\r?\n$/.test(source) ? '' : source.endsWith('\n') ? eol : eol + eol;
  const append = separator + block.replaceAll('\n', eol);
  const candidate = source + append;
  const checked = markers(candidate);
  if (checked.error || checked.start !== source.length + separator.length || checked.end !== candidate.length - eol.length) return review('cannot append a live root entry; close the enclosing Markdown construct');
  plan.after = Buffer.concat([before ?? Buffer.alloc(0), Buffer.from(append)]);
  entry.action = before === undefined ? 'create' : 'append';
  entry.diff = resourcePatch(ENTRY_PATH, original, plan.after.toString('utf8'));
  return plan;
}
