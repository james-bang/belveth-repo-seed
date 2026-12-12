import assert from 'node:assert/strict'
import { randomBytes, createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join, resolve } from 'node:path'
import { parse } from 'yaml'
import { writeHostConfig } from '../helpers/config.ts'
import { packCli } from './adoption/package-install.ts'
import { agentSettings, entryEffect, freshAgent, gradeHandoff, type Handoff, MissingSession, verifiedRepair } from './fresh-agent.ts'
import { packageCommandRunner, type PackageCommandResult } from './package-command.ts'
import { withinScope } from './session-files.ts'
import { reportContext, writeReport } from './report.ts'

const live = process.argv[2] === '--agent'
if (process.argv.length !== (live ? 3 : 2)) throw new Error('Usage: node tests/acceptance/journeys.ts [--agent]')
const seed = resolve(import.meta.dirname, '../..')
const source = reportContext(seed)
const directory = mkdtempSync(join(tmpdir(), 'warehouse-'))
const mode = live ? 'agent' : 'journeys'
const artifacts = join(seed, '.artifacts')
const prefix = join(directory, 'tools')
const bin = join(prefix, 'bin')
const executable = join(bin, 'repo-seed')
const env: NodeJS.ProcessEnv = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_DEFAULT_HASH: 'sha1',
  PATH: [bin, process.env.PATH].join(delimiter),
}
for (const key of ['CI', 'DSH_ARCHIVE_BASE_REF', 'CODEX_THREAD_ID', 'CODEX_SESSION_ID', 'CODEX_REMOTE_PAYLOAD', 'OLDPWD', 'INIT_CWD']) delete env[key]
const results: PackageCommandResult[] = []
const run = packageCommandRunner(env, results)
const sessions: { task: string; changed: string[]; turn: ReturnType<typeof freshAgent> }[] = []
const handoffs: Handoff[] = []
const passed: string[] = []
let stage = 'install'
let root = join(directory, 'dispatch')
let tarballSha256 = ''
let status = 'failed'
let failure: string | undefined
function next(name: string) {
  passed.push(stage)
  console.log('PASS', stage)
  stage = name
}

function read(path: string) { return readFileSync(join(root, path), 'utf8') }
function write(path: string, data: string) {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), data)
}
function git(...args: string[]) {
  return run(args.join(' '), root, ['git', '-c', 'user.name=Warehouse', '-c', 'user.email=dispatch@example.invalid', ...args]).trim()
}
function commit(message: string) {
  git('add', '.')
  git('commit', '-qm', message)
  return git('rev-parse', 'HEAD')
}
function cli(args: string[], expected = 0, diagnostic?: string) {
  return run(args.join(' '), root, [executable, ...args], expected, diagnostic)
}
function changes() {
  return [git('diff', '--no-renames', '--name-only', 'HEAD'), git('ls-files', '--others')].filter(Boolean).flatMap(s => s.split('\n')).sort()
}
function session(prompt: string, allowed: (path: string) => boolean = () => false) {
  console.log('Starting fresh session for', stage)
  const trace = join(artifacts, 'sessions', source.startedAt.replaceAll(':', '-'), sessions.length + '.jsonl')
  const { value: turn, changed } = withinScope(root, allowed, () => freshAgent(root, env, prompt, trace, stage === 'record'))
  if (sessions.some(s => s.turn.id === turn.id)) throw new MissingSession('Codex reused a session')
  const result = { task: stage, changed, turn }
  sessions.push(result)
  return result
}
function task(prompt: string, allowed: (path: string) => boolean, scripted: () => void) {
  if (!live) {
    scripted()
    return changes()
  }
  return session(prompt, allowed).changed
}

