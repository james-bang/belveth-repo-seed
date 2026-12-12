import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { parse } from 'yaml';

const repository = 'james-bang/belveth-repo-seed';
const sha = 'b'.repeat(40);
const version = '1.2.3';
const spec = `@belveth/repo-seed@${version}`;
const tarball = `belveth-repo-seed-${version}.tgz`;
const integrity = 'sha512-x+VBhY9xgcdXXXuk4aAfox9bJ1P83wx26zWDCZ+j/y1R6c9f3RN60ATyD76fw2ONWoIc7tW/aFAmpYbskxpJag==';
const workflow: { jobs: Record<string, { steps: { name?: string; run?: string }[] }> } = parse(
  readFileSync(new URL('../../.github/workflows/publish.yml', import.meta.url), 'utf8'),
);

function runStep(t: TestContext, job: string, step: string, options: NodeJS.ProcessEnv = {}) {
  const command = workflow.jobs[job].steps.find(candidate => candidate.name === step)?.run;
  assert.ok(command);
  const root = mkdtempSync(join(tmpdir(), 'seed-release-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const bin = join(root, 'bin');
  const log = join(root, 'requests');
  writeFileSync(log, '');
  writeFileSync(join(root, tarball), options.TARBALL_BYTES ?? 'accepted package fixture\n');
  mkdirSync(bin);
  writeFileSync(join(bin, 'gh'), `#!/usr/bin/env bash
printf 'gh %s\n' "$*" >> "$RUNNER_TEMP/requests"
printf '%s\n' "$GITHUB_FIXTURE"
`, { mode: 0o755 });
  writeFileSync(join(bin, 'npm'), `#!/usr/bin/env bash
printf 'npm %s\n' "$*" >> "$RUNNER_TEMP/requests"
case "$1/$3" in
  publish/--access) exit "$PUBLISH_EXIT" ;;
  view/dist.integrity) printf '%s\n' "$VERSION_INTEGRITY" ;;
  view/version) printf '%s\n' "$LATEST_VERSION" ;;
  install/@belveth/repo-seed@${version}) exit 0 ;;
  *) exit 80 ;;
esac
`, { mode: 0o755 });
  const registry = `import { appendFileSync } from 'node:fs';
const responses = JSON.parse(process.env.REGISTRY_FIXTURE);
globalThis.fetch = async (url, options) => {
  appendFileSync(process.env.RUNNER_TEMP + '/requests', 'registry ' + url + '\\n');
  if (url !== 'https://registry.npmjs.org/@belveth%2frepo-seed/${version}' || options.cache !== 'no-store') {
    throw new Error('Unexpected registry lookup');
  }
  const reply = responses.shift();
  if (reply === 'network') throw new Error('Simulated network failure');
  if (reply === 'absent') return Response.json('version not found: ${version}', { status: 404 });
  if (typeof reply === 'number') return new Response(null, { status: reply });
  if (reply !== 'match' && reply !== 'conflict') throw new Error('Unexpected additional registry lookup');
  return Response.json({
    name: '@belveth/repo-seed', version: '${version}',
    dist: { integrity: reply === 'match' ? '${integrity}' : 'sha512-conflict' },
  });
};`;
  const result = spawnSync('bash', ['-eo', 'pipefail', '-c', command], {
    cwd: root, encoding: 'utf8', timeout: 5_000,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      PATH: bin + delimiter + process.env.PATH,
      NODE_OPTIONS: `--import=data:text/javascript,${encodeURIComponent(registry)}`,
      GITHUB_REPOSITORY: repository, GITHUB_SHA: sha, GITHUB_REF_NAME: `v${version}`,
      RUNNER_TEMP: root, GITHUB_PATH: join(root, 'github-path'), EXPECTED_INTEGRITY: integrity,
      PUBLISH_EXIT: '0', REGISTRY_FIXTURE: '[]', VERSION_INTEGRITY: integrity, LATEST_VERSION: version,
      ...options,
    },
  });
  assert.ifError(result.error);
  return { ...result, requests: readFileSync(log, 'utf8').trim().split('\n').filter(Boolean) };
}

const validRun = {
  head_sha: sha, head_branch: 'main', event: 'push', head_repository: { full_name: repository },
  path: '.github/workflows/docs.yml@main', run_number: 21, status: 'completed', conclusion: 'success',
  html_url: `https://github.com/${repository}/actions/runs/21`,
};

test('release evidence comes from the exact main push workflow run', t => {
  const result = runStep(t, 'package', 'Require successful checks on the release commit on main', {
    GITHUB_FIXTURE: JSON.stringify([validRun]),
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.requests.length, 1);
  assert.ok(result.requests[0].includes(`repos/${repository}/actions/workflows/docs.yml/runs`));
  assert.ok(result.requests[0].includes(`-f branch=main -f event=push -f head_sha=${sha}`));
});

for (const [label, runs] of Object.entries({
  'no matching push': [],
  'an adjacent commit': [{ ...validRun, head_sha: 'a'.repeat(40) }],
  'a pull request against main': [{ ...validRun, event: 'pull_request' }],
  'another workflow': [{ ...validRun, path: '.github/workflows/publish.yml@main' }],
  'a fork push': [{ ...validRun, head_repository: { full_name: 'fork/belveth-repo-seed' } }],
  'an older success when the newest run failed': [validRun, { ...validRun, run_number: 22, conclusion: 'failure' }],
  'a pending rerun': [{ ...validRun, status: 'in_progress', conclusion: null }],
})) {
  test(`release evidence rejects ${label}`, t => {
    const result = runStep(t, 'package', 'Require successful checks on the release commit on main', {
      GITHUB_FIXTURE: runs.map(run => JSON.stringify([run])).join('\n') || '[]',
    });
    assert.notEqual(result.status, 0, result.stdout);
    assert.match(result.stderr, /latest docs\.yml push run on main/);
  });
}

const lookup = `registry https://registry.npmjs.org/@belveth%2frepo-seed/${version}`;
const publish = `npm publish ./${tarball} --access public --ignore-scripts --fetch-retries=0`;

for (const scenario of [
  { label: 'publishes an absent version once', replies: ['absent'], requests: [lookup, publish], status: 0 },
  { label: 'skips publication when the exact version matches', replies: ['match'], requests: [lookup], status: 0 },
  { label: 'blocks a conflicting exact version', replies: ['conflict'], requests: [lookup], status: 1 },
  { label: 'blocks an unrecognized 404', replies: [404], requests: [lookup], status: 1 },
  { label: 'blocks a registry failure before publication', replies: [503], requests: [lookup], status: 1 },
  { label: 'blocks a network failure before publication', replies: ['network'], requests: [lookup], status: 1 },
  { label: 'recovers a matching version after a lost publish response', replies: ['absent', 'match'], publishExit: '1', requests: [lookup, publish, lookup], status: 0 },
  { label: 'blocks a conflict discovered after publication fails', replies: ['absent', 'conflict'], publishExit: '1', requests: [lookup, publish, lookup], status: 1 },
  { label: 'stops when a failed publication is still absent', replies: ['absent', 'absent'], publishExit: '1', requests: [lookup, publish, lookup], status: 1 },
  { label: 'stops when the publish result remains unknown', replies: ['absent', 'network'], publishExit: '1', requests: [lookup, publish, lookup], status: 1 },
]) {
  test(scenario.label, t => {
    const result = runStep(t, 'publish', 'Publish the tested package via OIDC', {
      REGISTRY_FIXTURE: JSON.stringify(scenario.replies), PUBLISH_EXIT: scenario.publishExit ?? '0',
    });
    assert.equal(result.status, scenario.status, result.stderr);
    assert.deepEqual(result.requests, scenario.requests);
  });
}

test('a modified release artifact fails before any registry contact', t => {
  const result = runStep(t, 'publish', 'Publish the tested package via OIDC', { TARBALL_BYTES: 'different' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /downloaded tarball differs/);
  assert.deepEqual(result.requests, []);
});

test('installation uses the exact version after its digest matches', t => {
  const result = runStep(t, 'verify', 'Verify and install the exact npm version');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.requests[0], `npm view ${spec} dist.integrity --prefer-online`);
  assert.ok(result.requests[1].startsWith(`npm install -g ${spec} --prefix `));
  assert.equal(result.requests.length, 2);
});

test('installation refuses to install an exact version with a conflicting digest', t => {
  const result = runStep(t, 'verify', 'Verify and install the exact npm version', { VERSION_INTEGRITY: 'sha512-conflict' });
  assert.equal(result.status, 1);
  assert.deepEqual(result.requests, [`npm view ${spec} dist.integrity --prefer-online`]);
});

test('the latest tag is verified separately and can fail after the exact version installs', t => {
  const matching = runStep(t, 'verify', 'Verify the npm latest tag');
  assert.equal(matching.status, 0, matching.stderr);
  const older = runStep(t, 'verify', 'Verify the npm latest tag', { LATEST_VERSION: '1.2.2' });
  assert.equal(older.status, 1);
  assert.deepEqual(older.requests, ['npm view @belveth/repo-seed@latest version --prefer-online']);
});
