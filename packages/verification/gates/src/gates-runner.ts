import { spawnSync } from 'node:child_process';
import type {
  CheckContext,
  CheckDiagnostic,
  CommandBinding,
  HostProfile,
  SeedCheck,
} from '../../../core/adoption/src/index.ts';
import type { ChangeScopeReport } from './index.ts';

export type GateMode = 'fast' | 'ci' | 'full';
export type GateStepStatus = 'passed' | 'failed' | 'skipped' | 'planned';

export interface GateStepResult {
  readonly id: string;
  readonly kind: 'builtin' | 'host';
  readonly command?: string;
  readonly status: GateStepStatus;
  readonly durationMs: number;
  readonly reason?: string;
  readonly filesChecked?: number;
  readonly diagnostics?: readonly CheckDiagnostic[];
  readonly exitCode?: number | null;
  readonly output?: string;
}

export interface GatesRunReport {
  readonly schemaVersion: 1;
  readonly mode: GateMode;
  readonly dryRun: boolean;
  readonly status: 'passed' | 'failed';
  readonly scope?: ChangeScopeReport;
  readonly docsOnlyScope: boolean;
  readonly steps: readonly GateStepResult[];
}

export interface RunUnifiedGatesOptions {
  readonly repoRoot: string;
  readonly profile: HostProfile;
  readonly checks: readonly SeedCheck[];
  readonly mode: GateMode;
  readonly baseRef?: string;
  readonly targetPath?: string;
  readonly dryRun?: boolean;
  readonly failFast?: boolean;
  readonly computeScope: (repoRoot: string, baseRef: string, headRef?: string) => ChangeScopeReport;
}

const MAX_OUTPUT_CHARS = 4000;
const HOST_CMD_MAX_BUFFER = 16 * 1024 * 1024;

function trimOutput(stdout: string, stderr: string): string | undefined {
  const combined = [stdout.trim(), stderr.trim()].filter(Boolean).join('\n');
  if (!combined) return undefined;
  if (combined.length <= MAX_OUTPUT_CHARS) return combined;
  return `...(truncated)\n${combined.slice(combined.length - MAX_OUTPUT_CHARS)}`;
}

function isDocOrHarnessPath(relPath: string): boolean {
  return (
    relPath.endsWith('.md') ||
    relPath.endsWith('.mdx') ||
    relPath.endsWith('.i18n.yaml') ||
    relPath === '.agents/repo-seed.yml' ||
    relPath === '.agents/repo-seed.lock.json' ||
    relPath === 'CLAUDE.md' ||
    relPath === '.claude/skills'
  );
}

/**
 * Returns true when a verified change scope contains at least one changed path
 * and every changed path is documentation or repository-harness metadata.
 */
export function isDocsOnlyChangeScope(scope: ChangeScopeReport): boolean {
  const allPaths = [
    ...scope.committed,
    ...scope.staged,
    ...scope.unstaged,
    ...scope.untracked,
  ];
  if (allPaths.length === 0) return false;
  return allPaths.every((p) => isDocOrHarnessPath(p));
}