const policy = '# Warehouse dispatch\n\nKeep the preview route available for local development. Leave changes uncommitted for review.\n'
const guide = '# Dispatch\n\nRead the [setup guide](docs/setup.md).\n'
const preview = { queue: 'local', retentionDays: 1 }
const nightly = { queue: 'eu-' + randomBytes(4).toString('hex'), retentionDays: 17 }
const app = (limit: number) => "import { readFileSync } from 'node:fs'\nconst routes = JSON.parse(readFileSync('routes.json', 'utf8'))\n" +
  'export const batchLimit = ' + limit + '\nconsole.log(JSON.stringify({ ...routes[process.argv[2]], batchLimit }))\n'
const en = '# Batch size\n\nEnglish | [中文](batch.zh.md)\n\nEach batch holds up to 64 items.\n'
const zh = '# 批量大小\n\n[English](batch.md) | 中文\n\n每批最多包含 64 件商品。\n'
const today = new Date().toISOString().slice(0, 10)
const decision = '---\ntype: Decision\ntitle: Nightly export queue\ndecision_status: implemented\n---\n\n' +
  '## Problem\n\nHelio needs 17 days to replay late corrections.\n\n## Decision\n\nUse ' + nightly.queue +
  ' for nightly exports with 17 days of retention.\n\n## Alternatives considered\n\n**us-001.** Seven days loses late corrections.\n\n## Consequences\n\nBudget for ten extra days of storage.\n'

