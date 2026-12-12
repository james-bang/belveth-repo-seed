import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join, resolve } from 'node:path'
import { test } from 'node:test'
import { reportContext, writeReport } from './report.ts'

test('report publication replaces complete JSON and removes failed temporary writes', t => {
  const root = mkdtempSync(join(tmpdir(), 'seed-report-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const file = join(root, 'report.json')
  writeReport(file, { status: 'passed' })
  writeReport(file, { status: 'failed' })
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).status, 'failed')
  assert.deepEqual(readdirSync(root), ['report.json'])
  mkdirSync(join(root, 'conflict'))
  assert.throws(() => writeReport(join(root, 'conflict'), { status: 'passed' }))
  assert.deepEqual(readdirSync(root).sort(), ['conflict', 'report.json'])
})

test('CI accepts only the selected group report for the checked-out inputs', t => {
  const root = mkdtempSync(join(tmpdir(), 'seed-report-context-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const git = (...args: string[]) => execFileSync('git', [
    '-c', 'user.name=Acceptance', '-c', 'user.email=acceptance@invalid', ...args,
  ], { cwd: root, encoding: 'utf8' }).trim()
  git('init', '-qb', 'main')
  git('commit', '--allow-empty', '-qm', 'initial')
  const initial = git('rev-parse', 'HEAD')
  git('switch', '-qc', 'topic')
  git('commit', '--allow-empty', '-qm', 'topic change')
  const head = git('rev-parse', 'HEAD')
  git('switch', '-q', 'main')
  git('commit', '--allow-empty', '-qm', 'advance base')
  const base = git('rev-parse', 'HEAD')
  git('merge', '-q', '--no-edit', 'topic')
  const commit = git('rev-parse', 'HEAD')

  const ci = {
    GITHUB_ACTIONS: 'true', GITHUB_EVENT_NAME: 'pull_request', GITHUB_SHA: commit,
    GITHUB_RUN_ID: '123', GITHUB_RUN_ATTEMPT: '2', DSH_ARCHIVE_BASE_REF: base, SEED_PR_HEAD_SHA: head,
  }
  const { startedAt: localStarted, ...local } = reportContext(root, { ...ci, GITHUB_ACTIONS: undefined, DSH_ARCHIVE_BASE_REF: 'HEAD^1' })
  assert.ok(Number.isFinite(Date.parse(localStarted)))
  assert.deepEqual(local, { commit, dirty: false, base, prHead: null, runId: null, runAttempt: null })
  assert.equal(reportContext(root, {}).base, null)
  const source = reportContext(root, ci)
  assert.ok(Number.isFinite(Date.parse(source.startedAt)))
  assert.deepEqual(source, { startedAt: source.startedAt, commit, dirty: false, base, prHead: head, runId: '123', runAttempt: '2' })

  const file = join(root, '.artifacts/acceptance-docs.json')
  writeFileSync(join(root, '.git/info/exclude'), '.artifacts/\n')
  const verify = (env = ci, outcome = 'success') => spawnSync(process.execPath, [
    join(import.meta.dirname, 'check-report.ts'), 'docs', outcome,
  ], { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } })
  const missing = verify()
  assert.notEqual(missing.status, 0)
  assert.match(missing.stderr, /ENOENT/)
  const checks = ['build', 'test:docs'].map(name => ({ name, status: 'passed', exitCode: 0, skipped: 0 }))
  const report = { ...source, group: 'docs', status: 'passed', checks }
  writeReport(file, report)
  const accepted = verify()
  assert.equal(accepted.status, 0, accepted.stderr)
  for (const [env, rejection] of [
    [{ ...ci, SEED_PR_HEAD_SHA: initial }, /unexpected prHead/],
    [{ ...ci, DSH_ARCHIVE_BASE_REF: initial }, /unexpected base/],
    [{ ...ci, GITHUB_RUN_ID: '121' }, /unexpected runId/],
    [{ ...ci, GITHUB_RUN_ATTEMPT: '3' }, /unexpected runAttempt/],
    [{ ...ci, GITHUB_SHA: head }, /Checkout differs from GITHUB_SHA/],
    [{ ...ci, SEED_PR_HEAD_SHA: '' }, /Expected the pull request head SHA/],
  ] as const) {
    const result = verify(env)
    assert.notEqual(result.status, 0)
    assert.match(result.stderr, rejection)
  }
  for (const [changes, rejection] of [
    [{ group: 'package' }, /unexpected group/],
    [{ dirty: true }, /unexpected dirty/],
    [{ checks: [] }, /Missing check results/],
    [{ checks: checks.slice(0, 1) }, /Incorrect check selection/],
    [{ checks: [checks[0], { ...checks[1], exitCode: 1 }] }, /test:docs/],
    [{ status: 'uncovered' }, /unexpected status/],
  ] as const) {
    writeReport(file, { ...report, ...changes })
    const result = verify()
    assert.notEqual(result.status, 0)
    assert.match(result.stderr, rejection)
  }
  const failed = verify(ci, 'failure')
  assert.equal(failed.status, 0, failed.stderr)

  const push = { ...ci, GITHUB_EVENT_NAME: 'push', SEED_PR_HEAD_SHA: '' }
  writeReport(file, { ...report, ...reportContext(root, push) })
  const pushed = verify(push)
  assert.equal(pushed.status, 0, pushed.stderr)
  writeFileSync(join(root, 'untracked.txt'), 'changed during validation\n')
  const modified = verify(push)
  assert.notEqual(modified.status, 0)
  assert.match(modified.stderr, /Checkout is dirty after validation/)
})

