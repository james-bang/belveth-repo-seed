import { existsSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { Command, CommanderError } from 'commander';
import { ALL_BUNDLES, ALL_PACKAGES, resolvePackageSelection } from '../../../bundle/default/src/index.ts';
import {
  CONFIG_PATH,
  LOCKFILE_PATH,
  applyAdoptionPlan,
  planAdoption,
  probeHost,
  readHostLockfile,
  readHostProfile,
  runDoctor,
  type AdoptionPlan,
  type DoctorReport,
} from '../../adoption/src/index.ts';
import { computeChangeScope, runGateChecks, type GateRunSummary } from '../../../verification/gates/src/index.ts';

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
      const profile = opts.publicContent
        ? { ...baseProfile, options: { ...baseProfile.options, public_content: true } }
        : baseProfile;
      const writesConfig = !existingProfile || Boolean(opts.publicContent);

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
    .action((targetPath: string | undefined, opts: { base?: string }, cmd: Command) => {
      const globals = cmd.optsWithGlobals<{ project: string; json?: boolean }>();
      const root = resolveProjectRoot(globals.project);
      const profile = readHostProfile(root);
      if (!profile) {
        throw new Error(`No ${CONFIG_PATH} found. Run repo-seed init first.`);
      }
      assertKnownProfilePackages(profile.packages);

      const enabled = new Set(profile.packages);
      const checks = ALL_PACKAGES.filter((p) => enabled.has(p.id)).flatMap((p) => p.checks ?? []);
      const summary = runGateChecks({ repoRoot: root, profile, targetPath, baseCommit: opts.base }, checks);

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
