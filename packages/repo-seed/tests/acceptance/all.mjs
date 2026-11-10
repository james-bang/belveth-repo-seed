import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

const root = resolve(import.meta.dirname, '../../../..');
const artifacts = resolve(import.meta.dirname, '../../.artifacts');
mkdirSync(artifacts, { recursive: true });
const checks = [];
for (const name of ['build:cli', 'test:docs', 'lint', 'test:tools', 'test:acceptance:workspace', 'test:acceptance:notes', 'test:acceptance:adoption', 'test:acceptance:package']) {
  const result = spawnSync('pnpm', ['run', name], { cwd: root, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
  const log = `${result.stdout ?? ''}${result.stderr ?? ''}${result.error?.message ?? ''}`;
  writeFileSync(join(artifacts, `${name.replaceAll(':', '-')}.log`), log);
  process.stdout.write(log);
  const skipped = name === 'test:tools' ? Number(log.match(/^# skipped (\d+)$/m)?.[1] ?? NaN) : 0;
  const status = result.status !== 0 ? 'failed' : skipped !== 0 ? 'uncovered' : 'passed';
  checks.push({ name, status, exitCode: result.status, skipped: Number.isNaN(skipped) ? null : skipped });
}
const status = checks.some(c => c.status === 'failed') ? 'failed' : checks.some(c => c.status === 'uncovered') ? 'uncovered' : 'passed';
const report = { status, at: new Date().toISOString(), node: process.version, platform: process.platform, checks };
writeFileSync(join(artifacts, 'acceptance.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
process.exitCode = status === 'failed' ? 1 : status === 'uncovered' ? 2 : 0;
