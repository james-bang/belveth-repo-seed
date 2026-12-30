import {
  formatCommandSlot,
  type CheckContext,
  type RenderContext,
  type SeedArtifact,
  type SeedCheck,
  type SeedCheckResult,
  type SeedPackage,
} from '../../../core/adoption/src/index.ts';
import { cleanGitEnv, runGit, spawnGit } from '../../../util/git/src/index.ts';
export {
  isDocsOnlyChangeScope,
  runUnifiedGates,
  type GateMode,
  type GateStepResult,
  type GateStepStatus,
  type GatesRunReport,
  type RunUnifiedGatesOptions,
} from './gates-runner.ts';

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

export interface ChangeScopeReport {
  readonly schemaVersion: 1;
  readonly baseRef: string;
  readonly headRef: string;
  readonly baseSha: string;
  readonly headSha: string;
  readonly mergeBase: string;
  readonly committed: readonly string[];
  readonly staged: readonly string[];
  readonly unstaged: readonly string[];
  readonly untracked: readonly string[];
}

export interface GateRunSummary {
  readonly status: 'passed' | 'findings';
  readonly totalFilesChecked: number;
  readonly results: readonly SeedCheckResult[];
}

function splitNullPaths(buf: Buffer): string[] {
  return [...new Set(buf.toString('utf8').split('\0').filter(Boolean))].sort();
}

/**
 * Compute committed diff paths relative to merge-base plus current worktree layers
 * (staged, unstaged, untracked) using sandbox-safe Git execution.
 */
export function computeChangeScope(repoRoot: string, baseRef: string, headRef = 'HEAD'): ChangeScopeReport {
  const baseSha = runGit(repoRoot, ['rev-parse', '--verify', `${baseRef}^{commit}`], `resolve base ${baseRef}`)
    .toString('utf8')
    .trim();
  const headSha = runGit(repoRoot, ['rev-parse', '--verify', `${headRef}^{commit}`], `resolve head ${headRef}`)
    .toString('utf8')
    .trim();
  const mergeBase = runGit(repoRoot, ['merge-base', baseSha, headSha], 'compute merge-base')
    .toString('utf8')
    .trim();

  // Use --no-renames so renames (e.g. `git mv main.js README.md`) report BOTH old and new paths.
  const committed = splitNullPaths(
    runGit(repoRoot, ['diff', '--no-renames', '--name-only', '-z', mergeBase, headSha], 'list committed paths'),
  );
  const staged = splitNullPaths(
    runGit(repoRoot, ['diff', '--no-renames', '--cached', '--name-only', '-z'], 'list staged paths'),
  );
  const unstaged = splitNullPaths(
    runGit(repoRoot, ['diff', '--no-renames', '--name-only', '-z'], 'list unstaged paths'),
  );
  const untracked = splitNullPaths(
    runGit(repoRoot, ['ls-files', '--others', '--exclude-standard', '-z'], 'list untracked paths'),
  );

  return {
    schemaVersion: 1,
    baseRef,
    headRef,
    baseSha,
    headSha,
    mergeBase,
    committed,
    staged,
    unstaged,
    untracked,
  };
}

const ZERO_SHA = '0000000000000000000000000000000000000000';

/**
 * Resolve a trusted pre-push base ref when `--auto-base` is requested:
 * 1. Explicit hook-supplied `PRE_COMMIT_FROM_REF` (when non-zero and valid commit != HEAD).
 * 2. Branch tracking upstream (`@{upstream}`).
 * 3. Remote-tracking refs for the current branch or default branch across configured remotes
 *    (preferring `origin`, and picking the oldest ancestor among behind remotes so multi-commit pushes
 *    to non-origin remotes like `backup/main` are never truncated).
 * 4. Local `<defaultBranch>` when on a separate branch.
 * Never falls back to `HEAD~1`, because guessing only the last commit hides earlier commits in a
 * multi-commit push and would falsely treat code+doc pushes as docs-only.
 */
