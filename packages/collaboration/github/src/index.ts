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

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

const SEED_PR_DESCRIPTION_SKILL = `---
name: seed-pr-description
description: "Write clear, evidence-backed pull request descriptions grounded in verified Git change scope, actual test commands run, and explicit unverified boundaries."
---

# Pull Request Description

Ground every PR description in the actual outgoing diff, never memory or planned work.

## Workflow
1. Run \`repo-seed change-scope --base <verified-base-ref>\` to confirm every modified path.
2. State **What changed and why** in concrete behavioral terms.
3. List **Verification executed** with exact commands and observed exit codes/outputs.
4. State **Risks, rollback, and unverified areas** explicitly; never claim checks passed if they were skipped.
5. Check public-facing wording before opening if \`seed-public-content-check\` is enabled.
`;

const SEED_MERGING_STACKED_PRS_SKILL = `---
name: seed-merging-stacked-prs
description: "Rebase, re-verify, and merge dependent stacked pull requests in order without losing commits, corrupting base branches, or pushing stale verification evidence."
---

# Merging Stacked PRs

Manage dependent PR stacks from bottom (closest to default branch) to top.

## Rules
1. Always merge or land the bottom PR first before retargeting the next PR onto the default branch.
2. After rebasing each child PR onto the updated base, re-run \`repo-seed change-scope --base <base>\` and re-run invalidated tests; prior verification does not survive a rebase that touches behavior.
3. Push rewritten branch history only with \`git push --force-with-lease=<branch>:<observed-oid>\`; never use raw \`--force\`.
4. Confirm the PR diff on GitHub contains only this layer's commits before requesting merge.
`;

const PR_TEMPLATE_STARTER = `## Summary
- State the concrete behavior change and root cause or motivation.

## Verification
- Exact commands executed and observed results:
  - \`repo-seed gates --mode fast\`

## Risk & Unverified Areas
- Note breaking changes, migration steps, or any checks intentionally skipped.
`;

const GITHUB_WORKFLOW_LOCAL = `# Local GitHub Collaboration Rules

Host-owned PR, issue triage, and approval conventions. Repo Seed never overwrites this file on upgrade.

## Conventions
- Link tracking issues (\`Fixes #...\`) when closing bugs or features.
- Keep PRs single-purpose; split unrelated refactors into stacked PRs using \`seed-merging-stacked-prs\`.
`;

export function checkPrTemplate(ctx: CheckContext): SeedCheckResult {
  const candidates = ['.github/pull_request_template.md', '.github/PULL_REQUEST_TEMPLATE.md'];
  const existing = candidates.find((rel) => existsSync(resolve(ctx.repoRoot, rel)));
  const diagnostics: CheckDiagnostic[] = [];

  if (!existing) {
    diagnostics.push({
      file: '.github/pull_request_template.md',
      line: 1,
      column: 1,
      code: 'github/missing-pr-template',
      message: 'Missing .github/pull_request_template.md for evidence-based PR reviews',
    });
  } else {
    const content = readFileSync(resolve(ctx.repoRoot, existing), 'utf8');
    if (!/^##\s+Verification\b/im.test(content)) {
      diagnostics.push({
        file: existing,
        line: 1,
        column: 1,
        code: 'github/pr-template-missing-verification',
        message: `${existing} should include a "## Verification" section`,
      });
    }
  }

  return {
    checkId: 'pr-template',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: existing ? 1 : 0,
    diagnostics,
  };
}

export const collaborationGithubPackage: SeedPackage = {
  id: 'collaboration/github',
  title: 'GitHub PR, issue & stacked-PR collaboration',
  summary: 'Evidence-based PR template, seed-pr-description, seed-merging-stacked-prs, and local GitHub workflow rules.',
  default: false,
  upstreamSyncedSha: SYNCED_SHA,
  render(ctx: RenderContext): readonly SeedArtifact[] {
    const artifacts: SeedArtifact[] = [
      {
        zone: 'managed',
        path: '.agents/skills/seed-pr-description/SKILL.md',
        content: SEED_PR_DESCRIPTION_SKILL,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-merging-stacked-prs/SKILL.md',
        content: SEED_MERGING_STACKED_PRS_SKILL,
      },
      {
        zone: 'host-owned',
        path: '.agents/local/github-workflow.md',
        content: GITHUB_WORKFLOW_LOCAL,
      },
    ];
    if (!existsSync(resolve(ctx.repoRoot, '.github/PULL_REQUEST_TEMPLATE.md'))) {
      artifacts.push({
        zone: 'host-owned',
        path: '.github/pull_request_template.md',
        content: PR_TEMPLATE_STARTER,
      });
    }
    return artifacts;
  },
  checks: [{ id: 'pr-template', run: checkPrTemplate }],
};
