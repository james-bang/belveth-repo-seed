import type { RenderContext, SeedArtifact, SeedPackage } from '../../../core/adoption/src/index.ts';

const SYNCED_SHA = 'c66d0951286d8351e85186dc50d660ae2703ba4c';

const SEED_ERROR_HANDLING_SKILL = `---
name: seed-error-handling
description: "Apply error-handling principles when designing or reviewing failures, typed error codes, empty catches, retries, background work, and user-visible error reports."
---

# Error Handling

Define failures, their owners, and what state remains valid after failure. Also read root \`AGENTS.md\` and host guidelines under \`docs/core-guidelines/\` or \`docs/defensive-patterns/\` when present. See [references/defensive-patterns.md](references/defensive-patterns.md) for rule-authoring and baseline discipline.

## Typed, structured failures

- Expected failures need declared types or stable machine codes; never route error handling by parsing human-readable message strings.
- Convert foreign dependency failures (OS errno, network, database, external SDK) at the owning boundary while preserving the original cause.
- Unexpected defects (invariant violations, unreachable switch arms) must surface loudly rather than being converted into success.

## Catch, recover, or stop

- Catching stops exception propagation, not partial state mutations. Only the state owner may decide continuation is safe; logging alone is not recovery.
- Retries require idempotency or safe repetition, explicit cancellation, and a bounded budget.

### Empty catch clauses

Use an empty \`catch\` only when every failure inside \`try\` leaves state valid and no caller could act on it (such as deleting an ephemeral temp file):

1. Keep **one statement** inside \`try\` so unrelated errors cannot be silently swallowed.
2. Name the caught error for the expected failure (for example \`catch (_cleanupFailed)\` or \`except FileNotFoundError:\`).
3. Include a concrete comment explaining **which** failure is expected and **why** discarding it leaves state valid (never bare \`// ignore\`).
4. When only specific error codes are safe to discard, check the code and rethrow everything else.

## Actionable visible reports

Report a readable summary, the affected operation, uncertainty or partial effects, and a safe next step. Never report success or safe retry without guarantees, and never expose secrets in user-facing text.
`;

const DEFENSIVE_PATTERNS_REF = `# Core Guidelines & Defensive Pattern Discipline

Companion reference for \`seed-error-handling\` (adapted from DSH \`docs/core-guidelines/\` and \`docs/defensive-patterns/\`).

## Rule-authoring discipline (DSH G.1 & G.3)

- Every rule states **why it exists**, a **good/bad example**, and **how it is enforced**.
- Prefer mechanical enforcement (host linter, typechecker, or regression test with a negative control) over prose-only reminders.
- When adopting a new rule in a repo with legacy violations, record an explicit baseline allowlist to block new violations and delete the allowlist once legacy items reach zero.
- Store project-specific rules in root \`AGENTS.md\` (small repos) or \`docs/core-guidelines/\` and \`docs/defensive-patterns/\` (larger repos).

## Portable defensive invariants

- **External requests & credentials**: route outbound HTTP/API requests through the project's shared client/proxy policy rather than ad-hoc bare calls.
- **Lifecycle & disposal**: pair every acquired resource (temp dir, file handle, listener, child process) with guaranteed teardown.
- **Real entry verification**: verify behavior through the user-facing entrypoint, not only hand-assembled internal mocks.
`;

export const engineeringGuidelinesPackage: SeedPackage = {
  id: 'engineering/guidelines',
  title: 'Engineering guidelines & error handling',
  summary: 'seed-error-handling skill and defensive-patterns reference covering typed errors, rule-authoring discipline, and resource lifecycle.',
  default: true,
  upstreamSyncedSha: SYNCED_SHA,
  render(_ctx: RenderContext): readonly SeedArtifact[] {
    return [
      {
        zone: 'managed',
        path: '.agents/skills/seed-error-handling/SKILL.md',
        content: SEED_ERROR_HANDLING_SKILL,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-error-handling/references/defensive-patterns.md',
        content: DEFENSIVE_PATTERNS_REF,
      },
    ];
  },
};
