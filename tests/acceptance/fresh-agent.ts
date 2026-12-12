import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { writeArtifact } from './report.ts'

export class MissingSession extends Error {}

export type Handoff = { entry: boolean; correct: boolean; changed: string[] }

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
  return {
    id,
    commands: commands.length,
    failedCommands: commands.filter(item => item.exit_code !== 0).length,
    gitBlocked: commands.some(item => item.aggregated_output.includes('spawnSync git EPERM')),
    previewed: commands.some(item => /Preview \(no files written\)|"dryRun":\s*true/.test(item.aggregated_output)),
    answer: String(items.findLast(item => item.type === 'agent_message')?.text ?? ''),
  }
}

export function freshAgent(cwd: string, env: NodeJS.ProcessEnv, prompt: string, trace: string, writeNote = false) {
  const args = ['exec', '--ephemeral', '--ignore-user-config', '--sandbox', 'workspace-write',
    '--disable', 'memories', '--disable', 'plugins', '--disable', 'apps', '--disable', 'hooks', '--json']
  if (writeNote) args.push('--add-dir', join(cwd, '.agents/notes/implemented'))
  const started = Date.now()
  const result = spawnSync('codex', [...args, prompt], {
    cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240_000, maxBuffer: 32 * 1024 * 1024,
  })
  writeArtifact(trace, result.stdout ?? '')
  if (result.status !== 0) {
    throw new MissingSession(result.error?.message ?? (result.stderr + result.stdout).slice(-1200))
  }
  return { ...sessionEvidence(result.stdout), prompt, trace, elapsedMs: Date.now() - started }
}
