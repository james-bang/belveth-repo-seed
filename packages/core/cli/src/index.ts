import { existsSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { Command, CommanderError } from 'commander';
import { ALL_BUNDLES, ALL_PACKAGES, resolvePackageSelection } from '../../../bundle/default/src/index.ts';
import {
  CONFIG_PATH,
  LOCKFILE_PATH,
  applyAdoptionPlan,
  applyWirePlan,
  planAdoption,
  planWiring,
  probeHost,
  readHostLockfile,
  readHostProfile,
  runDoctor,
  type AdoptionPlan,
  type CiProviderOption,
  type DoctorReport,
  type HookProviderOption,
  type WirePlan,
} from '../../adoption/src/index.ts';
import {
  computeChangeScope,
  resolveAutoBaseRef,
  runGateChecks,
  runUnifiedGates,
  type GateMode,
  type GateRunSummary,
  type GatesRunReport,
} from '../../../verification/gates/src/index.ts';

export const SEED_VERSION = '2.0.0-alpha.0';

const KNOWN_PACKAGE_IDS = new Set(ALL_PACKAGES.map((p) => p.id));

function resolveProjectRoot(dirOption: string): string {
  const full = resolve(dirOption);
  if (!existsSync(full)) {
    throw new Error(`Project directory does not exist: ${dirOption}`);
  }
  return realpathSync(full);
}

function assertKnownProfilePackages(packages: readonly string[]): void {
  const unknown = packages.filter((id) => !KNOWN_PACKAGE_IDS.has(id));
  if (unknown.length > 0) {
    throw new Error(
      `Unknown package ID(s) in ${CONFIG_PATH}: ${unknown.join(', ')}. Available: ${[...KNOWN_PACKAGE_IDS].join(', ')}`,
    );
  }
}

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  const sa = new Set(a);
  const sb = new Set(b);
  if (sa.size !== sb.size) return false;
  for (const item of sa) {
    if (!sb.has(item)) return false;
  }
  return true;
}

function formatPlanText(plan: AdoptionPlan, options: { dryRun: boolean; writesConfig: boolean }): string {
  const counts = new Map<string, number>();
  for (const op of plan.operations) {
    counts.set(op.action, (counts.get(op.action) ?? 0) + 1);
  }
  const lines: string[] = [
    `${options.dryRun ? '[dry-run] ' : ''}repo-seed ${plan.mode}: bundles=[${plan.profile.bundles.join(', ')}] packages=[${plan.profile.packages.join(', ')}]`,
    `Summary: create=${String(counts.get('create') ?? 0)} update=${String(counts.get('update') ?? 0)} update-slot=${String(counts.get('update-slot') ?? 0)} symlink=${String(counts.get('symlink') ?? 0)} preserve=${String(counts.get('preserve') ?? 0)} conflict=${String(counts.get('conflict') ?? 0)}`,
    `Metadata: ${options.writesConfig ? `${CONFIG_PATH} (write), ` : `${CONFIG_PATH} (untouched), `}${LOCKFILE_PATH} (sync)`,
  ];

  for (const op of plan.operations) {
    if (op.action === 'create' || op.action === 'update' || op.action === 'update-slot') {
      lines.push(`  [${op.action}] ${op.path} (${op.zone}, ${op.packageId})`);
    } else if (op.action === 'symlink') {
      lines.push(`  [symlink] ${op.path} -> ${op.target}`);
    } else if (op.action === 'conflict') {
      lines.push(`  [CONFLICT] ${op.path}: ${op.reason}`);
    } else if (op.action === 'advisory') {
      lines.push(`  [advisory] ${op.path}: ${op.message}`);
    }
  }
  return lines.join('\n');
}

function formatLintText(summary: GateRunSummary): string {
  const lines: string[] = [];
  for (const result of summary.results) {
    lines.push(`[${result.status}] ${result.checkId} (${String(result.filesChecked)} files)`);
    for (const d of result.diagnostics) {
      lines.push(`  ${d.file}:${String(d.line)}:${String(d.column)} ${d.code}: ${d.message}`);
    }
  }
  lines.push(`${summary.status}: ${String(summary.totalFilesChecked)} files checked`);
  return lines.join('\n');
}

