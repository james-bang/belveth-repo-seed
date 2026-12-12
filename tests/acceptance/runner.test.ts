import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join, resolve } from 'node:path'
import { test } from 'node:test'

const staticChecks = ['build', 'test:docs', 'lint']
const sourceChecks = ['test:module', 'test:integration']
const acceptanceGroups = {
  workspace: ['test:acceptance:workspace'],
  notes: ['test:acceptance:notes'],
  adoption: ['test:acceptance:adoption'],
  package: ['test:acceptance:package', 'test:journeys'],
  modules: ['test:acceptance:modules'],
}
const acceptanceChecks = Object.values(acceptanceGroups).flat()
const groupChecks: Record<string, string[]> = {
  docs: ['build', 'test:docs'],
  static: staticChecks,
  core: [...staticChecks, ...sourceChecks],
  acceptance: ['build', ...acceptanceChecks],
  ...acceptanceGroups,
  package: ['build', ...acceptanceGroups.package],
}

// Isolate subprocess behavior without writing over the real acceptance report.
for (const [mode, expectedExit, expectedStatus] of [
  ['passed', 0, 'passed'], ['failed', 1, 'failed'], ['node-skipped', 2, 'uncovered'],
  ['vitest-skipped', 2, 'uncovered'], ['todo', 2, 'uncovered'], ['missing-summary', 2, 'uncovered'],
  ['partial-adoption', 2, 'uncovered'],
  ...Object.keys(groupChecks).map(group => [group, 0, 'passed'] as const),
] as const) {
  test(`total-check runner reports ${mode}`, () => {
    const root = mkdtempSync(join(tmpdir(), 'seed-acceptance-runner-'))
    try {
      const entry = join(root, 'tests/acceptance')
      const bin = join(root, 'bin')
      mkdirSync(join(entry, 'adoption'), { recursive: true })
      mkdirSync(bin)
      for (const name of ['all.ts', 'groups.ts', 'report.ts', 'adoption/cases.ts']) copyFileSync(join(import.meta.dirname, name), join(entry, name))
      for (const args of [['init', '-q'], ['-c', 'user.name=Acceptance', '-c', 'user.email=acceptance@invalid', 'commit', '--allow-empty', '-qm', 'baseline']]) {
        const git = spawnSync('git', args, { cwd: root, encoding: 'utf8' })
        assert.equal(git.status, 0, git.stderr)
      }
      writeFileSync(join(bin, 'pnpm'), `#!/usr/bin/env node
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { adoptionCaseIds } from '../tests/acceptance/adoption/cases.ts';
const { SEED_RUNNER_MODE: mode, SEED_RUNNER_SHARED_PACK, SEED_ACCEPTANCE_TARBALL } = process.env;
const check = process.argv[3];
if (process.argv[2] === 'pack') writeFileSync(join(process.argv.at(-1), 'fixture.tgz'), 'mock');
if (check === 'test:module' || check === 'test:integration') {
  if (process.env.SEED_ACCEPTANCE_PREBUILT !== '1') process.exit(8);
  const isModule = check === 'test:module';
  if (isModule || mode !== 'missing-summary') writeFileSync(process.env.SEED_TOOL_TEST_REPORT, JSON.stringify({
    node: { tests: 1, skipped: isModule && mode === 'node-skipped' ? 1 : 0, todo: isModule && mode === 'todo' ? 1 : 0 },
    vitest: { tests: 1, skipped: !isModule && mode === 'vitest-skipped' ? 1 : 0, todo: !isModule && mode === 'todo' ? 1 : 0 },
  }));
}
if (check === 'test:acceptance:adoption') {
  const requestedCases = mode === 'partial-adoption' ? adoptionCaseIds.slice(0, 1) : null;
  writeFileSync(process.env.SEED_ADOPTION_REPORT_PATH, JSON.stringify({
    complete: true, requestedCases, exercisedCases: requestedCases ?? adoptionCaseIds,
  }));
}
if (['test:acceptance:notes', 'test:acceptance:adoption', 'test:acceptance:package', 'test:journeys'].includes(check)) {
  if (SEED_RUNNER_SHARED_PACK === '1' && !existsSync(SEED_ACCEPTANCE_TARBALL)) process.exit(9);
}
if (check === 'lint' && mode === 'failed') process.exitCode = 1;
`, { mode: 0o755 })
      const group = Object.hasOwn(groupChecks, mode) ? mode : undefined
      const expectedChecks = group ? groupChecks[group] : [...staticChecks, ...sourceChecks, ...acceptanceChecks]
      const sharedPack = !group || group === 'acceptance' || group === 'package'
      const result = spawnSync(process.execPath, [join(entry, 'all.ts'), ...(group ? ['--group', group] : [])], {
        cwd: tmpdir(), encoding: 'utf8',
        env: { ...process.env, DSH_ARCHIVE_BASE_REF: 'HEAD', PATH: bin + delimiter + process.env.PATH, SEED_RUNNER_MODE: mode, SEED_RUNNER_SHARED_PACK: sharedPack ? '1' : '0' },
      })
      if (result.error) throw result.error
      assert.equal(result.status, expectedExit, result.stdout + result.stderr)
      const file = group ? `acceptance-${group}.json` : 'acceptance.json'
      const report = JSON.parse(readFileSync(join(root, '.artifacts', file), 'utf8'))
      assert.equal(report.status, expectedStatus)
      assert.match(report.commit, /^[0-9a-f]{40}$/)
      assert.equal(report.dirty, true)
      assert.ok(report.startedAt <= report.at)
      assert.equal(report.base, report.commit)
      if (sharedPack) assert.match(report.tarballSha256, /^[a-f0-9]{64}$/)
      assert.deepEqual(report.checks.map((check: { name: string }) => check.name), expectedChecks)
      const invoked = [...result.stdout.matchAll(/^Running (.+)$/gm)].map(match => match[1])
      assert.deepEqual(invoked.toSorted(), [...expectedChecks, ...(sharedPack ? ['pack'] : [])].toSorted())
      if (group) return

      const checks = new Map<string, { status: string; skipped: number | null }>(
        report.checks.map((check: { name: string }) => [check.name, check]),
      )
      assert.equal(checks.get('test:acceptance:package')?.status, 'passed', 'later acceptance still runs after an earlier failure')
      assert.equal(checks.get('test:module')?.skipped, mode === 'node-skipped' || mode === 'todo' ? 1 : 0)
      assert.equal(checks.get('test:integration')?.skipped, mode === 'missing-summary' ? null : mode === 'vitest-skipped' || mode === 'todo' ? 1 : 0)
      assert.equal(checks.get('test:acceptance:adoption')?.status, mode === 'partial-adoption' ? 'uncovered' : 'passed')
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
}

for (const scope of ['module', 'integration', 'both'] as const) {
  test(`source runner builds once and isolates Node and Vitest files for ${scope}`, () => {
    const root = mkdtempSync(join(tmpdir(), 'seed-source-runner-'))
    try {
      const bin = join(root, 'bin')
      const repo = resolve(import.meta.dirname, '../..')
      mkdirSync(bin)
      symlinkSync(join(repo, 'node_modules'), join(root, 'node_modules'), 'junction')
      copyFileSync(join(repo, 'vitest.config.ts'), join(root, 'vitest.config.ts'))
      for (const [owner, path] of [['module', 'modules/sample/tests'], ['integration', 'tests']] as const) {
        const directory = join(root, path)
        mkdirSync(directory, { recursive: true })
        const body = `test('${owner}', () => {
          if (!['${owner}', 'both'].includes(process.env.SEED_RUNNER_SCOPE)) throw new Error('ran a test outside its scope');
        });\n`
        writeFileSync(join(directory, 'fixture.test.ts'), `import { test } from 'node:test';\n${body}`)
        writeFileSync(join(directory, 'fixture.spec.ts'), `import { test } from 'vitest';\n${body}`)
      }
      writeFileSync(join(bin, 'pnpm'), `#!/usr/bin/env node
import { appendFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const [, , command, script, ...args] = process.argv;
if (command !== 'run') process.exit(8);
if (script === 'build') appendFileSync('build.log', 'build\\n');
else if (script === 'test:domains') {
  const child = spawnSync(process.execPath, ['node_modules/vitest/vitest.mjs', 'run', ...args], { stdio: 'inherit' });
  if (child.error) throw child.error;
  process.exitCode = child.status ?? 1;
} else process.exitCode = 8;
`, { mode: 0o755 })
      const reportPath = join(root, 'summary.json')
      const env = { ...process.env }
      delete env.NODE_TEST_CONTEXT
      const result = spawnSync(process.execPath, [join(import.meta.dirname, 'tools.ts'), ...(scope === 'both' ? [] : [scope])], {
        cwd: root, encoding: 'utf8',
        env: {
          ...env,
          PATH: bin + delimiter + process.env.PATH,
          SEED_ACCEPTANCE_PREBUILT: '',
          SEED_RUNNER_SCOPE: scope,
          SEED_TOOL_TEST_REPORT: reportPath,
          SEED_TOOL_TEST_CONCURRENCY: '1',
        },
      })
      if (result.error) throw result.error
      assert.equal(result.status, 0, result.stdout + result.stderr)
      assert.equal(readFileSync(join(root, 'build.log'), 'utf8'), 'build\n')
      const { node, vitest } = JSON.parse(readFileSync(reportPath, 'utf8'))
      const counts = { tests: scope === 'both' ? 2 : 1, skipped: 0, todo: 0 }
      assert.deepEqual(node, counts, result.stdout + result.stderr)
      assert.deepEqual(vitest, counts)
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
}
