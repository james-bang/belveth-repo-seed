import type { RenderContext, SeedArtifact, SeedPackage } from '../../../core/adoption/src/index.ts';

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

function renderCodeReviewSkill(enabledPackages: ReadonlySet<string>): string {
  const ruleLinks: string[] = [
    '- Root `AGENTS.md` and any local `AGENTS.md` in touched directories.',
  ];
  if (enabledPackages.has('engineering/guidelines')) {
    ruleLinks.push('- Host guidelines: [.agents/local/guidelines.md](../../local/guidelines.md).');
  }
  ruleLinks.push('- Host review rules & learned findings: [.agents/local/review-rules.md](../../local/review-rules.md).');
  ruleLinks.push('- Relevant active decisions (`.agents/notes/` or host ADR directory).');

  const skillLinks: string[] = [];
  if (enabledPackages.has('engineering/guidelines')) {
    skillLinks.push('[seed-error-handling](../seed-error-handling/SKILL.md)');
  }
  if (enabledPackages.has('verification/gates')) {
    skillLinks.push('[seed-ci-test-reliability](../seed-ci-test-reliability/SKILL.md)');
  }
  if (enabledPackages.has('docs/conventions')) {
    skillLinks.push('[seed-prose-standard](../seed-prose-standard/SKILL.md)');
  }
  if (skillLinks.length > 0) {
    ruleLinks.push(`- Specialized skills when relevant: ${skillLinks.join(', ')}.`);
  }

  return `---
name: seed-code-review
description: "Evidence-based code review workflow: verify exact base and head, inspect change scope, read owning rules and host review rules before judging the diff, trace callers and failure paths, and report substantiated findings."
---

# Evidence-Based Code Review

**This skill is guidance, not a complete checklist.** Prioritize correctness, lifecycle, security, and broken required behavior over style; one substantiated blocker beats a list of nits.

## 1. Establish exact scope before reading the diff

1. Verify the live base ref and exact head commit.
2. Run \`repo-seed change-scope --base <verified-base-ref>\` (or \`git diff --name-status <base>...HEAD\` plus \`git status --short\`) to see committed paths separately from staged, unstaged, and untracked files.
3. Re-establish scope after any rebase, merge, or branch retarget.

## 2. Read owning rules before judging code

Map changed paths to their owning rules first (judging from memory lets violations slip through):

${ruleLinks.join('\n')}

## 3. Core review checks

- **Intent & consumers**: trace both sides of every changed interface and verify direct callers still work.
- **Error handling & state**: verify failure paths leave state valid, preserve causes, and do not swallow errors silently.
- **Lifecycle & concurrency**: check cancellation, resource disposal, temp dirs/ports/child processes, and race windows before state publication.
- **Scope & necessity**: question speculative abstractions, duplicate representations, or new options without a current consumer.
- **Real entry path & negative controls**: confirm tests exercise the real user-facing entrypoint (not only mocks) and prove the old failure would fail the test.
- **Docs match code**: config, CLI flags, errors, and public behavior update their single owning document in the same diff.

## 4. Reporting findings

State **defect, exact location, impact, and evidence**. Separate blockers from suggestions, omit checks already enforced by a green automated gate, and explicitly disclose anything you could not verify.
`;
}

const SEED_FIND_SIMPLIFICATIONS_SKILL = `---
name: seed-find-simplifications
description: "Find evidence-backed simplifications that remove maintained obligations (dead code, redundant abstractions, speculative options, or duplicated state) with caller proof; separate survey from implementation."
---

# Finding Simplifications

Look for changes that delete **maintained obligations**: unused APIs, duplicate state representations, speculative options, wrapper layers, or redundant tests. Distinguish a read-only survey from permission to edit.

## Discovery questions

- **Complete effect path**: does every declared option, field, or flag have both a real writer and a real reader?
- **Consumer-distinguishing states**: do two internal variants ever change what callers actually do?
- **Authoritative derivation**: can a consumer read the source of truth directly instead of maintaining a synced cache or ledger?
- **Net reduction**: compare the full deleted machinery against any replacement glue; moving complexity elsewhere is not simplification.

## Proving reachability

Search exact symbols, string keys, CLI flags, manifest entries, dynamic loaders, and external extension points. Classify each candidate as:

1. Dead / unreachable code removal.
2. Narrower behavior with an explicit, named trade-off.
3. Protected obligation or insufficient evidence (reject).

Verify every accepted deletion with focused tests and check for superseded decision notes.
`;

