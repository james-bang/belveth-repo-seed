import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, mkdtempSync, openSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

export interface SpawnGitOptions {
  readonly env?: NodeJS.ProcessEnv;
  readonly input?: Buffer;
}

/** Compute the standard 40-hex SHA-1 Git blob hash for raw bytes. */
export function gitBlobHash(content: Buffer): string {
  const hash = createHash('sha1');
  hash.update(`blob ${content.byteLength}\0`);
  hash.update(content);
  return hash.digest('hex');
}

/**
 * Execute a Git subprocess in a sandbox-safe way:
 * - closes stdin (`ignore`) when no input is provided
 * - passes input via a 0o600 temp file descriptor instead of a pipe to avoid sandbox EPERM/hangs
 */
export function spawnGit(args: readonly string[], options: SpawnGitOptions = {}): SpawnSyncReturns<Buffer> {
  const run = (stdin: 'ignore' | number) =>
    spawnSync('git', args, {
      env: options.env,
      stdio: [stdin, 'pipe', 'pipe'],
      maxBuffer: 1 << 26,
    });

  if (options.input === undefined) {
    return run('ignore');
  }

  const directory = mkdtempSync(join(tmpdir(), 'repo-seed-git-'));
  try {
    const filePath = join(directory, 'stdin');
    writeFileSync(filePath, options.input, { mode: 0o600 });
    const fd = openSync(filePath, 'r');
    try {
      return run(fd);
    } finally {
      closeSync(fd);
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

export function runGit(root: string, args: readonly string[], operation: string, options: SpawnGitOptions = {}): Buffer {
  const env = options.env ?? cleanGitEnv(root);
  const result = spawnGit(['-C', root, ...args], { ...options, env });
  if (result.error) {
    throw new Error(`${operation} failed: ${result.error.message}`, { cause: result.error });
  }
  if (result.status !== 0) {
    const stderr = result.stderr.toString('utf8').trim();
    throw new Error(`${operation} failed (exit ${String(result.status)}): ${stderr}`);
  }
  return result.stdout;
}

function isInside(parent: string, target: string): boolean {
  const rel = relative(parent, target);
  return rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
}

/**
 * Strip inherited Git repository context variables for a standalone CLI call,
 * while preserving GIT_INDEX_FILE if it belongs to the target worktree's git dir.
 */
export function cleanGitEnv(root: string, baseEnv: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...baseEnv };
  const inheritedIndex = env.GIT_INDEX_FILE;
  const localVars = spawnGit(['rev-parse', '--local-env-vars'], { env });
  if (localVars.error) throw localVars.error;
  if (localVars.status !== 0) {
    throw new Error(`git rev-parse --local-env-vars failed: ${localVars.stderr.toString('utf8').trim()}`);
  }
  for (const key of localVars.stdout.toString('utf8').trim().split('\n')) {
    if (key) delete env[key];
  }
  if (inheritedIndex !== undefined) {
    const gitDirResult = spawnGit(['-C', root, 'rev-parse', '--absolute-git-dir'], { env });
    if (!gitDirResult.error && gitDirResult.status === 0) {
      const gitDir = gitDirResult.stdout.toString('utf8').trim();
      if (isInside(gitDir, resolve(root, inheritedIndex))) {
        env.GIT_INDEX_FILE = inheritedIndex;
      }
    }
  }
  return env;
}
