import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

/** Capture the source state before an acceptance run starts. */
export function reportContext(root: string) {
  return {
    startedAt: new Date().toISOString(),
    commit: execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    dirty: execFileSync('git', ['-C', root, 'status', '--porcelain=v1', '--untracked-files=normal'], { encoding: 'utf8' }).length > 0,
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