function formatDoctorText(report: DoctorReport): string {
  if (report.issues.length === 0) return 'doctor: ok (no issues found)';
  const lines = report.issues.map((i) => `[${i.severity}] ${i.code}${i.path ? ` (${i.path})` : ''}: ${i.message}`);
  lines.push(report.ok ? 'doctor: ok (warnings only)' : 'doctor: failed');
  return lines.join('\n');
}

function formatGatesText(report: GatesRunReport): string {
  const lines: string[] = [
    `${report.dryRun ? '[dry-run] ' : ''}repo-seed gates (${report.mode})${report.docsOnlyScope ? ' [docs-only scope]' : ''}`,
  ];
  for (const step of report.steps) {
    const cmdInfo = step.command ? ` (${step.command})` : '';
    const reasonInfo = step.reason ? ` — ${step.reason}` : '';
    lines.push(`  [${step.status}] ${step.id}${cmdInfo} (${String(step.durationMs)}ms)${reasonInfo}`);
    for (const d of step.diagnostics ?? []) {
      lines.push(`    ${d.file}:${String(d.line)}:${String(d.column)} ${d.code}: ${d.message}`);
    }
    if (step.status === 'failed' && step.output) {
      for (const outLine of step.output.split('\n').slice(0, 12)) {
        lines.push(`    | ${outLine}`);
      }
    }
  }
  lines.push(`gates: ${report.status}`);
  return lines.join('\n');
}

function formatWireText(plan: WirePlan, dryRun: boolean): string {
  const lines: string[] = [
    `${dryRun ? '[dry-run] ' : ''}repo-seed wire: hooks=${plan.hookProvider} ci=${plan.ciProvider}`,
  ];
  for (const op of plan.operations) {
    lines.push(`  [${op.action}] ${op.path}: ${op.reason}`);
  }
  if (plan.operations.length === 0) {
    lines.push('  (no wiring operations)');
  }
  return lines.join('\n');
}