for (const [entry, report, workspace] of [
  ['journeys.ts', 'journeys.json', 'directory'],
  ['package.ts', 'package-acceptance.json', 'directory'],
  ['adoption/acceptance.ts', 'adoption-acceptance.json', 'temporary'],
  ['adoption/notes-acceptance.ts', 'notes-acceptance.json', 'workspace'],
] as const) {
  const modes = entry === 'adoption/acceptance.ts' ? ['pack', 'materials', 'manifest']
    : entry.startsWith('adoption/') ? ['pack', 'materials'] : ['pack']
  for (const mode of modes) {
    test(entry + ' retains ' + mode + ' initialization failure and its report', t => {
      const root = mkdtempSync(join(tmpdir(), 'seed-initialization-'))
      t.after(() => rmSync(root, { recursive: true, force: true }))
      const acceptance = join(root, 'tests/acceptance')
      cpSync(import.meta.dirname, acceptance, { recursive: true })
      for (const directory of ['cli', 'modules']) symlinkSync(resolve(directory), join(root, directory), 'dir')
      symlinkSync(resolve(import.meta.dirname, '../helpers'), join(root, 'tests/helpers'), 'dir')
      symlinkSync(resolve(import.meta.dirname, '../../node_modules'), join(root, 'node_modules'), 'dir')
      writeFileSync(join(root, 'package.json'), '{"type":"module"}\n')
      for (const args of [['init', '-q'], ['-c', 'user.name=Acceptance', '-c', 'user.email=acceptance@invalid', 'commit', '--allow-empty', '-qm', 'baseline']]) {
        const git = spawnSync('git', args, { cwd: root, encoding: 'utf8' })
        assert.equal(git.status, 0, git.stderr)
      }
      if (mode === 'manifest') rmSync(join(acceptance, 'adoption/fixtures/materials.json'))
      const bin = join(root, 'bin')
      mkdirSync(bin)
      writeFileSync(join(bin, 'pnpm'), [
        '#!/usr/bin/env node',
        "import { writeFileSync } from 'node:fs';",
        "import { join } from 'node:path';",
        mode === 'pack' ? "console.error('packaging stopped'); process.exit(7);" : "writeFileSync(join(process.argv.at(-1), 'fixture.tgz'), 'fixture');",
      ].join('\n'), { mode: 0o755 })
      const result = spawnSync(process.execPath, ['--import', 'tsx', join(acceptance, entry)], {
        cwd: root, encoding: 'utf8',
        env: { ...process.env, DSH_ARCHIVE_BASE_REF: 'HEAD', PATH: bin + delimiter + process.env.PATH },
      })
      assert.notEqual(result.status, 0, result.stdout + result.stderr)
      const output = JSON.parse(readFileSync(join(root, '.artifacts', report), 'utf8'))
      t.after(() => rmSync(output[workspace], { recursive: true, force: true }))
      assert.equal(output.complete, false)
      if (mode === 'manifest') assert.equal(output.manifestHash, null)
      assert.match(output.commit, /^[0-9a-f]{40}$/)
      assert.ok(existsSync(output[workspace]), 'failed workspace must remain available')
      assert.match(result.stderr, /retained/)
    })
  }
}
