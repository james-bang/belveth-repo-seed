import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { adoptionCaseIds } from './adoption/cases.ts';
import { reportContext, writeArtifact, writeReport } from './report.ts';

const acceptanceGroups = {
  workspace: ['test:acceptance:workspace'],
  notes: ['test:acceptance:notes'],
  adoption: ['test:acceptance:adoption'],
  package: ['test:acceptance:package', 'test:journeys'],
  modules: ['test:acceptance:modules'],
} as const;
const sharedPackChecks = [...acceptanceGroups.notes, ...acceptanceGroups.adoption, ...acceptanceGroups.package] as const;
const acceptanceChecks = [...acceptanceGroups.workspace, ...sharedPackChecks, ...acceptanceGroups.modules] as const;
const sourceChecks = ['test:module', 'test:integration'] as const;
const docsChecks = ['build', 'test:docs'] as const;
const staticChecks = [...docsChecks, 'lint'] as const;
const groups = {
  docs: docsChecks,
  static: staticChecks,
  core: [...staticChecks, ...sourceChecks],
  acceptance: ['build', ...acceptanceChecks],
  ...acceptanceGroups,
  package: ['build', ...acceptanceGroups.package],
} as const;
const full = [...groups.core, ...acceptanceChecks];
const [flag, value, ...rest] = process.argv.slice(2);
if (rest.length || (flag !== undefined && (flag !== '--group' || !value || !Object.hasOwn(groups, value)))) {
  throw new Error(`Usage: node tests/acceptance/all.ts [--group <${Object.keys(groups).join('|')}>]`);
}
const group = value as keyof typeof groups | undefined;
const names = group ? groups[group] : full;
type Check = typeof full[number];
const root = resolve(import.meta.dirname, '../..');
const artifacts = join(root, '.artifacts');
const source = reportContext(root);
const scratch = mkdtempSync(join(tmpdir(), 'seed-checks-'));
const sourceReports = new Map<Check, string>(sourceChecks.map(name => [name, join(scratch, name.replace(':', '-') + '.json')]));
const adoptionReport = join(scratch, 'adoption.json');
const environment = { ...process.env };
for (const name of ['SEED_TOOL_TEST_REPORT', 'SEED_TOOL_TEST_CONCURRENCY', 'SEED_ADOPTION_REPORT_PATH', 'SEED_ACCEPTANCE_PREBUILT', 'SEED_ACCEPTANCE_TARBALL']) {
  delete environment[name];
}
type Status = 'passed' | 'failed' | 'uncovered';
type TestCount = { tests?: number; skipped?: number; todo?: number };
type Result = { name: Check; status: Status; exitCode: number | null; skipped: number | null; seconds: number };

