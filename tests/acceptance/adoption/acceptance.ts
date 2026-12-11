import assert from 'node:assert/strict'
import { fork } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { reportContext, writeReport } from '../report.ts'
import type { CaseMessage, CaseReport } from './adoption-case.ts'
import { adoptionCases } from './cases.ts'
import { packCli } from './package-install.ts'

type CaseOutcome = { report: CaseReport | undefined; failure: Error | undefined; seconds: number }

const seed = resolve(import.meta.dirname, '../../..')
const source = reportContext(seed)
const temporary = mkdtempSync(join(tmpdir(), 'seed-adoption-'))
const requestedCases = process.env.SEED_ADOPTION_CASES?.split(',')
const selectedCases = adoptionCases.filter(entry => !requestedCases || requestedCases.includes(entry.id))
const defectCase = selectedCases.find(entry => entry.name !== 'notes-empty')
const casePriority = ['notes', 'i18n', 'full', 'notes-mono', 'notes-empty', 'public']
const outcomes = new Map<string, CaseOutcome>()
let complete = false
let manifestHash: string | null = null

function startCase(id: string, tarball: string, cold: boolean) {
  const started = performance.now()
  const child = fork(new URL('./adoption-case.ts', import.meta.url), [
    id, temporary, tarball, cold ? '--prefer-offline' : '--offline', id === defectCase?.id ? 'exercise' : 'skip',
  ], { execArgv: [] })
  let report: CaseReport | undefined
  let startError: Error | undefined
  const installed = new Promise<boolean>(resolve => {
    child.on('message', (message: CaseMessage) => {
      if (message.kind === 'installed') resolve(true)
      else report = message.report
    })
    child.once('close', () => resolve(false))
  })
  const done = new Promise<CaseOutcome>(resolve => {
    child.once('error', error => { startError = error })
    child.once('close', (status, signal) => {
      const failure = startError ?? (status !== 0 || !report
        ? new Error(`Adoption case ${id} failed (exit ${status}, signal ${signal})`)
        : undefined)
      resolve({ report, failure, seconds: Math.round(performance.now() - started) / 1000 })
    })
  })
  return { installed, done }
}

try {
  const planSource = readFileSync(join(seed, 'tests/acceptance/adoption/fixtures/materials.json'))
  manifestHash = createHash('sha256').update(planSource).digest('hex')
  const tarball = packCli(join(temporary, 'package'))
  const [first, ...pending] = selectedCases.toSorted((left, right) => casePriority.indexOf(left.name) - casePriority.indexOf(right.name))
  assert.ok(first, 'no adoption cases selected')
  const initial = startCase(first.id, tarball, true)
  const initialDone = initial.done.then(outcome => { outcomes.set(first.id, outcome) })
  if (await initial.installed) {
    async function drain() {
      for (let entry = pending.shift(); entry; entry = pending.shift()) {
        const outcome = await startCase(entry.id, tarball, false).done
        outcomes.set(entry.id, outcome)
      }
    }
    const parallelism = Math.min(6, availableParallelism(), selectedCases.length)
    await Promise.all([
      initialDone.then(drain),
      ...Array.from({ length: parallelism - 1 }, drain),
    ])
  } else {
    await initialDone
  }
  const failures = [...outcomes.values()].flatMap(outcome => outcome.failure ? [outcome.failure] : [])
  if (failures.length) throw new AggregateError(failures, 'Adoption acceptance failed')
  if (requestedCases) assert.deepEqual([...new Set(requestedCases)].sort(), selectedCases.map(entry => entry.id).sort(), 'unknown adoption case')
  complete = true
} finally {
  const reports = selectedCases.flatMap(entry => outcomes.get(entry.id)?.report ?? [])
  const exercisedCases = selectedCases.filter(entry => outcomes.get(entry.id)?.report?.exercised).map(entry => entry.id)
  if (requestedCases) exercisedCases.sort()
  writeReport(process.env.SEED_ADOPTION_REPORT_PATH ?? join(seed, '.artifacts/adoption-acceptance.json'), {
    ...source, complete, node: process.version, requestedCases: requestedCases ?? null, exercisedCases, manifestHash, temporary,
    caseSeconds: Object.fromEntries(selectedCases.flatMap(({ id }) => {
      const outcome = outcomes.get(id)
      return outcome ? [[id, outcome.seconds]] : []
    })),
    notesLaneSeconds: Object.fromEntries(selectedCases.filter(entry => entry.name === 'notes').flatMap(({ id }) => {
      const report = outcomes.get(id)?.report
      return report ? [[id, report.notesLaneSeconds]] : []
    })),
    stableDeliveries: reports.flatMap(report => report.stableDeliveries),
    lifecycleResults: reports.flatMap(report => report.lifecycleResults),
    results: reports.flatMap(report => report.results),
  })
  if (complete) rmSync(temporary, { recursive: true, force: true })
  else console.error(`Adoption fixture retained: ${temporary}`)
}
