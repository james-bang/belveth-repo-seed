import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type {
  CheckContext,
  CheckDiagnostic,
  RenderContext,
  SeedArtifact,
  SeedCheckResult,
  SeedPackage,
} from '../../../core/adoption/src/index.ts';

const SYNCED_SHA = 'c66d0951286d8351e85186dc50d660ae2703ba4c';

/**
 * Verify repositories with a `benchmarks/` suite document how to run and interpret baselines.
 */
export function checkBenchmarksBaseline(ctx: CheckContext): SeedCheckResult {
  const benchDir = resolve(ctx.repoRoot, 'benchmarks');
  if (!existsSync(benchDir)) {
    return {
      checkId: 'benchmarks-baseline',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: 'No benchmarks/ directory present',
    };
  }

  const guide = existsSync(resolve(benchDir, 'AGENTS.md'))
    ? 'benchmarks/AGENTS.md'
    : existsSync(resolve(benchDir, 'README.md'))
      ? 'benchmarks/README.md'
      : undefined;

  const diagnostics: CheckDiagnostic[] = [];
  if (!guide) {
    diagnostics.push({
      file: 'benchmarks/README.md',
      line: 1,
      column: 1,
      code: 'benchmarks/missing-guide',
      message: 'benchmarks/ directory must include AGENTS.md or README.md documenting commands and baseline rules',
    });
  } else {
    const content = readFileSync(resolve(ctx.repoRoot, guide), 'utf8');
    if (content.trim().length < 20) {
      diagnostics.push({
        file: guide,
        line: 1,
        column: 1,
        code: 'benchmarks/empty-guide',
        message: `${guide} must document how to run benchmarks and evaluate regressions`,
      });
    }
  }

  return {
    checkId: 'benchmarks-baseline',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: guide ? 1 : 0,
    diagnostics,
  };
}

export const verificationBenchmarksPackage: SeedPackage = {
  id: 'verification/benchmarks',
  title: 'Performance benchmark budgets & baselines',
  summary: 'User-path performance benchmark methodology and benchmarks-baseline verifier.',
  default: false,
  upstreamSyncedSha: SYNCED_SHA,
  render(_ctx: RenderContext): readonly SeedArtifact[] {
    return [];
  },
  checks: [{ id: 'benchmarks-baseline', run: checkBenchmarksBaseline }],
};
