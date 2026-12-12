import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

/** Capture the source state before an acceptance run starts. */
export function reportContext(root: string, env = process.env) {
  const github = env.GITHUB_ACTIONS === 'true'
  const commitId = (ref: string) => execFileSync('git', ['-C', root, 'rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  return {
    startedAt: new Date().toISOString(),
    commit: commitId('HEAD'),
    dirty: execFileSync('git', ['-C', root, 'status', '--porcelain=v1', '--untracked-files=normal'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).length > 0,
    base: env.DSH_ARCHIVE_BASE_REF ? commitId(env.DSH_ARCHIVE_BASE_REF) : null,
    prHead: github && env.GITHUB_EVENT_NAME === 'pull_request' ? env.SEED_PR_HEAD_SHA || null : null,
    runId: github ? env.GITHUB_RUN_ID || null : null,
    runAttempt: github ? env.GITHUB_RUN_ATTEMPT || null : null,
  }
}

/** Publish a complete file atomically; concurrent runs publish their own completed output. */
export function writeArtifact(path: string, contents: string): void {
  mkdirSync(dirname(path), { recursive: true })
  const temporary = path + '.' + randomUUID() + '.tmp'
  try {
    writeFileSync(temporary, contents)
    renameSync(temporary, path)
  } finally {
    rmSync(temporary, { force: true })
  }
}

export function writeReport(path: string, report: Record<string, unknown>): void {
  writeArtifact(path, JSON.stringify({ at: new Date().toISOString(), ...report }, null, 2) + '\n')
}
