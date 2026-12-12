import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { entryEffect, freshAgent, MissingSession, sessionEvidence } from './fresh-agent.ts'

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
