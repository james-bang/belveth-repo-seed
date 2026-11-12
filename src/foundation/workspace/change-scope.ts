import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { GIT_COMMAND_MAX_BUFFER, runGit } from './git.ts';

/** Inventory a verified review range and the separate dirty layers of the selected checkout. */
export function changeScope(root: string, base: string, head: string) {
  // Hooks export repository-local variables. Git documents which ones to clear
  // before inspecting a different repository or linked worktree.
  const env: NodeJS.ProcessEnv = { ...process.env, LC_ALL: 'C', GIT_OPTIONAL_LOCKS: '0' };
  for (const key of runGit(root, ['rev-parse', '--local-env-vars'], 'listing local Git environment').toString().trim().split('\n')) delete env[key];
  const git = (args: string[], resolving = false): Buffer => {
    const result = spawnSync('git', ['-C', root, '-c', 'core.fsmonitor=false', '-c', 'core.warnAmbiguousRefs=true', ...args], { env, maxBuffer: GIT_COMMAND_MAX_BUFFER });
    if (result.error) throw result.error;
    const detail = result.stderr.toString().trim();
    if (result.status !== 0 || (resolving && /\bambiguous\b/i.test(detail))) {
      throw new Error(`change-scope: ${detail || `git ${args[0]} exited ${result.status}`}`);
    }
    return result.stdout;
  };
  const top = git(['rev-parse', '--show-toplevel']).toString().replace(process.platform === 'win32' ? /\r?\n$/ : /\n$/, '');
  if (realpathSync(top) !== root) throw new Error('--project must name the Git worktree root');
  const commit = (ref: string) => git(['rev-parse', '--verify', '--end-of-options', ref + '^{commit}'], true).toString().trim();
  const baseSha = commit(base);
  const headSha = commit(head);
  const mergeBases = git(['merge-base', '--all', baseSha, headSha]).toString().trim().split('\n');
  if (mergeBases.length !== 1) throw new Error(`Expected a unique merge base; found ${mergeBases.length}`);
  const mergeBaseSha = mergeBases[0]!;
  const paths = (args: string[]): string[] => {
    const bytes = git(args);
    let names: string;
    try { names = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes); }
    catch (cause) { throw new Error('Git paths must be valid UTF-8', { cause }); }
    return [...new Set(names.split('\0').filter(Boolean))].sort();
  };
  const diff = (...revs: string[]) => paths(['diff', '--no-ext-diff', '--no-textconv', '--no-renames', '--ignore-submodules=none', '--name-only', '-z', ...revs, '--']);
  return {
    resolved: { baseSha, headSha, mergeBaseSha, worktreeHeadSha: commit('HEAD') },
    paths: { committed: diff(mergeBaseSha, headSha), staged: diff('--cached'), unstaged: diff(), untracked: paths(['ls-files', '--others', '--exclude-standard', '-z', '--']) },
  };
}
