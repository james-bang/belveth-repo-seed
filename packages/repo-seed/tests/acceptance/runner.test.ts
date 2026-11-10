import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { test } from 'node:test'

// Isolate subprocess behavior without writing over the real acceptance report.
for (const [mode, expectedExit, expectedStatus] of [
  ['passed', 0, 'passed'], ['failed', 1, 'failed'], ['skipped', 2, 'uncovered'], ['missing-summary', 2, 'uncovered'],
] as const) {
  test(`total-check runner reports ${mode}`, () => {
    const root = mkdtempSync(join(tmpdir(), 'seed-acceptance-runner-'))
    try {
      const entry = join(root, 'packages/repo-seed/tests/acceptance')
      const bin = join(root, 'bin')
      mkdirSync(entry, { recursive: true })
      mkdirSync(bin)
      copyFileSync(join(import.meta.dirname, 'all.mjs'), join(entry, 'all.mjs'))
      writeFileSync(join(bin, 'pnpm'), `#!/usr/bin/env node
if (process.argv[3] === 'test:tools' && process.env.SEED_RUNNER_MODE !== 'missing-summary') console.log('# skipped ' + (process.env.SEED_RUNNER_MODE === 'skipped' ? 1 : 0));
if (process.argv[3] === 'lint' && process.env.SEED_RUNNER_MODE === 'failed') process.exitCode = 1;
`, { mode: 0o755 })
      const result = spawnSync(process.execPath, [join(entry, 'all.mjs')], {
        cwd: tmpdir(), encoding: 'utf8', env: { ...process.env, PATH: bin + delimiter + process.env.PATH, SEED_RUNNER_MODE: mode },
      })
      if (result.error) throw result.error
      assert.equal(result.status, expectedExit, result.stdout + result.stderr)
      const report = JSON.parse(readFileSync(join(root, 'packages/repo-seed/.artifacts/acceptance.json'), 'utf8'))
      assert.equal(report.status, expectedStatus)
      assert.ok(report.checks.some((check: { name: string; status: string }) => check.name === 'test:acceptance:package' && check.status === 'passed'), 'later acceptance still runs after an earlier failure')
      const tools = report.checks.find((check: { name: string }) => check.name === 'test:tools')
      assert.equal(tools.skipped, mode === 'missing-summary' ? null : mode === 'skipped' ? 1 : 0)
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
}