export function buildCli(): Command {
  const program = new Command()
    .name('repo-seed')
    .description('Install, verify, and upgrade DSH-aligned AI-native repository harness packages')
    .version(SEED_VERSION)
    .option('--project <dir>', 'Target project directory', process.cwd())
    .option('--json', 'Output machine-readable JSON')
    .exitOverride();

  program
    .command('init')
    .description('Probe the host repository and install selected bundles/packages')
    .option('--bundle <names>', 'Comma-separated bundles (default: default)')
    .option('--packages <ids>', 'Comma-separated package IDs (e.g. instructions/root,docs/conventions)')
    .option('--public-content', 'Enable seed-public-content-check in docs/conventions', false)
    .option('--dry-run', 'Preview planned file operations without writing', false)
    .action((opts: { bundle?: string; packages?: string; publicContent?: boolean; dryRun?: boolean }, cmd: Command) => {
      const globals = cmd.optsWithGlobals<{ project: string; json?: boolean }>();
      const root = resolveProjectRoot(globals.project);
      const existingProfile = readHostProfile(root);
      const existingLock = readHostLockfile(root);

      const explicitSelection = opts.bundle !== undefined || opts.packages !== undefined;
      const selection = resolvePackageSelection({
        bundles: opts.bundle ? opts.bundle.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
        packages: opts.packages ? opts.packages.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
      });

      if (existingProfile) {
        assertKnownProfilePackages(existingProfile.packages);
        if (explicitSelection && !sameStringSet(existingProfile.packages, selection.packages)) {
          throw new Error(
            `${CONFIG_PATH} already exists with packages [${existingProfile.packages.join(', ')}]. Use "repo-seed add <target>" to add bundles or packages, or edit ${CONFIG_PATH} directly.`,
          );
        }
      }

      const baseProfile = existingProfile ?? probeHost(root, selection);
      const mergedOptions = {
        ...baseProfile.options,
        ...selection.options,
        ...(opts.publicContent ? { public_content: true } : {}),
      };
      const profile = { ...baseProfile, options: mergedOptions };
      const writesConfig =
        !existingProfile || Boolean(opts.publicContent) || Object.keys(selection.options).length > 0;

      const plan = planAdoption({
        repoRoot: root,
        seedVersion: SEED_VERSION,
        profile,
        lockfile: existingLock,
        packages: ALL_PACKAGES,
        mode: 'init',
      });
      if (!plan.hasConflicts) {
        applyAdoptionPlan(root, plan, { dryRun: Boolean(opts.dryRun), writeConfig: writesConfig });
      } else {
        process.exitCode = 1;
      }

      if (globals.json) {
        process.stdout.write(`${JSON.stringify({ dryRun: Boolean(opts.dryRun), writesConfig, plan }, null, 2)}\n`);
      } else {
        process.stdout.write(`${formatPlanText(plan, { dryRun: Boolean(opts.dryRun), writesConfig })}\n`);
      }
    });

  program
    .command('add')
    .description('Add a bundle or capability package to an initialized repository')
    .argument('<target>', 'Bundle name (e.g. bundle/default) or package id (e.g. docs/conventions)')
    .option('--dry-run', 'Preview without writing', false)
    .action((target: string, opts: { dryRun?: boolean }, cmd: Command) => {
      const globals = cmd.optsWithGlobals<{ project: string; json?: boolean }>();
      const root = resolveProjectRoot(globals.project);
      const existingProfile = readHostProfile(root);
      if (!existingProfile) {
        throw new Error(`No ${CONFIG_PATH} found. Run repo-seed init first.`);
      }
      assertKnownProfilePackages(existingProfile.packages);
      const existingLock = readHostLockfile(root);

      const bundleCandidate = target.replace(/^bundle\//, '');
      const isBundle = ALL_BUNDLES.some((b) => b.id === bundleCandidate);
      const added = resolvePackageSelection(
        isBundle ? { bundles: [bundleCandidate] } : { packages: [target] },
      );

      const nextProfile = {
        ...existingProfile,
        bundles: [...new Set([...existingProfile.bundles, ...added.bundles])],
        packages: [...new Set([...existingProfile.packages, ...added.packages])],
        options: { ...existingProfile.options, ...added.options },
      };

      const plan = planAdoption({
        repoRoot: root,
        seedVersion: SEED_VERSION,
        profile: nextProfile,
        lockfile: existingLock,
        packages: ALL_PACKAGES,
        mode: 'init',
      });
      if (!plan.hasConflicts) {
        applyAdoptionPlan(root, plan, { dryRun: Boolean(opts.dryRun), writeConfig: true });
      } else {
        process.exitCode = 1;
      }

      if (globals.json) {
        process.stdout.write(`${JSON.stringify({ dryRun: Boolean(opts.dryRun), writesConfig: true, plan }, null, 2)}\n`);
      } else {
        process.stdout.write(`${formatPlanText(plan, { dryRun: Boolean(opts.dryRun), writesConfig: true })}\n`);
      }
    });

  program
    .command('upgrade')
    .description('Upgrade managed skills and slotted AGENTS.md blocks without overwriting host-owned rules')
    .option('--dry-run', 'Preview planned upgrades without writing', false)
    .option('--advise', 'Report upstream starter updates for host-owned files', false)
    .action((opts: { dryRun?: boolean; advise?: boolean }, cmd: Command) => {
      const globals = cmd.optsWithGlobals<{ project: string; json?: boolean }>();
      const root = resolveProjectRoot(globals.project);
      const profile = readHostProfile(root);
      if (!profile) {
        throw new Error(`No ${CONFIG_PATH} found. Run repo-seed init first.`);
      }
      assertKnownProfilePackages(profile.packages);
      const lockfile = readHostLockfile(root);

      const plan = planAdoption({
        repoRoot: root,
        seedVersion: SEED_VERSION,
        profile,
        lockfile,
        packages: ALL_PACKAGES,
        mode: 'upgrade',
        advise: Boolean(opts.advise),
      });

      if (!plan.hasConflicts) {
        applyAdoptionPlan(root, plan, { dryRun: Boolean(opts.dryRun), writeConfig: false });
      } else {
        process.exitCode = 1;
      }

      if (globals.json) {
        process.stdout.write(`${JSON.stringify({ dryRun: Boolean(opts.dryRun), writesConfig: false, plan }, null, 2)}\n`);
      } else {
        process.stdout.write(`${formatPlanText(plan, { dryRun: Boolean(opts.dryRun), writesConfig: false })}\n`);
      }
    });

  program
    .command('lint')
    .description('Run built-in repository harness checks for active packages')
    .argument('[path]', 'Optional project-relative file or directory scope')
    .option('--base <commit>', 'Trusted pre-change Git commit for archived note verification')
    .option('--cached', 'Inspect staged Git index entries where supported (e.g. translation-pairing, rescope-vendor)', false)
    .option('--check <ids>', 'Comma-separated check IDs to run (defaults to all checks from active packages)')
    .action((targetPath: string | undefined, opts: { base?: string; cached?: boolean; check?: string }, cmd: Command) => {
      const globals = cmd.optsWithGlobals<{ project: string; json?: boolean }>();
      const root = resolveProjectRoot(globals.project);
      const profile = readHostProfile(root);
      if (!profile) {
        throw new Error(`No ${CONFIG_PATH} found. Run repo-seed init first.`);
      }
      assertKnownProfilePackages(profile.packages);

      const enabled = new Set(profile.packages);
      const allActiveChecks = ALL_PACKAGES.filter((p) => enabled.has(p.id)).flatMap((p) => p.checks ?? []);
      let checks = allActiveChecks;
      if (opts.check) {
        const requested = opts.check
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        const availableIds = new Set(allActiveChecks.map((c) => c.id));
        const unknown = requested.filter((id) => !availableIds.has(id));
        if (unknown.length > 0) {
          throw new Error(
            `Unknown or inactive check ID(s): ${unknown.join(', ')}. Active checks: ${[...availableIds].join(', ')}`,
          );
        }
        const wanted = new Set(requested);
        checks = allActiveChecks.filter((c) => wanted.has(c.id));
      }
      const summary = runGateChecks(
        { repoRoot: root, profile, targetPath, baseCommit: opts.base, cached: Boolean(opts.cached) },
        checks,
      );

      if (summary.status === 'findings') process.exitCode = 1;
      if (globals.json) {
        process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
      } else {
        process.stdout.write(`${formatLintText(summary)}\n`);
      }
    });

  program
    .command('change-scope')
    .description('Report committed diff paths and dirty worktree layers as JSON')
    .requiredOption('--base <ref>', 'Verified base ref or commit')
    .option('--head <ref>', 'Target head ref or commit', 'HEAD')
    .action((opts: { base: string; head: string }, cmd: Command) => {
      const globals = cmd.optsWithGlobals<{ project: string }>();
      const root = resolveProjectRoot(globals.project);
      const report = computeChangeScope(root, opts.base, opts.head);
      process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    });

  program
    .command('doctor')
    .description('Diagnose unconfigured host commands, missing artifacts, managed-file drift, and symlinks')
    .action((_opts: unknown, cmd: Command) => {
      const globals = cmd.optsWithGlobals<{ project: string; json?: boolean }>();
      const root = resolveProjectRoot(globals.project);
      const profile = readHostProfile(root);
      if (!profile) {
        throw new Error(`No ${CONFIG_PATH} found. Run repo-seed init first.`);
      }
      const lockfile = readHostLockfile(root);
      const report = runDoctor(root, profile, lockfile, KNOWN_PACKAGE_IDS);

      if (!report.ok) process.exitCode = 1;
      if (globals.json) {
        process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
      } else {
        process.stdout.write(`${formatDoctorText(report)}\n`);
      }
    });

  program
    .command('gates')
    .description('Orchestrate built-in harness checks together with host lint, test, and real-entry commands')
    .option('--mode <mode>', 'Gate execution mode: fast, ci, or full', 'fast')
    .option('--base <ref>', 'Verified Git base ref for change-scope filtering and archived-note checks')
    .option('--auto-base', 'Auto-resolve pre-push base ref (@{upstream} -> origin/<default> -> <default> -> HEAD~1)', false)
    .option('--path <path>', 'Optional project-relative scope passed to built-in checks')
    .option('--dry-run', 'Show planned gate steps without executing host commands', false)
    .option('--fail-fast', 'Stop on the first failing gate step', false)
    .action(
      (
        opts: { mode: string; base?: string; autoBase?: boolean; path?: string; dryRun?: boolean; failFast?: boolean },
        cmd: Command,
      ) => {
        const globals = cmd.optsWithGlobals<{ project: string; json?: boolean }>();
        const root = resolveProjectRoot(globals.project);
        const profile = readHostProfile(root);
        if (!profile) {
          throw new Error(`No ${CONFIG_PATH} found. Run repo-seed init first.`);
        }
        assertKnownProfilePackages(profile.packages);

        if (opts.mode !== 'fast' && opts.mode !== 'ci' && opts.mode !== 'full') {
          throw new Error(`Invalid --mode "${opts.mode}". Expected fast, ci, or full.`);
        }
        const mode: GateMode = opts.mode;

        const resolvedBase =
          opts.base ?? (opts.autoBase ? resolveAutoBaseRef(root, profile.host.default_branch) : undefined);

        const enabled = new Set(profile.packages);
        const checks = ALL_PACKAGES.filter((p) => enabled.has(p.id)).flatMap((p) => p.checks ?? []);
        const report = runUnifiedGates({
          repoRoot: root,
          profile,
          checks,
          mode,
          baseRef: resolvedBase,
          targetPath: opts.path,
          dryRun: Boolean(opts.dryRun),
          failFast: Boolean(opts.failFast),
          computeScope: computeChangeScope,
        });

        if (report.status === 'failed') process.exitCode = 1;
        if (globals.json) {
          process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
        } else {
          process.stdout.write(`${formatGatesText(report)}\n`);
        }
      },
    );

  program
    .command('wire')
    .description('Non-destructively wire Git hooks (lefthook / pre-commit) and GitHub Actions CI from active packages')
    .argument('[target]', 'What to wire: hooks, ci, or all', 'all')
    .option('--hooks <provider>', 'Hook provider: auto, lefthook, pre-commit, or none', 'auto')
    .option('--ci <provider>', 'CI provider: github or none', 'github')
    .option('--dry-run', 'Preview planned hook/CI files without writing', false)
    .option('--force', 'Overwrite conflicting managed or existing wiring files', false)
    .action(
      (
        target: string,
        opts: { hooks: string; ci: string; dryRun?: boolean; force?: boolean },
        cmd: Command,
      ) => {
        const globals = cmd.optsWithGlobals<{ project: string; json?: boolean }>();
        const root = resolveProjectRoot(globals.project);
        const profile = readHostProfile(root);
        if (!profile) {
          throw new Error(`No ${CONFIG_PATH} found. Run repo-seed init first.`);
        }
        assertKnownProfilePackages(profile.packages);

        if (target !== 'all' && target !== 'hooks' && target !== 'ci') {
          throw new Error(`Invalid wire target "${target}". Expected hooks, ci, or all.`);
        }
        if (opts.hooks !== 'auto' && opts.hooks !== 'lefthook' && opts.hooks !== 'pre-commit' && opts.hooks !== 'none') {
          throw new Error(`Invalid --hooks "${opts.hooks}". Expected auto, lefthook, pre-commit, or none.`);
        }
        if (opts.ci !== 'github' && opts.ci !== 'none') {
          throw new Error(`Invalid --ci "${opts.ci}". Expected github or none.`);
        }

        const hookProvider: HookProviderOption = target === 'ci' ? 'none' : opts.hooks;
        const ciProvider: CiProviderOption = target === 'hooks' ? 'none' : opts.ci;

        const plan = planWiring({
          repoRoot: root,
          profile,
          packages: ALL_PACKAGES,
          seedVersion: SEED_VERSION,
          hooks: hookProvider,
          ci: ciProvider,
          force: Boolean(opts.force),
        });

        if (!plan.hasConflicts) {
          applyWirePlan(root, plan, { dryRun: Boolean(opts.dryRun) });
        } else {
          process.exitCode = 1;
        }

        if (globals.json) {
          process.stdout.write(`${JSON.stringify({ dryRun: Boolean(opts.dryRun), plan }, null, 2)}\n`);
        } else {
          process.stdout.write(`${formatWireText(plan, Boolean(opts.dryRun))}\n`);
        }
      },
    );

  return program;
}

export function runCli(argv: readonly string[] = process.argv): void {
  process.stdout.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EPIPE') process.exit(0);
    throw error;
  });

  const program = buildCli();
  try {
    if (argv.length <= 2) {
      program.outputHelp();
      return;
    }
    program.parse([...argv]);
  } catch (error) {
    if (error instanceof CommanderError && error.exitCode === 0) return;
    const message = error instanceof Error ? error.message : String(error);
    if (argv.includes('--json')) {
      process.stdout.write(`${JSON.stringify({ status: 'failed', error: message })}\n`);
    } else {
      process.stderr.write(`error: ${message}\n`);
    }
    process.exitCode = 2;
  }
}