async function run(name: string, args: string[], env = environment) {
  console.log(`Running ${name}`);
  const started = performance.now();
  const chunks: string[] = [];
  const exitCode = await new Promise<number | null>(done => {
    const child = spawn('pnpm', args, { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
    for (const stream of [child.stdout, child.stderr]) {
      stream.setEncoding('utf8').on('data', (chunk: string) => {
        chunks.push(chunk);
        process.stdout.write(chunk);
      });
    }
    child.on('error', error => {
      chunks.push(error.message + '\n');
      console.error(error.message);
    });
    child.on('close', done);
  });
  const seconds = Math.round(performance.now() - started) / 1000;
  writeArtifact(join(artifacts, `${name.replaceAll(':', '-')}.log`), chunks.join(''));
  console.log(`Finished ${name} in ${seconds}s (exit ${exitCode})`);
  return { exitCode, seconds };
}

async function check(name: Check, env = environment): Promise<Result> {
  const runResult = await run(name, ['run', name], env);
  let skipped: number | null = 0;
  let covered = true;
  const sourceReport = sourceReports.get(name);
  if (runResult.exitCode === 0 && sourceReport) {
    const report: { node?: TestCount; vitest?: TestCount } =
      existsSync(sourceReport) ? JSON.parse(readFileSync(sourceReport, 'utf8')) : {};
    const counts = [report.node, report.vitest];
    if (counts.every(count => count && Number.isSafeInteger(count.tests) && count.tests! > 0
      && Number.isSafeInteger(count.skipped) && count.skipped! >= 0
      && Number.isSafeInteger(count.todo) && count.todo! >= 0)) {
      skipped = counts.reduce((sum, count) => sum + count!.skipped! + count!.todo!, 0);
    } else {
      skipped = null;
    }
    covered = skipped === 0;
  }
  if (name === 'test:acceptance:adoption' && existsSync(adoptionReport)) {
    const bytes = readFileSync(adoptionReport, 'utf8');
    writeArtifact(join(artifacts, 'adoption-acceptance.json'), bytes);
    const report = JSON.parse(bytes);
    covered = report.complete === true && report.requestedCases === null
      && isDeepStrictEqual(report.exercisedCases?.toSorted(), adoptionCaseIds.toSorted());
  } else if (name === 'test:acceptance:adoption') {
    covered = false;
  }
  const status = runResult.exitCode !== 0 ? 'failed' : covered ? 'passed' : 'uncovered';
  return { name, status, ...runResult, skipped };
}

try {
  const results: Result[] = [];
  const checks: readonly Check[] = names;
  if (checks.includes('build')) {
    results.push(await check('build'));
  }

  const built = results.every(check => check.status === 'passed');
  let packFailed = !built;
  let tarball: string | undefined;
  const fromSharedPack = new Set<Check>(sharedPackChecks);
  if (built && checks.filter(name => fromSharedPack.has(name)).length > 1) {
    const pack = await run('pack', ['pack', '--config.ignore-scripts=true', '--pack-destination', scratch]);
    const tarballs = readdirSync(scratch).filter(file => file.endsWith('.tgz'));
    packFailed = pack.exitCode !== 0 || tarballs.length !== 1;
    if (!packFailed) tarball = join(scratch, tarballs[0]!);
  }

  const sourceBudget = Math.max(1, Math.floor(availableParallelism() / (group ? 1 : 3)));
  const sourceWorkers = Math.max(1, Math.floor(sourceBudget / sourceChecks.length));
  let previousSource: Promise<Result> | undefined;
  const remaining = checks.filter(name => name !== 'build');
  results.push(...await Promise.all(remaining.map(name => {
    const sourceReport = sourceReports.get(name);
    if (((name === 'test:docs' || sourceReport) && !built) || (fromSharedPack.has(name) && packFailed)) {
      return { name, status: 'uncovered', exitCode: null, skipped: null, seconds: 0 } as const;
    }
    const env = { ...environment };
    if (sourceReport) {
      env.SEED_ACCEPTANCE_PREBUILT = '1';
      env.SEED_TOOL_TEST_REPORT = sourceReport;
      env.SEED_TOOL_TEST_CONCURRENCY = String(sourceWorkers);
    }
    if (name === 'test:acceptance:adoption') env.SEED_ADOPTION_REPORT_PATH = adoptionReport;
    if (tarball && fromSharedPack.has(name)) env.SEED_ACCEPTANCE_TARBALL = tarball;
    if (sourceReport && sourceBudget === 1) {
      previousSource = previousSource ? previousSource.then(() => check(name, env)) : check(name, env);
      return previousSource;
    }
    return check(name, env);
  })));

  const status = packFailed || results.some(c => c.status === 'failed') ? 'failed'
    : results.some(c => c.status === 'uncovered') ? 'uncovered' : 'passed';
  const report = { ...source, group: group ?? 'all', status, at: new Date().toISOString(), node: process.version, platform: process.platform, checks: results };
  writeReport(join(artifacts, group ? `acceptance-${group}.json` : 'acceptance.json'), report);
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = status === 'failed' ? 1 : status === 'uncovered' ? 2 : 0;
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
