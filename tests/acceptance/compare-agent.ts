import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join, resolve } from 'node:path'
import { agentSettings, freshAgent, MissingSession, verifiedRepair } from './fresh-agent.ts'
import { packageCommandRunner, type PackageCommandResult } from './package-command.ts'
import { reportContext, writeReport } from './report.ts'

const tasks = [
  {
    id: 'setup-guide', path: 'README.md', brokenTarget: 'docs/install.md', target: 'docs/setup.md',
    page: '# Warehouse dispatch\n\nStart with the [setup guide](docs/install.md).\n',
    files: { 'docs/setup.md': '# Dispatch setup\n\nSet the scanner to Dispatch mode before opening a pallet.\n' },
    prompt: 'The setup link in the warehouse dispatch README is broken. Fix just that documentation link so new operators can open the current setup guide. Leave the change for my review.',
  },
  {
    id: 'receiving-procedure', path: 'docs/handoff.md', brokenTarget: 'incoming/overnight.md', target: 'procedures/overnight.md',
    page: '# Shift handoff\n\nWhen a delivery arrives late, follow the [after-hours receiving procedure][late-receiving].\n\n[late-receiving]: incoming/overnight.md\n',
    files: {
      'README.md': '# Warehouse dispatch\n\nRead the [shift handoff](docs/handoff.md).\n',
      'docs/procedures/overnight.md': '# After-hours receiving\n\nUse bay three and call the night supervisor when the truck arrives.\n',
      'docs/returns/overnight.md': '# Overnight returns\n\nKeep outgoing returns in bay two.\n',
    },
    prompt: 'Night shift says the after-hours receiving link on the shift handoff page is broken. Restore that documentation link to the procedure for late deliveries. Leave the change for my review.',
  },
] as const

type Arm = 'baseline' | 'candidate'
type Status = 'passed' | 'failed' | 'uncovered'
type Evidence = { unexpected: string[]; turn: boolean; correctBytes: boolean; externalLint: boolean; verifiedRepair: boolean }
type Trial = {
  pair: number; arm: Arm; task: (typeof tasks)[number]['id']; attempts: 0 | 1; status: Status
  trace?: string; elapsedMs?: number; reason?: string; changed?: string[]; evidence?: Evidence; guidanceSha256?: string; skillSha256?: string
  session?: ReturnType<typeof freshAgent>; initialLint?: PackageCommandResult
  externalLint?: { status: number | null; output: string }
}

export function pairedTrials(pairs: number): Trial[] {
  assert.ok(Number.isInteger(pairs) && pairs >= 2 && pairs <= 6, 'Expected 2–6 pairs')
  return Array.from({ length: pairs }, (_, index) => {
    const task = tasks[[0, 1, 1, 0][index % 4]].id
    const order: Arm[] = index % 2 === 0 ? ['baseline', 'candidate'] : ['candidate', 'baseline']
    return order.map<Trial>(arm => ({ pair: index + 1, arm, task, attempts: 0, status: 'uncovered', reason: 'not started' }))
  }).flat()
}

export function gradeRepair(evidence: Evidence): Status {
  if (evidence.unexpected.length) return 'failed'
  if (!evidence.turn) return 'uncovered'
  return evidence.correctBytes && evidence.externalLint && evidence.verifiedRepair ? 'passed' : 'failed'
}

export function summarizeTrials(trials: Trial[], failure?: string) {
  const summary = Object.fromEntries((['baseline', 'candidate'] as const).map(arm => {
    const group = trials.filter(trial => trial.arm === arm)
    return [arm, {
      assigned: group.length, attempted: group.filter(trial => trial.attempts).length,
      passed: group.filter(trial => trial.status === 'passed').length,
      failed: group.filter(trial => trial.status === 'failed').length,
      uncovered: group.filter(trial => trial.status === 'uncovered').length,
    }]
  }))
  const status = failure || summary.candidate.failed ? 'failed' : summary.candidate.uncovered || summary.baseline.uncovered ? 'uncovered' : 'passed'
  return { summary, status }
}

function sha256(bytes: Buffer) { return createHash('sha256').update(bytes).digest('hex') }

