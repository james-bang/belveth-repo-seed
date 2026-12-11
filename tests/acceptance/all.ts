import { reportContext, writeArtifact, writeReport } from './report.ts';
import { spawnSync } from 'node:child_process';
import { resolve, join } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const artifacts = resolve(import.meta.dirname, '../../.artifacts');
const source = reportContext(root);
const checks = [];
for (const name of ['build', 'test:docs', 'lint', 'test:tools', 'test:acceptance:workspace', 'test:acceptance:notes', 'test:acceptance:adoption', 'test:acceptance:package', 'test:acceptance:modules']) {
  const result = spawnSync('pnpm', ['run', name], { cwd: root, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
  const log = `${result.stdout ?? ''}${result.stderr ?? ''}${result.error?.message ?? ''}`;
  writeArtifact(join(artifacts, `${name.replaceAll(':', '-')}.log`), log);
  process.stdout.write(log);
  const skipped = name === 'test:tools' ? Number(log.match(/^# skipped (\d+)$/m)?.[1] ?? NaN) : 0;
  const status = result.status !== 0 ? 'failed' : skipped !== 0 ? 'uncovered' : 'passed';
  checks.push({ name, status, exitCode: result.status, skipped: Number.isNaN(skipped) ? null : skipped });
}
const status = checks.some(c => c.status === 'failed') ? 'failed' : checks.some(c => c.status === 'uncovered') ? 'uncovered' : 'passed';
const report = { ...source, status, at: new Date().toISOString(), node: process.version, platform: process.platform, checks };
writeReport(join(artifacts, 'acceptance.json'), report);
console.log(JSON.stringify(report, null, 2));
process.exitCode = status === 'failed' ? 1 : status === 'uncovered' ? 2 : 0;