export function resolveAutoBaseRef(
  repoRoot: string,
  defaultBranch: string,
  envOverrides: Readonly<Record<string, string | undefined>> = process.env,
): string | undefined {
  const env = cleanGitEnv(repoRoot);
  const headRes = spawnGit(['-C', repoRoot, 'rev-parse', '--verify', 'HEAD^{commit}'], { env });
  if (headRes.error || headRes.status !== 0) return undefined;
  const headSha = headRes.stdout.toString('utf8').trim();

  const resolveCommit = (ref: string): string | undefined => {
    const res = spawnGit(['-C', repoRoot, 'rev-parse', '--verify', `${ref}^{commit}`], { env });
    if (res.error || res.status !== 0) return undefined;
    return res.stdout.toString('utf8').trim();
  };

  // 1. Pre-commit supplies exact push range via PRE_COMMIT_FROM_REF.
  const hookFrom = envOverrides.PRE_COMMIT_FROM_REF?.trim();
  if (hookFrom && hookFrom !== ZERO_SHA) {
    const sha = resolveCommit(hookFrom);
    if (sha && sha !== headSha) return hookFrom;
  }

  const branchRes = spawnGit(['-C', repoRoot, 'symbolic-ref', '--short', 'HEAD'], { env });
  const currentBranch = !branchRes.error && branchRes.status === 0 ? branchRes.stdout.toString('utf8').trim() : undefined;

  // 2. Compare `@{upstream}` and ALL remote-tracking refs for currentBranch / defaultBranch together
  //    so a narrower upstream (e.g. `origin/main` 1 commit behind) never hides commits missing on
  //    another push target (e.g. `backup/main` 2 commits behind).
  const remotesRes = spawnGit(['-C', repoRoot, 'for-each-ref', '--format=%(refname:short)', 'refs/remotes'], { env });
  const remoteRefs =
    !remotesRes.error && remotesRes.status === 0
      ? remotesRes.stdout
          .toString('utf8')
          .split('\n')
          .map((s) => s.trim())
          .filter((r) => Boolean(r) && !r.endsWith('/HEAD'))
      : [];

  const targetBranchNames = new Set<string>([defaultBranch, ...(currentBranch ? [currentBranch] : [])]);
  const candidateRefs: string[] = [];
  if (resolveCommit('@{upstream}')) {
    candidateRefs.push('@{upstream}');
  }
  for (const ref of remoteRefs) {
    const slashIdx = ref.indexOf('/');
    const branchPart = slashIdx === -1 ? ref : ref.slice(slashIdx + 1);
    if (targetBranchNames.has(branchPart)) {
      candidateRefs.push(ref);
    }
  }

  const behindCandidates: Array<{ readonly ref: string; readonly mergeBase: string; readonly distance: number }> = [];

  for (const ref of candidateRefs) {
    const sha = resolveCommit(ref);
    if (!sha || sha === headSha) continue;
    const mbRes = spawnGit(['-C', repoRoot, 'merge-base', sha, headSha], { env });
    if (mbRes.error || mbRes.status !== 0) continue;
    const mergeBase = mbRes.stdout.toString('utf8').trim();
    if (!mergeBase || mergeBase === headSha) continue;
    const countRes = spawnGit(['-C', repoRoot, 'rev-list', '--count', `${mergeBase}..${headSha}`], { env });
    const distance = !countRes.error && countRes.status === 0 ? Number.parseInt(countRes.stdout.toString('utf8').trim(), 10) : 0;
    behindCandidates.push({ ref, mergeBase, distance: Number.isNaN(distance) ? 0 : distance });
  }

  if (behindCandidates.length > 0) {
    // Pick the candidate covering the widest outgoing commit range so earlier commits are never missed.
    behindCandidates.sort((a, b) => b.distance - a.distance || a.ref.localeCompare(b.ref));
    return behindCandidates[0]!.ref;
  }

  // 3. Local defaultBranch when working on a feature branch.
  const localDefaultSha = resolveCommit(defaultBranch);
  if (localDefaultSha && localDefaultSha !== headSha) {
    return defaultBranch;
  }

  return undefined;
}

/** Run all checks registered by active packages and aggregate diagnostics. */
export function runGateChecks(ctx: CheckContext, checks: readonly SeedCheck[]): GateRunSummary {
  const results = checks.map((check) => check.run(ctx));
  const hasFindings = results.some((r) => r.status === 'findings');
  const totalFilesChecked = results.reduce((sum, r) => sum + r.filesChecked, 0);
  return {
    status: hasFindings ? 'findings' : 'passed',
    totalFilesChecked,
    results,
  };
}

const SEED_PRE_PUSH_CHECKS_SKILL = `---
name: seed-pre-push-checks
description: "Select and run the smallest relevant local tests and real-entry checks before pushing or claiming verification passed, grounded in verified Git change scope."
---

# Pre-Push Verification Selection

Run relevant local evidence once before pushing or claiming a fix works. Read host verification commands in [.agents/local/verify-matrix.md](../../local/verify-matrix.md) and \`AGENTS.md\`.

## 1. Inspect the outgoing scope

1. Confirm checkout and branch: \`git status --short --branch\`.
2. Inspect exact committed and worktree paths against the verified base branch:
   \`repo-seed change-scope --base <verified-base-ref>\`
3. After rebasing or merging a changed base, rerun change-scope and re-evaluate invalidated evidence.

## 2. Select narrow, high-signal evidence

- **Behavior changes**: run the owning unit/integration test AND verify through the real user-facing entry command (CLI, service endpoint, or rendered page). Confirm the regression test fails when the bug is reintroduced.
- **Shared interfaces or contracts**: trace direct consumers and run their owning tests.
- **Documentation or notes**: run \`repo-seed lint\` (or \`repo-seed gates --mode fast --base <verified-base-ref>\`) and verify any new commands/examples by running them.
- **Async, concurrency, or resource-owning tests**: apply [seed-ci-test-reliability](../seed-ci-test-reliability/SKILL.md) first.

## 3. Handle failures and report honestly

- Never push a failing relevant check hoping CI differs.
- Never use raw \`--force\`; use \`--force-with-lease=<branch>:<observed-oid>\` if a rewrite is authorized.
- Report exact commands executed, observed results, and every unverified area or skipped check explicitly.
`;

