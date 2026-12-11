import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { test } from 'node:test'

// Isolate subprocess behavior without writing over the real acceptance report.
for (const [mode, expectedExit, expectedStatus] of [
  ['passed', 0, 'passed'], ['failed', 1, 'failed'], ['node-skipped', 2, 'uncovered'],
  ['vitest-skipped', 2, 'uncovered'], ['missing-summary', 2, 'uncovered'],
  ['partial-adoption', 2, 'uncovered'], ['docs', 0, 'passed'],
] as const) {
  test(`total-check runner reports ${mode}`, () => {
    const root = mkdtempSync(join(tmpdir(), 'seed-acceptance-runner-'))
    try {
      const entry = join(root, 'tests/acceptance')
      const bin = join(root, 'bin')
      mkdirSync(entry, { recursive: true })
      mkdirSync(bin)
      mkdirSync(join(entry, 'adoption'))
      for (const name of ['all.ts', 'report.ts']) copyFileSync(join(import.meta.dirname, name), join(entry, name))
      copyFileSync(join(import.meta.dirname, 'adoption/cases.ts'), join(entry, 'adoption/cases.ts'))
      for (const args of [['init', '-q'], ['-c', 'user.name=Acceptance', '-c', 'user.email=acceptance@invalid', 'commit', '--allow-empty', '-qm', 'baseline']]) {
        const git = spawnSync('git', args, { cwd: root, encoding: 'utf8' })
        assert.equal(git.status, 0, git.stderr)
      }
      writeFileSync(join(bin, 'pnpm'), `#!/usr/bin/env node
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { adoptionCaseIds } from '../tests/acceptance/adoption/cases.ts';
const mode = process.env.SEED_RUNNER_MODE;
const check = process.argv[3];
if (process.argv[2] === 'pack') writeFileSync(join(process.argv.at(-1), 'fixture.tgz'), 'mock');
if (check === 'test:tools' && mode !== 'missing-summary') {
  if (process.env.SEED_ACCEPTANCE_PREBUILT !== '1') process.exit(8);
  writeFileSync(process.env.SEED_TOOL_TEST_REPORT, JSON.stringify({
    node: { tests: 1, skipped: mode === 'node-skipped' ? 1 : 0, todo: 0 },
    vitest: { tests: 1, skipped: mode === 'vitest-skipped' ? 1 : 0, todo: 0 },
  }));
}
if (check === 'test:acceptance:adoption') {
  const requestedCases = mode === 'partial-adoption' ? adoptionCaseIds.slice(0, 1) : null;
  writeFileSync(process.env.SEED_ADOPTION_REPORT_PATH, JSON.stringify({
    complete: true, requestedCases, exercisedCases: requestedCases ?? adoptionCaseIds,
  }));
}
if (check === 'test:acceptance:package' && !existsSync(process.env.SEED_ACCEPTANCE_TARBALL)) process.exit(9);
if (check === 'lint' && mode === 'failed') process.exitCode = 1;
`, { mode: 0o755 })
      const result = spawnSync(process.execPath, [join(entry, 'all.ts'), ...(mode === 'docs' ? ['--group', 'docs'] : [])], {
        cwd: tmpdir(), encoding: 'utf8', env: { ...process.env, PATH: bin + delimiter + process.env.PATH, SEED_RUNNER_MODE: mode },
      })
      if (result.error) throw result.error
      assert.equal(result.status, expectedExit, result.stdout + result.stderr)
      const file = mode === 'docs' ? 'acceptance-docs.json' : 'acceptance.json'
      const report = JSON.parse(readFileSync(join(root, '.artifacts', file), 'utf8'))
      assert.equal(report.status, expectedStatus)
      assert.match(report.commit, /^[0-9a-f]{40}$/)
      assert.equal(report.dirty, true)
      assert.ok(report.startedAt <= report.at)
      if (mode === 'docs') {
        assert.deepEqual(report.checks.map((check: { name: string }) => check.name), ['build', 'test:docs'])
        return
      }
      assert.ok(report.checks.some((check: { name: string; status: string }) => check.name === 'test:acceptance:package' && check.status === 'passed'), 'later acceptance still runs after an earlier failure')
      const tools = report.checks.find((check: { name: string }) => check.name === 'test:tools')
      assert.equal(tools.skipped, mode === 'missing-summary' ? null : mode.endsWith('-skipped') ? 1 : 0)
      const adoption = report.checks.find((check: { name: string }) => check.name === 'test:acceptance:adoption')
      assert.equal(adoption.status, mode === 'partial-adoption' ? 'uncovered' : 'passed')
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
}