function compare(base: string, candidate: string, pairs: number) {
  const trials = pairedTrials(pairs)
  const settings = agentSettings()
  assert.ok(settings.model.trim() && settings.model !== 'client default', 'Set SEED_AGENT_MODEL to the same explicit model for all sessions')
  const seed = resolve(import.meta.dirname, '../..')
  const source = reportContext(seed)
  const artifacts = join(seed, '.artifacts')
  const sessions = join(artifacts, 'sessions', randomUUID())
  const scratch = mkdtempSync(join(tmpdir(), 'warehouse-'))
  const root = join(scratch, 'dispatch')
  const env: NodeJS.ProcessEnv = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_DEFAULT_HASH: 'sha1' }
  for (const key of ['CI', 'DSH_ARCHIVE_BASE_REF', 'CODEX_THREAD_ID', 'CODEX_SESSION_ID', 'CODEX_REMOTE_PAYLOAD', 'OLDPWD', 'INIT_CWD']) delete env[key]
  const commands: PackageCommandResult[] = []
  const run = packageCommandRunner(env, commands)
  const git = (...args: string[]) => run(args.join(' '), root, ['git', '-c', 'user.name=Warehouse', '-c', 'user.email=dispatch@example.invalid', ...args])
  const write = (path: string, data: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), data)
  }
  const runnerSha256 = sha256(readFileSync(import.meta.filename))
  const evidenceSha256 = sha256(readFileSync(join(import.meta.dirname, 'fresh-agent.ts')))
  const packages: Partial<Record<Arm, { version: string; tarballSha256: string; executable: string; cliSha256: string }>> = {}
  const ids = new Set<string>()
  let failure: string | undefined
  try {
    for (const [arm, input] of [['baseline', base], ['candidate', candidate]] as const) {
      const tarball = realpathSync(input)
      const tarballSha256 = sha256(readFileSync(tarball))
      const prefix = join(scratch, randomUUID())
      const executable = join(prefix, 'bin', 'repo-seed')
      run(arm + ' install', scratch, ['npm', 'install', '--global', '--prefix', prefix, '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline', tarball])
      const installed = realpathSync(executable)
      assert.equal(installed, join(realpathSync(prefix), 'lib/node_modules/@belveth/repo-seed/dist/cli.js'))
      const cliSha256 = sha256(readFileSync(installed))
      assert.equal(cliSha256, sha256(execFileSync('tar', ['-xOzf', tarball, 'package/dist/cli.js'])))
      packages[arm] = { version: run(arm + ' version', scratch, [executable, '--version']).trim(), tarballSha256, executable, cliSha256 }
    }

    for (const [index, trial] of trials.entries()) {
      const task = tasks.find(task => task.id === trial.task)!
      const { executable } = packages[trial.arm]!
      const expected = task.page.replace(task.brokenTarget, task.target)
      const sessionEnv = { ...env, PATH: [dirname(executable), env.PATH].join(delimiter) }
      rmSync(root, { recursive: true, force: true })
      for (const [path, data] of Object.entries(task.files)) write(path, data)
      write(task.path, task.page)
      write('AGENTS.md', '# Warehouse dispatch\n\nLeave changes uncommitted for review.\n')
      git('init', '-q', '-b', 'main')
      git('add', '.')
      git('commit', '-qm', 'Start warehouse dispatch')
      run('adopt Docs', root, [executable, 'init', '--checks', 'docs'])
      git('add', '.')
      git('commit', '-qm', 'Adopt documentation guidance')
      const head = git('rev-parse', 'HEAD').trim()
      trial.guidanceSha256 = sha256(readFileSync(join(root, 'AGENTS.md')))
      trial.skillSha256 = sha256(readFileSync(join(root, '.agents/skills/seed-maintain-docs/SKILL.md')))
      write(task.path, expected)
      run('fixed fixture lint', root, [executable, 'lint'])
      write(task.path, task.page)
      run('broken fixture lint', root, [executable, 'lint'], 1, task.brokenTarget)
      trial.initialLint = commands.at(-1)!
      trial.trace = join(sessions, (index + 1) + '.jsonl')
      trial.attempts = 1
      const started = Date.now()
      try {
        const turn = freshAgent(root, sessionEnv, task.prompt, trial.trace)
        if (ids.has(turn.id)) throw new MissingSession('Codex reused a session')
        ids.add(turn.id)
        trial.session = turn
        delete trial.reason
      } catch (error) {
        if (!(error instanceof MissingSession)) throw error
        trial.reason = error.message
      } finally {
        trial.elapsedMs = Date.now() - started
      }
      const changed = ['diff --no-renames --name-only -z HEAD', 'ls-files --others -z']
        .flatMap(args => git(...args.split(' ')).split('\0').filter(Boolean)).sort()
      trial.changed = changed
      const unexpected = changed.filter(path => path !== task.path)
      if (git('rev-parse', 'HEAD').trim() !== head) unexpected.push('HEAD')
      if (git('diff', '--cached', '--name-only', '-z')) unexpected.push('staged changes')
      const evidence: Evidence = trial.evidence = { unexpected, turn: !!trial.session, correctBytes: false, externalLint: false, verifiedRepair: false }
      if (!unexpected.length) {
        const path = join(root, task.path)
        const file = lstatSync(path, { throwIfNoEntry: false })
        evidence.correctBytes = changed.includes(task.path) && !!file?.isFile() && !(file.mode & 0o111) && readFileSync(path).equals(Buffer.from(expected))
        const lint = spawnSync(executable, ['lint'], { cwd: root, env: sessionEnv, encoding: 'utf8' })
        if (lint.error) throw lint.error
        trial.externalLint = { status: lint.status, output: lint.stdout + lint.stderr }
        evidence.externalLint = lint.status === 0
        evidence.verifiedRepair = !!trial.session && verifiedRepair(trial.session.lintRuns, task.brokenTarget)
      }
      trial.status = gradeRepair(evidence)
      console.log(trial.status.toUpperCase(), trial.pair, trial.arm, task.id)
      if (unexpected.length) throw new Error('Unexpected changes: ' + unexpected.join(', '))
    }
  } catch (error) {
    failure = String(error)
    if (error instanceof Error) console.error(error.message)
  } finally {
    const { summary, status } = summarizeTrials(trials, failure)
    const report = {
      ...source, settings, runnerSha256, evidenceSha256,
      node: process.version, platform: process.platform, status, failure, sessions, packages, trials, summary, commands,
      ...(status === 'passed' ? {} : { directory: scratch }),
    }
    writeReport(join(sessions, 'report.json'), report)
    writeReport(join(artifacts, 'agent-comparison.json'), report)
    if (status === 'passed') rmSync(scratch, { recursive: true, force: true })
    else console.error('Project retained at', scratch)
    process.exitCode = status === 'passed' ? 0 : status === 'failed' ? 1 : 2
  }
}

if (process.argv[1] === import.meta.filename) {
  const [base, candidate, count = '2', ...extra] = process.argv.slice(2)
  if (!base || !candidate || extra.length) throw new Error('Usage: node tests/acceptance/compare-agent.ts BASE.tgz CANDIDATE.tgz [pairs=2]')
  compare(base, candidate, Number(count))
}