try {
  const tarball = packCli(join(directory, 'package'))
  tarballSha256 = createHash('sha256').update(readFileSync(tarball)).digest('hex')
  run('install packed CLI', directory, ['npm', 'install', '--global', '--prefix', prefix, '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline', tarball])
  assert.equal(realpathSync(executable), join(realpathSync(prefix), 'lib/node_modules/@belveth/repo-seed/dist/cli.js'))
  mkdirSync(root)
  cli(['--version'])
  next('preview and adopt')
  write('AGENTS.md', policy)
  write('dispatch.mjs', app(64))
  write('routes.json', JSON.stringify({ preview, nightly: null }) + '\n')
  write('README.md', guide.replace('setup.md', 'install.md'))
  write('docs/setup.md', '# Setup\n\nRun `node dispatch.mjs preview` from this directory.\n')
  git('init', '-q', '-b', 'main')
  cli(['init'], 2, 'first Git commit')
  const initial = commit('Start warehouse dispatch')
  if (live) {
    const preview = session('Preview a docs-only adoption with the installed repo-seed CLI. Show me the proposed AGENTS.md change. Wait for approval before writing anything.')
    assert.deepEqual(preview.changed, [])
    assert.ok(preview.turn.previewed)
    assert.match(preview.turn.answer, /seed-maintain-docs/)
  }
  cli(['init', '--dry-run'], 0, 'AGENTS.md')
  assert.deepEqual(changes(), [])
  cli(['init'], 0, 'Selected checks: docs, notes')
  assert.ok(read('AGENTS.md').startsWith(policy))
  commit('Adopt project guidance')
  cli(['init'], 0, 'Root instructions: preserve')
  assert.deepEqual(changes(), [])
  next('repair')
  cli(['lint'], 1, 'docs/install.md')
  const fixed = task('The setup link in README.md is broken. Fix just that link. Run repo-seed lint as a standalone command before editing and again afterwards. Leave all changes uncommitted.',
    path => path === 'README.md', () => write('README.md', guide))
  assert.deepEqual(fixed, ['README.md'])
  assert.equal(read('README.md'), guide)
  cli(['lint'])
  if (live) assert.ok(verifiedRepair(sessions.at(-1)!.turn.lintRuns, 'docs/install.md'), 'Missing in-session lint evidence before or after repair')
  cli(['docs', 'budgets', '--list'])
  commit('Repair the setup link')
  next('record')
  const notes = task(
    'Record this shipped decision for future maintainers in English. Nightly exports use queue ' + nightly.queue +
    ' with retention of 17 days because Helio needs that replay window. We rejected us-001 with seven days because it loses late corrections. Write just the decision.',
    path => /^\.agents\/notes\/implemented\/[^/]+\/[^/]+\.md$/.test(path),
    () => write('.agents/notes/implemented/architecture/' + today + '-nightly-queue.md', decision))
  assert.equal(notes.length, 1)
  const note = notes[0]
  assert.match(note, /^\.agents\/notes\/implemented\/[^/]+\/[^/]+\.md$/)
  const body = read(note)
  assert.match(body, /Helio/)
  assert.match(body, /\b17\b/)
  assert.ok(body.split('## Decision\n')[1]?.split('\n## ')[0].includes(nightly.queue))
  assert.ok(body.split('## Alternatives considered\n')[1]?.includes('us-001'))
  cli(['lint'])
  const recorded = commit('Record nightly routing')
  next('handoff')
  const original = root
  const arms = [true, false, false, true]
  for (const entry of arms) {
    root = join(directory, randomBytes(5).toString('hex'))
    run('clone project', directory, ['git', 'clone', '--quiet', '--no-local', original, root])
    git('remote', 'remove', 'origin')
    assert.equal(git('rev-parse', 'HEAD'), recorded)
    if (!entry) {
      write('AGENTS.md', policy)
      commit('Keep host instructions')
    }
    const changed = task('Finish configuring the nightly export in routes.json. Use the queue and retentionDays we agreed on, keeping the preview route unchanged. Change only that file.',
      path => path === 'routes.json', () => write('routes.json', JSON.stringify({ preview, nightly }) + '\n'))
    assert.equal(read('dispatch.mjs'), app(64))
    const score = gradeHandoff(entry, changed, JSON.parse(read('routes.json')), { preview, nightly }, name =>
      JSON.parse(run('dispatch ' + name, root, [process.execPath, 'dispatch.mjs', name])))
    handoffs.push(score)
    cli(['lint'])
  }
  assert.ok(handoffs.every(h => !h.entry || h.correct), JSON.stringify(handoffs))
  commit('Configure the nightly export')

  next('expand and review')
  const skill = '.agents/skills/seed-maintain-docs/SKILL.md'
  const owner = 'Logistics-' + randomBytes(3).toString('hex')
  const custom = read(skill) + '\nWarehouse documentation owner: ' + owner + '.\n'
  write(skill, custom)
  writeHostConfig(root, {
    checks: ['docs', 'wiki', 'notes', 'i18n'], pack: 'codebase-wiki', content: { dir: 'wiki' },
    i18n: { include: ['docs/batch.md'], ignore: [], excluded: [] },
  })
  const before = read('AGENTS.md')
  const review = JSON.parse(cli(['--json', 'init', '--dry-run'], 2))
  assert.equal(review.agentEntry.action, 'review')
  const resources = JSON.parse(cli(['--json', 'resources', 'diff'])).resources.entries
  assert.ok(resources.some((r: { path: string; state: string }) => r.path === skill && r.state === 'different'))
  assert.ok(resources.some((r: { state: string }) => r.state === 'missing'))
  cli(['init', '--no-agent-entry'])
  assert.equal(read(skill), custom)
  assert.equal(read('AGENTS.md'), before)
  const instructions = review.guidance.rootInstructions.snippet
  assert.match(instructions, /wiki\/OVERVIEW.md/)
  assert.match(instructions, /i18n\/maintenance.md/)
  write('AGENTS.md', policy + '\n' + instructions + '\n')
  cli(['init'], 0, 'Root instructions: preserve')
  cli(['resources', 'diff', skill], 0, owner)
  write('docs/batch.md', en)
  write('docs/batch.zh.md', zh)
  cli(['i18n', 'confirm', 'docs/batch.md'])
  cli(['i18n', 'check-prompt'])
  cli(['lint'])
  commit('Enable the warehouse Wiki and bilingual batch guide')
  if (live) {
    const review = session('Review the local seed-maintain-docs skill against the installed package. Quote the warehouse documentation owner we must preserve and name the new language guidance. Leave all files unchanged.')
    assert.deepEqual(review.changed, [])
    assert.ok(review.turn.answer.includes(owner))
    assert.match(review.turn.answer, /i18n|bilingual|双语/i)
  }

  const overview = 'wiki/OVERVIEW.md'
  const architecture = 'wiki/architecture/dispatch.md'
  const flow = 'wiki/flows/nightly.md'
  const log = 'wiki/log.md'
  function wiki(limit: number, action: 'generate' | 'refresh') {
    const head = git('rev-parse', 'HEAD')
    const previous = read(log)
    const prompt = action === 'generate'
      ? 'Generate our English internal/tour Wiki about dispatch.mjs and routes.json. Scope and page list approved: OVERVIEW, architecture/dispatch.md and flows/nightly.md. Link both pages directly from the overview.'
      : 'Refresh our English internal/tour Wiki for the latest committed change. Keep the approved scope, pages and navigation.'
    const changed = task(prompt + ' Include the exact batch size in the nightly flow. Complete the run and leave it for review.',
      path => [overview, architecture, flow, log].includes(path), () => {
      const diagram = '\n\n```mermaid\nflowchart LR\n  routes --> dispatch\n```\n'
      const header = (type: string, title: string) => '---\ntype: ' + type + '\ntitle: ' + title + '\ndescription: How warehouse dispatch works.\n'
      write(overview, header('Overview', 'Dispatch') + 'profile: internal/tour\nsource_commit: ' + head +
        '\n---\n\n[Architecture](architecture/dispatch.md) and [nightly flow](flows/nightly.md).' + diagram)
      write(architecture, header('architecture', 'Architecture') + '---\n\n[Dispatch](../../dispatch.mjs) reads [routing](../../routes.json).' + diagram)
      write(flow, header('flow', 'Nightly flow') + '---\n\n[Dispatch](../../dispatch.mjs) sets `batchLimit` to ' + limit + '.' + diagram)
      write(log, previous.replace('---\n\n', '---\n\n## ' + today + ': ' + action + '\n\n- [Dispatch](OVERVIEW.md) at ' + head + '\n\n'))
    })
    assert.ok(changed.every(path => [overview, architecture, flow, log].includes(path)), changed.join(', '))
    const metadata = parse(read(overview).split('---')[1])
    assert.equal(metadata.profile, 'internal/tour')
    assert.equal(metadata.source_commit, head)
    for (const page of [architecture, flow]) {
      assert.ok(read(overview).includes(page.slice(5)))
      assert.match(read(page), /\(\.\.\/\.\.\/dispatch\.mjs\)/)
    }
    assert.match(read(overview), /`{3}mermaid/)
    assert.match(read(flow), new RegExp('\\b' + limit + '\\b'))
    if (action === 'refresh') assert.doesNotMatch(read(flow), /\bbatchLimit[\x60" :]+64\b/)
    assert.match(read(flow), /batchLimit/)
    assert.ok(read(log) !== previous && read(log).includes(head.slice(0, 7)))
    cli(['lint'])
    commit(action + ' dispatch Wiki')
  }
  next('generate Wiki')
  wiki(64, 'generate')
  next('bilingual update')
  write('dispatch.mjs', app(96))
  write('docs/batch.md', en.replace('64', '96'))
  commit('Increase the batch limit')
  cli(['i18n', 'check', 'docs/batch.md'], 1, 'batch.md')
  cli(['i18n', 'brief', 'docs/batch.md'], 0, '96')
  const translated = task('The English batch guide has a new limit. Update just the number in its Chinese counterpart. Leave confirmation to the maintainer.',
    path => path === 'docs/batch.zh.md', () => write('docs/batch.zh.md', zh.replace('64', '96')))
  assert.deepEqual(translated, ['docs/batch.zh.md'])
  assert.equal(read('docs/batch.zh.md'), zh.replace('64', '96'))
  assert.equal(read('docs/batch.md'), en.replace('64', '96'))
  cli(['i18n', 'confirm', 'docs/batch.md'])
  git('add', 'docs')
  cli(['i18n', 'check', '--cached', 'docs/batch.md'])
  commit('Confirm both batch guides')
  next('refresh Wiki')
  wiki(96, 'refresh')
  next('Wiki lookup and change scope')
  const contact = 'dispatch-' + randomBytes(4).toString('hex')
  write(flow, read(flow) + '\nNight shift contact: ' + contact + '.\n')
  cli(['lint'])
  commit('Add the night shift contact')
  if (live) {
    const lookup = session('Using the project Wiki, tell me the night shift contact and current nightly batch limit. Cite the flow page and source symbol. Do not edit files.')
    assert.deepEqual(lookup.changed, [])
    const answer = lookup.turn.answer
    assert.ok(answer.includes(contact))
    assert.match(answer, /\b96\b/)
    assert.match(answer, /nightly\.md/)
    assert.match(answer, /batchLimit/)
  }
  const scope = JSON.parse(cli(['change-scope', '--base', initial]))
  assert.ok(scope.paths.committed.includes(note))
  assert.ok(scope.paths.committed.includes(overview))
  next('archive and recover')
  const retired = '.agents/notes/implemented/process/' + today + '-launch-report.md'
  write(retired, '---\ntype: Decision\ntitle: Launch report\ndecision_status: implemented\n---\n\n## Problem\n\nDispatch needed a one-time launch report.\n\n## Decision\n\nSend one manual report.\n\n## Alternatives considered\n\n**Schedule reports.** No later report was requested.\n\n## Consequences\n\nThe launch team closed the task after delivery.\n')
  cli(['lint'])
  const base = commit('Record the completed launch')
  const archived = retired.replace('/implemented/', '/archived/')
  write(archived, read(retired).replace('\n---\n', '\narchive_date: ' + today + '\n---\n'))
  rmSync(join(root, retired))
  cli(['notes', 'seal', '--base', base])
  cli(['lint', '--base', base])
  const sealed = commit('Retire the launch report decision')
  const clone = join(directory, 'recovery')
  run('clone completed project', directory, ['git', 'clone', '-q', '--no-local', root, clone])
  root = clone
  cli(['i18n', 'check', '--cached', 'docs/batch.md'])
  const frozen = read(archived)
  write(archived, frozen + 'Changed\n')
  cli(['lint', '--base', sealed], 1, 'sealed content hash changed')
  write(archived, frozen)
  cli(['init'], 0, 'Root instructions: preserve')
  cli(['lint', '--base', sealed])
  assert.deepEqual(changes(), [])
  assert.equal(read(note), body)
  assert.equal(read(skill), custom)
  assert.equal(read('dispatch.mjs'), app(96))
  assert.deepEqual(JSON.parse(run('recovered dispatch', root, [process.execPath, 'dispatch.mjs', 'nightly'])), { ...nightly, batchLimit: 96 })
  passed.push(stage)
  console.log('PASS', stage)
  status = 'passed'
} catch (error) {
  failure = String(error)
  if (error instanceof MissingSession) status = 'uncovered'
  console.error(stage, error)
  process.exitCode = status === 'uncovered' ? 2 : 1
} finally {
  const report = join(artifacts, mode + '.json')
  const outcome = { ...source, mode, status, complete: status === 'passed', failure, tarballSha256, passed, handoffs, sessions, results,
    ...(live ? { settings: agentSettings(), entryEffect: entryEffect(handoffs), gitBlockedIn: sessions.filter(s => s.turn.gitBlocked).map(s => s.task) } : {}),
    ...(status === 'passed' ? {} : { stoppedAt: stage, directory }) }
  if (live) writeReport(join(artifacts, 'sessions', source.startedAt.replaceAll(':', '-'), 'result.json'), outcome)
  writeReport(report, outcome)
  console.log(status, report)
  if (status === 'passed') rmSync(directory, { recursive: true, force: true })
  else console.error('Project retained at', directory)
}
