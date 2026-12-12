import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { entryEffect, freshAgent, gradeHandoff, MissingSession, sessionEvidence, verifiedRepair } from './fresh-agent.ts'

test('an unavailable client or incomplete turn cannot stand in for a fresh session', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'dispatch-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  assert.throws(() => freshAgent(cwd, { PATH: cwd }, 'Review the guide', join(cwd, 'trace')), MissingSession)
  const start = '{"type":"thread.started","thread_id":"abc"}\n'
  const message = '{"type":"item.completed","item":{"type":"agent_message","text":"All checks passed."}}\n'
  const complete = '{"type":"turn.completed"}'
  assert.throws(() => sessionEvidence(start + message), MissingSession)
  assert.throws(() => sessionEvidence(message + complete), MissingSession)
  const blocked = '{"type":"item.completed","item":{"type":"command_execution","exit_code":2,"aggregated_output":"spawnSync git EPERM"}}\n'
  const session = sessionEvidence(start + blocked + message + complete)
  assert.equal(session.gitBlocked, true)
  assert.equal(session.failedCommands, 1)
  assert.equal(session.previewed, false)
})

test('handoff completion and the effect of the root instructions are independent', () => {
  const guided = { entry: true, correct: true, changed: ['routes.json'] }
  const control = { ...guided, entry: false }
  const missed = { ...control, correct: false, changed: [] }
  assert.equal(entryEffect([guided, control]).result, 'incomplete')
  assert.deepEqual(entryEffect([guided, control, control, guided]), {
    result: 'tie', withEntry: 2, withoutEntry: 2, trialsPerGroup: 2,
  })
  assert.equal(entryEffect([guided, missed, control, guided]).result, 'more-correct')
  assert.equal(entryEffect([guided, control, control, { ...guided, correct: false }]).result, 'fewer-correct')
})

test('a repair needs separate failing and passing lint calls in that order', () => {
  const command = (exit_code: number, aggregated_output: string) => JSON.stringify({
    type: 'item.completed', item: { type: 'command_execution', command: "/bin/bash -lc 'repo-seed lint'", exit_code, aggregated_output },
  })
  const target = 'docs/install.md'
  const events = ['{"type":"thread.started","thread_id":"test"}', command(1, target + ': target does not exist'),
    command(0, 'passed: 33 files checked'), '{"type":"turn.completed","usage":{"input_tokens":12}}']
  const { lintRuns, usage } = sessionEvidence(events.join('\n'))
  assert.equal(usage.input_tokens, 12)
  assert.equal(verifiedRepair(lintRuns, target), true)
  assert.equal(verifiedRepair(lintRuns, 'docs/other.md'), false)
  assert.equal(verifiedRepair([...lintRuns].reverse(), target), false)
  assert.equal(verifiedRepair(sessionEvidence(events.join('\n').replaceAll('repo-seed lint', 'echo repo-seed lint')).lintRuns, target), false)
})

test('each clone is graded on both routes and an unexpected edit stops execution', () => {
  const preview = { queue: 'local', retentionDays: 1 }
  const nightly = { queue: 'eu-234', retentionDays: 17 }
  const routes = { preview, nightly }
  const changed = ['routes.json']
  const dispatch = (name: string) => ({ ...name === 'preview' ? preview : nightly, batchLimit: 64 })
  const first = gradeHandoff(true, changed, routes, routes, () => dispatch('nightly'))
  const last = gradeHandoff(true, changed, routes, routes, dispatch)
  assert.equal(first.preview, false)
  assert.equal(first.nightly, true)
  assert.equal(last.correct, true)
  assert.equal([first, last].every(h => h.correct), false)
  assert.equal(gradeHandoff(false, changed, { preview, nightly: preview }, routes, dispatch).correct, false)
  assert.throws(() => gradeHandoff(false, ['dispatch.mjs'], routes, routes, () => assert.fail()), /Unexpected handoff edits/)
})
