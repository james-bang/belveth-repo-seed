import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeReport } from './report.ts';

const scopes = {
  module: { nodeGlob: 'modules/*/tests/**/*.test.ts', vitestTree: 'modules' },
  integration: { nodeGlob: 'tests/**/*.test.ts', vitestTree: 'tests' },
} as const;
const [scope, ...rest] = process.argv.slice(2);
if (rest.length || (scope !== undefined && !Object.hasOwn(scopes, scope))) {
  throw new Error('Usage: node tests/acceptance/tools.ts [module|integration]');
}
const selected = scope ? scopes[scope as keyof typeof scopes] : undefined;
const nodeGlobs = (selected ? [selected] : Object.values(scopes)).map(scope => scope.nodeGlob);

if (process.env.SEED_ACCEPTANCE_PREBUILT !== '1') {
  const build = spawnSync('pnpm', ['run', 'build'], { stdio: 'inherit' });
  if (build.error) throw build.error;
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const scratch = mkdtempSync(join(tmpdir(), 'seed-tool-tests-'));
const reportPath = process.env.SEED_TOOL_TEST_REPORT;
const concurrency = Number(process.env.SEED_TOOL_TEST_CONCURRENCY ?? availableParallelism());
const vitestWorkers = Math.max(1, Math.floor(concurrency / 3));
const nodeWorkers = Math.max(1, concurrency - vitestWorkers);
const vitestReport = join(scratch, 'vitest.json');

function waitForExit(child: ChildProcess) {
  return new Promise<{ code: number; error?: Error }>(done => {
    let error: Error | undefined;
    child.once('error', failure => { error = failure; });
    child.once('close', code => done({ code: code ?? 1, error }));
  });
}

function runDomains() {
  return waitForExit(spawn('pnpm', [
    'run', 'test:domains', '--reporter=default', '--reporter=json',
    ...(selected ? [`--exclude=!(${selected.vitestTree})/**`] : []),
    `--outputFile=${vitestReport}`, `--maxWorkers=${vitestWorkers}`,
  ], { stdio: 'inherit', env: { ...process.env, DSH_SNAPSHOT: '' } }));
}
try {
  const node = spawn(process.execPath, [
    '--test', '--test-reporter=tap', `--test-concurrency=${nodeWorkers}`,
    ...nodeGlobs,
  ], { stdio: ['ignore', 'pipe', 'inherit'] });
  let tap = '';
  node.stdout.setEncoding('utf8').on('data', chunk => { tap += chunk; });
  const nodeExit = waitForExit(node);
  const vitestExit = concurrency > 1 ? runDomains() : undefined;
  const nodeResult = await nodeExit;
  const vitest = await (vitestExit ?? (nodeResult.code === 0 ? runDomains() : undefined));
  if (nodeResult.error) throw nodeResult.error;
  if (vitest?.error) throw vitest.error;
  process.stdout.write(tap);
  process.exitCode = nodeResult.code || vitest?.code || 0;
  if (reportPath && nodeResult.code === 0 && vitest?.code === 0) {
    const report: { numTotalTests?: number; numPendingTests?: number; numTodoTests?: number } =
      JSON.parse(readFileSync(vitestReport, 'utf8'));
    writeReport(reportPath, {
      node: {
        tests: Number(tap.match(/^# tests (\d+)$/m)?.[1] ?? NaN),
        skipped: Number(tap.match(/^# skipped (\d+)$/m)?.[1] ?? NaN),
        todo: Number(tap.match(/^# todo (\d+)$/m)?.[1] ?? NaN),
      },
      vitest: { tests: report.numTotalTests, skipped: report.numPendingTests, todo: report.numTodoTests },
    });
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
