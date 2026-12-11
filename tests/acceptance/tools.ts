import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeReport } from './report.ts';

if (process.env.SEED_ACCEPTANCE_PREBUILT !== '1') {
  const build = spawnSync('pnpm', ['run', 'build'], { stdio: 'inherit' });
  if (build.error) throw build.error;
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const scratch = mkdtempSync(join(tmpdir(), 'seed-tool-tests-'));
const reportPath = process.env.SEED_TOOL_TEST_REPORT;
const concurrency = process.env.SEED_TOOL_TEST_CONCURRENCY;
const vitestReport = join(scratch, 'vitest.json');
try {
  const node = spawnSync(process.execPath, [
    '--import', 'tsx', '--test', '--test-reporter=tap',
    ...(concurrency ? [`--test-concurrency=${concurrency}`] : []),
    'tests/**/*.test.ts', 'modules/*/tests/**/*.test.ts',
  ], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
  if (node.error) throw node.error;
  process.stdout.write(node.stdout);
  process.stderr.write(node.stderr);
  const nodeTests = Number(node.stdout.match(/^# tests (\d+)$/m)?.[1] ?? NaN);
  const nodeSkipped = Number(node.stdout.match(/^# skipped (\d+)$/m)?.[1] ?? NaN);
  const nodeTodo = Number(node.stdout.match(/^# todo (\d+)$/m)?.[1] ?? NaN);

  if (node.status !== 0) {
    process.exitCode = node.status ?? 1;
  } else {
    const vitest = spawnSync('pnpm', [
      'run', 'test:domains', '--reporter=default', '--reporter=json', `--outputFile=${vitestReport}`,
      ...(concurrency ? [`--maxWorkers=${concurrency}`] : []),
    ], { stdio: 'inherit', env: { ...process.env, DSH_SNAPSHOT: '' } });
    if (vitest.error) throw vitest.error;
    process.exitCode = vitest.status ?? 1;
    if (reportPath && vitest.status === 0) {
      const report: { numTotalTests?: number; numPendingTests?: number; numTodoTests?: number } =
        JSON.parse(readFileSync(vitestReport, 'utf8'));
      writeReport(reportPath, {
        node: { tests: nodeTests, skipped: nodeSkipped, todo: nodeTodo },
        vitest: { tests: report.numTotalTests, skipped: report.numPendingTests, todo: report.numTodoTests },
      });
    }
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