function runHostCommandStep(
  id: string,
  binding: CommandBinding,
  options: {
    readonly repoRoot: string;
    readonly dryRun: boolean;
    readonly skipReason?: string;
  },
): GateStepResult {
  if (binding.status === 'unconfigured') {
    return {
      id,
      kind: 'host',
      status: 'skipped',
      durationMs: 0,
      reason: `unconfigured: ${binding.reason}`,
    };
  }
  if (options.skipReason) {
    return {
      id,
      kind: 'host',
      command: binding.cmd,
      status: 'skipped',
      durationMs: 0,
      reason: options.skipReason,
    };
  }
  if (options.dryRun) {
    return {
      id,
      kind: 'host',
      command: binding.cmd,
      status: 'planned',
      durationMs: 0,
    };
  }

  const started = Date.now();
  const res = spawnSync(binding.cmd, {
    cwd: options.repoRoot,
    shell: true,
    encoding: 'utf8',
    maxBuffer: HOST_CMD_MAX_BUFFER,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const durationMs = Date.now() - started;

  if (res.error) {
    return {
      id,
      kind: 'host',
      command: binding.cmd,
      status: 'failed',
      durationMs,
      exitCode: res.status,
      reason: res.error.message,
      output: trimOutput(res.stdout ?? '', res.stderr ?? ''),
    };
  }

  const passed = res.status === 0;
  return {
    id,
    kind: 'host',
    command: binding.cmd,
    status: passed ? 'passed' : 'failed',
    durationMs,
    exitCode: res.status,
    output: trimOutput(res.stdout ?? '', res.stderr ?? ''),
  };
}

/**
 * Orchestrate built-in Repo Seed harness checks together with host native commands
 * (`lint`, `test_unit`, `verify_entry`) according to gate mode and optional Git change scope.
 */
export function runUnifiedGates(options: RunUnifiedGatesOptions): GatesRunReport {
  const dryRun = Boolean(options.dryRun);
  const failFast = Boolean(options.failFast);
  const scope = options.baseRef ? options.computeScope(options.repoRoot, options.baseRef, 'HEAD') : undefined;
  const docsOnlyScope = scope ? isDocsOnlyChangeScope(scope) : false;

  const steps: GateStepResult[] = [];
  let failed = false;

  const checkCtx: CheckContext = {
    repoRoot: options.repoRoot,
    profile: options.profile,
    targetPath: options.targetPath,
    baseCommit: options.baseRef,
  };

  for (const check of options.checks) {
    if (dryRun) {
      steps.push({
        id: check.id,
        kind: 'builtin',
        status: 'planned',
        durationMs: 0,
      });
      continue;
    }
    const started = Date.now();
    const res = check.run(checkCtx);
    const durationMs = Date.now() - started;
    const stepStatus: GateStepStatus =
      res.status === 'findings' ? 'failed' : res.status === 'skipped' ? 'skipped' : 'passed';
    if (stepStatus === 'failed') failed = true;
    steps.push({
      id: check.id,
      kind: 'builtin',
      status: stepStatus,
      durationMs,
      filesChecked: res.filesChecked,
      diagnostics: res.diagnostics,
      reason: res.summary,
    });
    if (failed && failFast) {
      return {
        schemaVersion: 1,
        mode: options.mode,
        dryRun,
        status: 'failed',
        scope,
        docsOnlyScope,
        steps,
      };
    }
  }

  const hostPlan: ReadonlyArray<{
    readonly id: string;
    readonly binding: CommandBinding;
    readonly skipReason?: string;
  }> = [
    {
      id: 'host:lint',
      binding: options.profile.host.commands.lint,
      skipReason:
        options.mode === 'fast' && docsOnlyScope
          ? 'docs/notes-only change scope (pass --mode full to run host commands)'
          : undefined,
    },
    {
      id: 'host:test_unit',
      binding: options.profile.host.commands.test_unit,
      skipReason:
        options.mode === 'fast' && docsOnlyScope
          ? 'docs/notes-only change scope (pass --mode full to run host commands)'
          : undefined,
    },
    {
      id: 'host:verify_entry',
      binding: options.profile.host.commands.verify_entry,
      skipReason:
        options.mode === 'fast'
          ? 'verify_entry runs in ci/full mode (pass --mode full to include)'
          : undefined,
    },
  ];

  for (const item of hostPlan) {
    const step = runHostCommandStep(item.id, item.binding, {
      repoRoot: options.repoRoot,
      dryRun,
      skipReason: item.skipReason,
    });
    steps.push(step);
    if (step.status === 'failed') {
      failed = true;
      if (failFast) break;
    }
  }

  return {
    schemaVersion: 1,
    mode: options.mode,
    dryRun,
    status: failed ? 'failed' : 'passed',
    scope,
    docsOnlyScope,
    steps,
  };
}
