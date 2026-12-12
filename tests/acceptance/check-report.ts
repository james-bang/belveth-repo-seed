import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { groups } from './groups.ts'
import { reportContext } from './report.ts'

const [group, outcome] = process.argv.slice(2)
assert.ok(group && (outcome === 'success' || outcome === 'failure'), 'Usage: node tests/acceptance/check-report.ts <group> <success|failure>')
assert.ok(Object.hasOwn(groups, group), 'Unknown check group')
const path = `.artifacts/acceptance-${group}.json`
const env = process.env
assert.equal(env.GITHUB_ACTIONS, 'true', 'Report verification requires GitHub Actions inputs')
assert.ok(env.GITHUB_EVENT_NAME === 'pull_request' || env.GITHUB_EVENT_NAME === 'push', 'Expected a pull request or push event')
const sha = /^[0-9a-f]{40}$/
assert.match(env.DSH_ARCHIVE_BASE_REF ?? '', sha, 'Expected an exact base SHA in DSH_ARCHIVE_BASE_REF')
assert.match(env.GITHUB_SHA ?? '', sha, 'Expected an exact checkout SHA in GITHUB_SHA')
if (env.GITHUB_EVENT_NAME === 'pull_request') {
  assert.match(env.SEED_PR_HEAD_SHA ?? '', sha, 'Expected the pull request head SHA in SEED_PR_HEAD_SHA')
}
const positiveInteger = /^[1-9][0-9]*$/
assert.match(env.GITHUB_RUN_ID ?? '', positiveInteger, 'Missing or invalid GITHUB_RUN_ID')
assert.match(env.GITHUB_RUN_ATTEMPT ?? '', positiveInteger, 'Missing or invalid GITHUB_RUN_ATTEMPT')

const { startedAt, ...source } = reportContext(process.cwd())
assert.equal(source.commit, env.GITHUB_SHA, 'Checkout differs from GITHUB_SHA')
assert.equal(source.dirty, false, 'Checkout is dirty after validation')
const report: Record<string, unknown> = JSON.parse(readFileSync(path, 'utf8'))
for (const [field, expected] of Object.entries({ ...source, group })) {
  assert.equal(report[field], expected, `${path} has unexpected ${field}`)
}
const statuses = outcome === 'success' ? ['passed'] : ['failed', 'uncovered']
assert.ok(statuses.some(status => report.status === status), `${path} has unexpected status ${report.status}`)

if (outcome === 'success') {
  assert.ok(Array.isArray(report.checks) && report.checks.length > 0, 'Missing check results')
  assert.deepEqual(report.checks.map(check => check.name), groups[group as keyof typeof groups], 'Incorrect check selection')
  if (group === 'package') assert.match(String(report.tarballSha256), /^[a-f0-9]{64}$/, 'Missing package digest')
  for (const check of report.checks) {
    assert.equal(check.status, 'passed', check.name)
    assert.equal(check.exitCode, 0, check.name)
    assert.ok(check.skipped === 0 || check.skipped === null, check.name)
  }
}
