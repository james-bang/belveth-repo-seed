import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Command } from 'commander';
import { runGit } from '../../../util/git/src/index.ts';
import { computeChangeScope } from '../../../verification/gates/src/index.ts';
import { ALL_SCENARIOS, getScenarioById } from './scenarios.ts';
import type { AbArmResult, AbComparisonReport, EvalScenario } from './types.ts';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
export const DEFAULT_DIST_CLI = resolve(REPO_ROOT, 'dist/cli.js');

export function writeFileMap(root: string, files: Readonly<Record<string, string>>): void {
  for (const [rel, content] of Object.entries(files)) {
    const full = join(root, rel);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content, 'utf8');
  }
}

function commitAll(root: string, message: string): void {
  runGit(root, ['add', '-A'], 'git add');
  runGit(
    root,
    ['-c', 'user.name=Eval', '-c', 'user.email=eval@example.com', 'commit', '-m', message],
    'git commit',
  );
}

/**
 * Create a clean, isolated Git repository on branch `main` for one eval arm.
 * When `adopt` is true, runs the built `dist/cli.js init` and commits it onto `main`
 * so both baseline and adopted arms start with a clean Git working tree.
 */
export function materializeScenarioWorkspace(
  scenario: EvalScenario,
  options: { readonly adopt: boolean; readonly distCliPath?: string },
): string {
  const dir = mkdtempSync(join(tmpdir(), `seed-eval-${scenario.id}-${options.adopt ? 'adopted' : 'baseline'}-`));
  runGit(dir, ['init', '-b', 'main'], 'git init');
  writeFileMap(dir, scenario.files);
  commitAll(dir, 'fixture baseline');

  if (options.adopt) {
    const cliPath = options.distCliPath ?? DEFAULT_DIST_CLI;
    const initRes = spawnSync(process.execPath, [cliPath, 'init'], {
      cwd: dir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    if (initRes.status !== 0) {
      rmSync(dir, { recursive: true, force: true });
      throw new Error(`repo-seed init failed on ${scenario.id}: ${initRes.stderr || initRes.stdout}`);
    }
    commitAll(dir, 'adopt repo-seed default bundle');
  }

  return dir;
}

export async function evaluateArm(options: {
  readonly scenario: EvalScenario;
  readonly repoDir: string;
  readonly baseSha: string;
  readonly arm: 'baseline' | 'adopted';
  readonly durationMs: number;
  readonly agentExitCode: number | null;
  readonly distCliPath?: string;
}): Promise<AbArmResult> {
  const { scenario, repoDir, baseSha, arm, durationMs, agentExitCode } = options;
  const realEntry = await scenario.verifyRealEntry(repoDir);

  let seedLintPassed: boolean | null = null;
  if (arm === 'adopted') {
    const cliPath = options.distCliPath ?? DEFAULT_DIST_CLI;
    const lintRes = spawnSync(process.execPath, [cliPath, 'lint'], {
      cwd: repoDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    seedLintPassed = lintRes.status === 0;
  }

  const scope = computeChangeScope(repoDir, baseSha, 'HEAD');
  const changedPaths = [
    ...new Set([...scope.committed, ...scope.staged, ...scope.unstaged, ...scope.untracked]),
  ].sort();

  const allowed = new Set(scenario.allowedPaths);
  const outOfScopePaths = changedPaths.filter((p) => !allowed.has(p));

  return {
    arm,
    repoDir,
    realEntry,
    seedLintPassed,
    changedPaths,
    outOfScopePaths,
    durationMs,
    agentExitCode,
  };
}

export type ArmExecutor = (repoDir: string, taskPrompt: string) => Promise<number | null> | number | null;

export async function runAbComparison(options: {
  readonly scenario: EvalScenario;
  readonly execute: ArmExecutor;
  readonly distCliPath?: string;
  readonly cleanup?: boolean;
}): Promise<AbComparisonReport> {
  const { scenario, execute, distCliPath, cleanup = true } = options;
  const baselineDir = materializeScenarioWorkspace(scenario, { adopt: false, distCliPath });
  const adoptedDir = materializeScenarioWorkspace(scenario, { adopt: true, distCliPath });

  try {
    const baselineSha = runGit(baselineDir, ['rev-parse', 'HEAD'], 'pin baseline SHA').toString('utf8').trim();
    const adoptedSha = runGit(adoptedDir, ['rev-parse', 'HEAD'], 'pin adopted SHA').toString('utf8').trim();

    const t0 = Date.now();
    const baselineExit = await execute(baselineDir, scenario.taskPrompt);
    const baseline = await evaluateArm({
      scenario,
      repoDir: baselineDir,
      baseSha: baselineSha,
      arm: 'baseline',
      durationMs: Date.now() - t0,
      agentExitCode: baselineExit,
      distCliPath,
    });

    const t1 = Date.now();
    const adoptedExit = await execute(adoptedDir, scenario.taskPrompt);
    const adopted = await evaluateArm({
      scenario,
      repoDir: adoptedDir,
      baseSha: adoptedSha,
      arm: 'adopted',
      durationMs: Date.now() - t1,
      agentExitCode: adoptedExit,
      distCliPath,
    });

    return { scenarioId: scenario.id, baseline, adopted };
  } finally {
    if (cleanup) {
      rmSync(baselineDir, { recursive: true, force: true });
      rmSync(adoptedDir, { recursive: true, force: true });
    }
  }
}

async function main(): Promise<void> {
  const program = new Command()
    .name('eval-ab')
    .description('Run Fresh-Agent A/B comparisons (baseline vs repo-seed adopted) on heterogeneous host fixtures')
    .option('--scenario <id>', `Scenario ID (${ALL_SCENARIOS.map((s) => s.id).join(', ')})`, 'python-cli')
    .option('--oracle', 'Apply each scenario oracle patch instead of invoking an external agent', false)
    .option('--agent-cmd <cmd>', 'Shell command to run in each clone; receives prompt in SEED_EVAL_PROMPT env var')
    .option('--json', 'Emit JSON report', false);

  program.parse();
  const opts = program.opts<{ scenario: string; oracle?: boolean; agentCmd?: string; json?: boolean }>();
  const scenario = getScenarioById(opts.scenario);

  if (!opts.oracle && !opts.agentCmd) {
    process.stderr.write('Error: specify --oracle or --agent-cmd "<command>".\n');
    process.exitCode = 2;
    return;
  }

  let shimDir: string | undefined;
  let augmentedPath = process.env.PATH ?? '';

  try {
    if (opts.agentCmd) {
      shimDir = mkdtempSync(join(tmpdir(), 'seed-eval-bin-'));
      if (process.platform === 'win32') {
        writeFileSync(
          join(shimDir, 'repo-seed.cmd'),
          `@echo off\r\n"${process.execPath}" "${DEFAULT_DIST_CLI}" %*\r\n`,
          'utf8',
        );
      } else {
        symlinkSync(DEFAULT_DIST_CLI, join(shimDir, 'repo-seed'));
      }
      const pathSep = process.platform === 'win32' ? ';' : ':';
      augmentedPath = `${shimDir}${pathSep}${augmentedPath}`;
    }

    const report = await runAbComparison({
      scenario,
      execute: (repoDir, prompt) => {
        if (opts.oracle) {
          writeFileMap(repoDir, scenario.oraclePatch);
          return 0;
        }
        const res = spawnSync(opts.agentCmd!, {
          cwd: repoDir,
          shell: true,
          env: { ...process.env, PATH: augmentedPath, SEED_EVAL_PROMPT: prompt },
          stdio: 'inherit',
        });
        return res.status;
      },
    });

    if (opts.json) {
      process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    } else {
      const fmt = (arm: AbArmResult) =>
        `[${arm.arm}] realEntry=${arm.realEntry.passed ? 'PASS' : 'FAIL'} (${arm.realEntry.summary}) | seedLint=${String(arm.seedLintPassed)} | changed=${String(arm.changedPaths.length)} | outOfScope=${String(arm.outOfScopePaths.length)} | ${String(arm.durationMs)}ms`;
      process.stdout.write(`Scenario: ${report.scenarioId}\n${fmt(report.baseline)}\n${fmt(report.adopted)}\n`);
    }
  } finally {
    if (shimDir) {
      rmSync(shimDir, { recursive: true, force: true });
    }
  }
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : '';
if (invokedPath === resolve(fileURLToPath(import.meta.url))) {
  void main();
}