const SEED_SPEED_UP_PERF_SKILL = `---
name: seed-speed-up-perf
description: "Turn performance investigations into reproducible user-path measurements, explicit measurement cards, isolated single-factor fixes, negative controls, and behavior-preserving verification."
---

# Evidence-Based Performance Optimization

Follow measured user-path cost; reject attractive optimizations that do not improve the real workload.

## Procedure

1. **Define scope & stopping rule**: name the exact user-visible operation, typical and tail workloads, excluded external latencies (such as network/LLM API), and target bound.
2. **Measure before editing**: run the real built/production entrypoint (not unrepresentative micro-mocks), record raw samples, chosen aggregate, memory semantics, and machine context.
3. **Change one causal factor at a time**: re-run both the focused benchmark and the end-to-end user path.
4. **Prove with a negative control**: verify the regression test or budget fails on the unoptimized baseline.
5. **Preserve behavior**: run owning functional tests; never silently drop validation, durability, or edge-case semantics for a faster number.

Report: workload, before/after absolute numbers and ratio, behavior evidence, negative control, exact commands run, and exclusions.
`;

const MAINTAINING_CODE_REVIEW_REF = `# Maintaining Code Review Rules (Continuous Evolution)

Adapted from DSH \`docs/cookbook/maintaining-dsh-code-review.md\`.

When a human review comment or a real production bug actually changes the landed code, distill the lesson into a lasting repository safeguard instead of repeating the same comment on future PRs:

1. **Verify the landed diff**: compare the code at review time against the final merged commit (excluding unrelated base-branch changes) to confirm the comment caused a real change.
2. **Prefer mechanical enforcement first**: if the mistake can be caught deterministically by the host linter, type system, or a regression test, add the check + a negative-control test that fails on the old mistake.
3. **Otherwise record a concrete review rule**: add one concise entry to \`.agents/local/review-rules.md\` containing:
   - Failure mode (what breaks)
   - Trigger condition (when to check it)
   - Concrete good/bad example
4. **Prune stale rules**: drop personal style preferences, rules already enforced by a passing linter, or entries whose underlying mechanism was deleted.
`;

const HOST_REVIEW_LOCAL_STARTER = `# Local Code Review Rules

Host-owned review checklist and distilled lessons from accepted PR reviews and postmortems.
Read by \`seed-code-review\`. Repo Seed never overwrites this file on upgrade.
See [.agents/references/maintaining-code-review.md](../references/maintaining-code-review.md) for how to evolve this list.

## Project-specific blockers
- Add domain invariants, security boundaries, or recurring review findings that automated linters cannot check yet.
`;

export const engineeringReviewPackage: SeedPackage = {
  id: 'engineering/review',
  title: 'Code review, simplification & performance methods',
  summary: 'seed-code-review, seed-find-simplifications, seed-speed-up-perf, review-to-rule maintenance guide, and host-owned review-rules slot.',
  default: true,
  upstreamSyncedSha: SYNCED_SHA,
  render(ctx: RenderContext): readonly SeedArtifact[] {
    return [
      {
        zone: 'managed',
        path: '.agents/skills/seed-code-review/SKILL.md',
        content: renderCodeReviewSkill(ctx.enabledPackages),
        localExtension: '.agents/local/review-rules.md',
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-find-simplifications/SKILL.md',
        content: SEED_FIND_SIMPLIFICATIONS_SKILL,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-speed-up-perf/SKILL.md',
        content: SEED_SPEED_UP_PERF_SKILL,
      },
      {
        zone: 'managed',
        path: '.agents/references/maintaining-code-review.md',
        content: MAINTAINING_CODE_REVIEW_REF,
      },
      {
        zone: 'host-owned',
        path: '.agents/local/review-rules.md',
        content: HOST_REVIEW_LOCAL_STARTER,
      },
    ];
  },
};