const SEED_CI_TEST_RELIABILITY_SKILL = `---
name: seed-ci-test-reliability
description: "Design and review tests and fixtures so they stay deterministic under CI concurrency, shared host resources, clocks, process-global state, subprocesses, and async teardown."
---

# Reliable CI Tests

Build tests that remain deterministic under concurrent workers and shared CI hosts, not only when run alone locally.

## Core isolation rules

1. **Allocate resources atomically**: bind loopback ports with \`0\` (read assigned port after listening); use private per-test temp dirs (\`mkdtemp\`); namespace sockets/DBs per test. Never probe a free port and bind it later.
2. **Contain process-global state**: prefer dependency injection over mutating \`env\`, \`cwd\`, clocks, or global singletons. When mutation is unavoidable, capture exact original presence/value and restore inside \`try/finally\`.
3. **Synchronize on observable state**: wait for readiness events, handshakes, or observable outputs — never fixed \`sleep\` calls. Use timeouts only as upper bounds.
4. **Keep expectations independent of run date**: freeze/inject clocks and set explicit timezone/locale whenever expected values depend on dates or relative ages.
5. **Dispose to quiescence**: close servers, kill child processes, and await full exit/close before the test finishes.
6. **Prove the regression with a negative control**: confirm the test actually fails when the bug is present.
7. **Reject flake-masking fixes**: do not mask deterministic bugs with arbitrary retries, global serialization, weakened assertions, or extra sleeps.
`;

function renderVerifyMatrixStarter(ctx: RenderContext): string {
  const cmds = ctx.profile.host.commands;
  return `# Local Verification Matrix

Host-owned verification guide read by \`seed-pre-push-checks\` and \`seed-ci-test-reliability\`.
Repo Seed never overwrites this file on upgrade.

## Commands (synced from \`.agents/repo-seed.yml\`)

- Lint / static check: ${formatCommandSlot(cmds.lint, 'lint')}
- Unit tests: ${formatCommandSlot(cmds.test_unit, 'test_unit')}
- Real entry verification: ${formatCommandSlot(cmds.verify_entry, 'verify_entry')}

## Real-entry verification & negative control

Document how to run the shipped entrypoint from outside internal mocks and verify one normal case plus one regression case:

1. Normal path: \`<fill in real user command and expected output/exit code>\`
2. Negative control: \`<describe how to prove the test fails when the bug returns>\`
`;
}

export const verificationGatesPackage: SeedPackage = {
  id: 'verification/gates',
  title: 'Change scope, verification selection & test reliability',
  summary: 'Unique owner of change-scope, gate runner, seed-pre-push-checks, seed-ci-test-reliability, and host verify-matrix slot.',
  default: true,
  upstreamSyncedSha: SYNCED_SHA,
  render(ctx: RenderContext): readonly SeedArtifact[] {
    return [
      {
        zone: 'managed',
        path: '.agents/skills/seed-pre-push-checks/SKILL.md',
        content: SEED_PRE_PUSH_CHECKS_SKILL,
        localExtension: '.agents/local/verify-matrix.md',
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-ci-test-reliability/SKILL.md',
        content: SEED_CI_TEST_RELIABILITY_SKILL,
      },
      {
        zone: 'host-owned',
        path: '.agents/local/verify-matrix.md',
        content: renderVerifyMatrixStarter(ctx),
      },
    ];
  },
  hooks: [
    {
      id: 'gates-fast-pre-push',
      stage: 'pre-push',
      name: 'repo-seed fast gates',
      alwaysRun: true,
      command: 'repo-seed gates --mode fast --auto-base',
      description: 'Run Repo Seed harness checks and fast host gates against outgoing commits before pushing',
    },
  ],
  ciSteps: [
    {
      id: 'repo-seed-gates-ci',
      name: 'Run Repo Seed CI gates',
      run: [
        'if [ -n "${BASE_SHA:-}" ] && [ "${BASE_SHA}" != "0000000000000000000000000000000000000000" ]; then',
        '  repo-seed gates --mode ci --base "${BASE_SHA}"',
        'else',
        '  repo-seed gates --mode ci',
        'fi',
      ].join('\n'),
      description: 'Run all built-in Repo Seed checks and configured host commands in CI',
    },
  ],
};
