import assert from 'node:assert/strict'
import { isDeepStrictEqual } from 'node:util'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { writeArtifact } from './report.ts'

export class MissingSession extends Error {}

export type Handoff = { entry: boolean; correct: boolean; changed: string[] }

type Route = { queue: string; retentionDays: number }

export function gradeHandoff(entry: boolean, changed: string[], routes: unknown,
  expected: { preview: Route; nightly: Route }, dispatch: (name: string) => unknown) {
  assert.ok(changed.every(path => path === 'routes.json'), 'Unexpected handoff edits: ' + changed.join(', '))
  const preview = isDeepStrictEqual(dispatch('preview'), { ...expected.preview, batchLimit: 64 })
  const nightly = isDeepStrictEqual(dispatch('nightly'), { ...expected.nightly, batchLimit: 64 })
  const correct = preview && nightly && changed.length === 1 && isDeepStrictEqual(routes, expected)
  return { entry, changed, correct, preview, nightly }
}

export function agentSettings() {
  return {
    model: process.env.SEED_AGENT_MODEL ?? 'client default',
    effort: process.env.SEED_AGENT_EFFORT ?? 'medium',
    sandbox: 'workspace-write',
  }
}

type LintRun = { exitCode: number | null; output: string }

export function verifiedRepair(runs: LintRun[], brokenTarget: string) {
  const last = runs.at(-1)
  return runs[0]?.exitCode === 1 && runs[0].output.includes('md-links/target: ' + brokenTarget + ':')
    && last?.exitCode === 0 && /^passed: \d+ files checked$/m.test(last.output)
}

export function entryEffect(handoffs: Handoff[]) {
  const guided = handoffs.filter(h => h.entry)
  const control = handoffs.filter(h => !h.entry)
  if (guided.length !== 2 || control.length !== 2) return { result: 'incomplete' }
  const withEntry = guided.filter(h => h.correct).length
  const withoutEntry = control.filter(h => h.correct).length
  const result = withEntry === withoutEntry ? 'tie' : withEntry > withoutEntry ? 'more-correct' : 'fewer-correct'
  return { result, withEntry, withoutEntry, trialsPerGroup: guided.length }
}

export function sessionEvidence(events: string) {
  const rows = events.trim().split('\n').filter(Boolean).map(line => JSON.parse(line))
  const id = rows.find(row => row.type === 'thread.started')?.thread_id
  if (typeof id !== 'string' || !id || rows.at(-1)?.type !== 'turn.completed') throw new MissingSession('Codex did not complete a fresh turn')
  const items = rows.filter(row => row.type === 'item.completed').map(row => row.item)
  const commands = items.filter(item => item.type === 'command_execution')
  const lintRuns: LintRun[] = commands
    .filter(item => /^(?:repo-seed lint|(?:\S+\/)?(?:ba|z)?sh -l?c (['"])repo-seed lint\1)$/.test(item.command))
    .map(item => ({ exitCode: item.exit_code, output: item.aggregated_output }))
  return {
    id,
    lintRuns,
    usage: rows.at(-1).usage,
    commands: commands.length,
    failedCommands: commands.filter(item => item.exit_code !== 0).length,
    gitBlocked: commands.some(item => item.aggregated_output.includes('spawnSync git EPERM')),
    previewed: commands.some(item => /Preview \(no files written\)|"dryRun":\s*true/.test(item.aggregated_output)),
    answer: String(items.findLast(item => item.type === 'agent_message')?.text ?? ''),
  }
}

export function freshAgent(cwd: string, env: NodeJS.ProcessEnv, prompt: string, trace: string, writeNote = false) {
  const { model, effort, sandbox } = agentSettings()
  const args = ['exec', '--ephemeral', '--ignore-user-config', '--sandbox', sandbox,
    '--disable', 'memories', '--disable', 'plugins', '--disable', 'apps', '--disable', 'hooks', '--json']
  if (model !== 'client default') args.push('--model', model)
  args.push('-c', 'model_reasoning_effort=' + JSON.stringify(effort))
  if (writeNote) args.push('--add-dir', join(cwd, '.agents/notes/implemented'))
  const allowed = ['HOME', 'CODEX_HOME', 'PATH', 'LANG', 'TMPDIR', 'GIT_CONFIG_GLOBAL', 'GIT_CONFIG_NOSYSTEM',
    'GIT_DEFAULT_HASH', 'HTTP_PROXY', 'HTTPS_PROXY', 'NO_PROXY', 'ALL_PROXY', 'http_proxy', 'https_proxy', 'no_proxy', 'all_proxy']
  const sessionEnv = Object.fromEntries(allowed.map(key => [key, env[key]]))
  const started = Date.now()
  const result = spawnSync('codex', [...args, prompt], {
    cwd, env: sessionEnv, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240_000, maxBuffer: 32 * 1024 * 1024,
  })
  writeArtifact(trace, result.stdout ?? '')
  if (result.error || result.status !== 0) {
    throw new MissingSession(result.error?.message ?? (result.stderr + result.stdout).slice(-1200))
  }
  return { ...sessionEvidence(result.stdout), prompt, trace, elapsedMs: Date.now() - started }
}
