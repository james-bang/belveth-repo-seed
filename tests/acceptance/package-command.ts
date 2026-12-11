import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'

export type PackageCommandResult = {
  label: string
  status: number | null
  output: string
  signal?: NodeJS.Signals | null
}

export function packageCommandRunner(env: NodeJS.ProcessEnv, results: PackageCommandResult[]) {
  return (label: string, cwd: string, command: [string, ...string[]], expected = 0, diagnostic?: string, environment = env): string => {
    const [file, ...args] = command
    const result = spawnSync(file, args, { cwd, env: environment, encoding: 'utf8' })
    if (result.error) throw result.error
    const output = result.stdout + result.stderr
    results.push({ label, status: result.status, output })
    assert.equal(result.status, expected, `${label}: ${output}`)
    if (diagnostic) assert.ok(output.includes(diagnostic), `${label}: ${output}`)
    return result.stdout
  }
}
