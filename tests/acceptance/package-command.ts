import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export type PackageCommandResult = {
  label: string
  status: number | null
  output: string
  signal?: NodeJS.Signals | null
}

export function captureCommand(cwd: string, env: NodeJS.ProcessEnv, [file, ...args]: [string, ...string[]]) {
  const dir = mkdtempSync(join(tmpdir(), 'seed-output-'))
  const stdout = join(dir, 'stdout')
  const stderr = join(dir, 'stderr')
  let out: number | undefined
  let err: number | undefined
  try {
    out = openSync(stdout, 'wx', 0o600)
    err = openSync(stderr, 'wx', 0o600)
    const result = spawnSync(file, args, { cwd, env, stdio: ['ignore', out, err] })
    if (result.error) throw result.error
    return { status: result.status, stdout: readFileSync(stdout, 'utf8'), stderr: readFileSync(stderr, 'utf8') }
  } finally {
    if (out !== undefined) closeSync(out)
    if (err !== undefined) closeSync(err)
    rmSync(dir, { recursive: true })
  }
}

export function packageCommandRunner(env: NodeJS.ProcessEnv, results: PackageCommandResult[]) {
  return (label: string, cwd: string, command: [string, ...string[]], expected = 0, diagnostic?: string, environment = env): string => {
    const result = captureCommand(cwd, environment, command)
    const output = result.stdout + result.stderr
    results.push({ label, status: result.status, output })
    assert.equal(result.status, expected, `${label}: ${output}`)
    if (diagnostic) assert.ok(output.includes(diagnostic), `${label}: ${output}`)
    return result.stdout
  }
}
