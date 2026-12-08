import { accessSync, closeSync, constants, fchmodSync, linkSync, openSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { CONFIG_PATH } from '../../../modules/workspace/src/config.ts';
import { present, projectPath } from '../../../modules/workspace/src/paths.ts';
import { message, type Result } from '../../../modules/result.ts';
import { ENTRY_PATH, planAgentEntry, type EntryPlan } from './agent-entry.ts';
import type { RootEntryInstructions } from './guidance.ts';
import { applyResources } from './write.ts';

export const ENTRY_LOCK = '.repo-seed-agent-entry.lock';
export interface RootFilePlan extends EntryPlan { mode?: number }
interface Preparation { files: Map<string, string | Buffer>; root: RootFilePlan; configurationBefore?: Buffer }

export function configurationBytes(root: string): Buffer | undefined {
  const path = projectPath(root, CONFIG_PATH);
  return present(path) ? readFileSync(path) : undefined;
}

export function readRootEntry(root: string, instructions: RootEntryInstructions, paired: boolean, skip: boolean): RootFilePlan {
  if (skip || !instructions.snippet) return planAgentEntry(undefined, instructions, false, true);
  const path = projectPath(root, ENTRY_PATH), stat = present(path);
  if (stat && !stat.isFile()) throw new Error(`${ENTRY_PATH}: expected a regular file`);
  const before = stat ? readFileSync(path) : undefined;
  const companions = ['AGENTS.zh.md', 'AGENTS.i18n.yaml'].some(name => present(join(root, name)));
  const plan = planAgentEntry(before, instructions, paired || companions);
  if (plan.after && stat) accessSync(path, constants.W_OK);
  return { ...plan, mode: stat && (stat.mode & 0o7777) };
}

function sameBytes(before: Buffer | undefined, after: Buffer | undefined): boolean {
  return before === undefined ? after === undefined : after !== undefined && before.equals(after);
}

/** Resources retain preservation-only writes; the root is published complete under a cooperative lock. */
export function integrateRootResources(root: string, prepare: () => Preparation, dryRun = false): Result {
  let preparation: Preparation | undefined, ownedLock = false, ownedTemporary = false;
  let temporary: string | undefined, descriptor: number | undefined, active: string | undefined;
  const assertRoot = () => {
    const planned = preparation!.root;
    const path = projectPath(root, ENTRY_PATH), stat = present(path);
    if (stat && !stat.isFile()) throw new Error(`${ENTRY_PATH}: root target changed; preview again`);
    const bytes = stat ? readFileSync(path) : undefined;
    if (!sameBytes(planned.before, bytes) || planned.mode !== (stat && (stat.mode & 0o7777))) throw new Error(`${ENTRY_PATH}: root input changed; preview again`);
    if (stat && planned.after) accessSync(path, constants.W_OK);
  };
  const result = applyResources(root, () => {
    preparation = prepare();
    if (preparation.root.entry.action === 'review') throw new Error(preparation.root.entry.reason);
    return preparation.files;
  }, dryRun, () => {
    if (preparation!.root.entry.action === 'skip') return;
    active = ENTRY_LOCK;
    descriptor = openSync(projectPath(root, ENTRY_LOCK), 'wx', 0o600);
    ownedLock = true;
    const closing = descriptor; descriptor = undefined; closeSync(closing);
    active = CONFIG_PATH;
    if (!sameBytes(preparation!.configurationBefore, configurationBytes(root))) throw new Error(`${CONFIG_PATH}: configuration changed; preview again`);
    active = ENTRY_PATH; assertRoot(); active = undefined;
  });
  if (active && result.status === 'failed') Object.assign(result.failures.at(-1)!, { path: active, base: 'project' });
  if (result.status === 'failed' && result.failures.some(failure => failure.path && result.entries?.some(entry => entry.path === failure.path && entry.action === 'create'))) {
    result.output = ['The failed resource may contain incomplete bytes. Review the named path before retry; repair configuration first if it cannot load, then inspect resources diff. Preserve existing host customizations.'];
  }
  const fail = (error: unknown, path: string) => {
    result.status = 'failed'; result.failures.push({ message: message(error), path, base: 'project' });
  };
  try {
    if (result.status === 'passed' && !dryRun && preparation!.root.after) {
      active = CONFIG_PATH;
      const expected = preparation!.configurationBefore ?? Buffer.from(preparation!.files.get(CONFIG_PATH)!);
      if (!sameBytes(expected, configurationBytes(root))) throw new Error(`${CONFIG_PATH}: configuration changed during delivery; preview again`);
      active = ENTRY_PATH; assertRoot();
      temporary = `.repo-seed-agent-entry.${randomUUID()}.tmp`;
      active = temporary;
      descriptor = openSync(projectPath(root, temporary), 'wx', preparation!.root.mode ?? 0o666);
      ownedTemporary = true;
      writeFileSync(descriptor, preparation!.root.after);
      if (preparation!.root.mode !== undefined) fchmodSync(descriptor, preparation!.root.mode);
      const closing = descriptor; descriptor = undefined; closeSync(closing);
      active = ENTRY_PATH; assertRoot();
      const target = projectPath(root, ENTRY_PATH), staged = projectPath(root, temporary);
      if (preparation!.root.before === undefined) linkSync(staged, target);
      else { renameSync(staged, target); ownedTemporary = false; }
      preparation!.root.entry.written = true;
    } else if (result.status === 'passed' && !dryRun && preparation!.root.entry.action === 'preserve') { active = ENTRY_PATH; assertRoot(); }
  } catch (error) { fail(error, active!); }
  if (descriptor !== undefined) { try { closeSync(descriptor); } catch (error) { fail(error, active!); } }
  if (ownedTemporary) { try { unlinkSync(join(root, temporary!)); } catch (error) { fail(error, temporary!); } }
  if (ownedLock) { try { unlinkSync(join(root, ENTRY_LOCK)); } catch (error) { fail(error, ENTRY_LOCK); } }
  if (preparation) result.agentEntry = preparation.root.entry;
  if (ownedLock && result.status === 'failed') {
    result.output = [...result.output ?? [], 'Inspect the reported root/resources and operation files. If a lock remains, confirm no init is running before removing that abandoned lock. Preview again before retrying.'];
  }
  return result;
}
