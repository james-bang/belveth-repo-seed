import assert from 'node:assert/strict'
import { test } from 'node:test'
import { gradeRepair, pairedTrials, summarizeTrials } from './compare-agent.ts'

test('paired assignments share the scenario and alternate installed versions', () => {
  const trials = pairedTrials(4)
  assert.deepEqual(trials.map(({ pair, arm, task }) => [pair, arm, task]), [
    [1, 'baseline', 'setup-guide'],
    [1, 'candidate', 'setup-guide'],
    [2, 'candidate', 'receiving-procedure'],
    [2, 'baseline', 'receiving-procedure'],
    [3, 'baseline', 'receiving-procedure'],
    [3, 'candidate', 'receiving-procedure'],
    [4, 'candidate', 'setup-guide'],
    [4, 'baseline', 'setup-guide'],
  ])
  assert.equal(pairedTrials(6).length, 12)
  for (const count of [1, 7, 2.5]) assert.throws(() => pairedTrials(count), /Expected 2–6 pairs/)
})

test('a repair requires exact output, an independent lint pass, and in-session verification', () => {
  const successful = { unexpected: [], turn: true, correctBytes: true, externalLint: true, verifiedRepair: true }
  assert.equal(gradeRepair(successful), 'passed')
  assert.equal(gradeRepair({ ...successful, correctBytes: false }), 'failed')
  assert.equal(gradeRepair({ ...successful, externalLint: false }), 'failed')
  assert.equal(gradeRepair({ ...successful, verifiedRepair: false }), 'failed')
  assert.equal(gradeRepair({ ...successful, turn: false }), 'uncovered')
  assert.equal(gradeRepair({ ...successful, turn: false, unexpected: ['.gitignore'] }), 'failed')
})

test('the report counts baseline errors, candidate failures, and unstarted assignments', () => {
  const trials = pairedTrials(2)
  assert.equal(summarizeTrials(trials).status, 'uncovered')
  for (const trial of trials) {
    trial.attempts = 1
    trial.status = trial.arm === 'baseline' ? 'failed' : 'passed'
  }
  assert.deepEqual(summarizeTrials(trials), {
    status: 'passed',
    summary: {
      baseline: { assigned: 2, attempted: 2, passed: 0, failed: 2, uncovered: 0 },
      candidate: { assigned: 2, attempted: 2, passed: 2, failed: 0, uncovered: 0 },
    },
  })
  trials[1].status = 'failed'
  trials[3].status = 'uncovered'
  trials[3].attempts = 0
  const report = summarizeTrials(trials)
  assert.equal(report.status, 'failed')
  assert.equal(report.summary.baseline.assigned, 2)
  assert.equal(report.summary.baseline.attempted, 1)
  assert.equal(report.summary.baseline.uncovered, 1)
})
