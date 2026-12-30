import { existsSync, globSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import type {
  CheckContext,
  CheckDiagnostic,
  RenderContext,
  SeedArtifact,
  SeedCheckResult,
  SeedPackage,
} from '../../../core/adoption/src/index.ts';

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

const SNAPSHOTS_LOCAL_STARTER = `# Local Snapshot Replay Rules

Host-owned snapshot testing guidelines. Repo Seed never overwrites this file on upgrade.

## Rules
1. Keep expected outputs (\`workspace.expected/\` or golden fixtures) under explicit review; never blindly regenerate snapshots to silence a failing test.
2. Document the exact replay command and update command for this repository here.
3. Keep temporary diff/actual outputs (\`*.actual\`, \`*.tmp\`) out of committed snapshot directories.
`;

/**
 * Guard snapshot directories against undocumented fixtures and stray `.actual` / `.tmp` artifacts
 * (portable invariant derived from DSH `snapshots/AGENTS.md` and `workspace.expected/` rules).
 */
export function checkSnapshotGuard(ctx: CheckContext): SeedCheckResult {
  const snapRoot = resolve(ctx.repoRoot, 'snapshots');
  if (!existsSync(snapRoot)) {
    return {
      checkId: 'snapshot-guard',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: 'No snapshots/ directory present',
    };
  }

  const diagnostics: CheckDiagnostic[] = [];
  if (!existsSync(resolve(snapRoot, 'AGENTS.md')) && !existsSync(resolve(snapRoot, 'README.md'))) {
    diagnostics.push({
      file: 'snapshots/README.md',
      line: 1,
      column: 1,
      code: 'snapshots/missing-guide',
      message: 'snapshots/ directory must include AGENTS.md or README.md documenting replay and update rules',
    });
  }

  const allFiles = globSync(['**/*'], { cwd: snapRoot, exclude: ['**/node_modules/**'] })
    .map((m) => m.split(sep).join('/'))
    .sort();

  for (const rel of allFiles) {
    if (rel.endsWith('.actual') || rel.endsWith('.tmp') || rel.includes('/workspace.actual/')) {
      diagnostics.push({
        file: `snapshots/${rel}`,
        line: 1,
        column: 1,
        code: 'snapshots/stray-actual-artifact',
        message: `Stray snapshot scratch output must not be committed: snapshots/${rel}`,
      });
    }
  }

  return {
    checkId: 'snapshot-guard',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: allFiles.length + 1,
    diagnostics,
  };
}

export const verificationSnapshotsPackage: SeedPackage = {
  id: 'verification/snapshots',
  title: 'Snapshot replay & expected-output guards',
  summary: 'Replay snapshot guidelines, workspace.expected hygiene, and snapshot-guard check.',
  default: false,
  upstreamSyncedSha: SYNCED_SHA,
  render(_ctx: RenderContext): readonly SeedArtifact[] {
    return [
      {
        zone: 'host-owned',
        path: '.agents/local/snapshots-rules.md',
        content: SNAPSHOTS_LOCAL_STARTER,
      },
    ];
  },
  checks: [{ id: 'snapshot-guard', run: checkSnapshotGuard }],
};
