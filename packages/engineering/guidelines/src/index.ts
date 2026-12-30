import type { HostProfile, RenderContext, SeedArtifact, SeedPackage } from '../../../core/adoption/src/index.ts';

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

const SEED_ERROR_HANDLING_SKILL = `---
name: seed-error-handling
description: "Apply error-handling principles when designing or reviewing failures, typed error codes, empty catches, retries, background work, and user-visible error reports."
---

# Error Handling

Define failures, their owners, and what state remains valid after failure. Read host-specific conventions in [.agents/local/guidelines.md](../../local/guidelines.md).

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

function stackLintRecipes(profile: HostProfile): string {
  const recipes: string[] = [];
  if (profile.host.stack.includes('python')) {
    recipes.push(
      '- **Python (Ruff + pytest)**: enable `BLE001` (blind except) and `S110` (try-except-pass) in `pyproject.toml`; add one positive and one negative test case for every new custom check.',
    );
  }
  if (profile.host.stack.includes('typescript')) {
    recipes.push(
      '- **TypeScript (ESLint / Biome + Vitest)**: disallow bare empty catches (`no-empty`), `any` casts, and new deprecated API uses; keep negative-control tests proving each custom rule rejects invalid code.',
    );
  }
  if (profile.host.stack.includes('rust')) {
    recipes.push(
      '- **Rust (Clippy + cargo test)**: enforce `#![deny(clippy::unwrap_used)]` or workspace lints where appropriate; avoid swallowing `Result` with `let _ = ...` without a safety comment.',
    );
  }
  if (profile.host.stack.includes('go')) {
    recipes.push(
      '- **Go (golangci-lint / go vet + go test)**: enable `errcheck` and `errorlint`; always inspect or explicitly annotate ignored errors.',
    );
  }
  if (recipes.length === 0) {
    recipes.push(
      '- Prefer the host language linter over custom prose rules; attach a failing negative-control example to every mechanical rule.',
    );
  }
  return recipes.join('\n');
}

function renderGuidelinesStarter(ctx: RenderContext): string {
  return `# Local Engineering Guidelines & Defensive Patterns

Host-owned rules read before authoring code and during code review.
Repo Seed never overwrites this file on upgrade.

## Rule-authoring discipline (from DSH G.1 & G.3)

- Every rule states **why it exists**, a **good/bad example**, and **how it is enforced**.
- Any rule that can be checked mechanically must be enforced by a host linter, typecheck, or regression test (with a negative control proving the bad case fails).
- When introducing a new rule to a repo with existing violations, record an explicit baseline allowlist to block new violations and delete the allowlist once legacy items reach zero.

## Host static enforcement recipes

${stackLintRecipes(ctx.profile)}

## Defensive patterns (add project-specific failure modes here)

- **External requests & credentials**: route outbound HTTP/API requests through the project's shared client/proxy policy rather than ad-hoc bare calls.
- **Lifecycle & disposal**: pair every acquired resource (temp dir, file handle, listener, child process) with guaranteed teardown.
- **Real entry verification**: verify behavior through the user-facing entrypoint, not only hand-assembled internal mocks.
`;
}

export const engineeringGuidelinesPackage: SeedPackage = {
  id: 'engineering/guidelines',
  title: 'Engineering guidelines & error handling',
  summary: 'Host-owned core guidelines & defensive patterns starter with stack-aware lint recipes, plus seed-error-handling.',
  default: true,
  upstreamSyncedSha: SYNCED_SHA,
  render(ctx: RenderContext): readonly SeedArtifact[] {
    return [
      {
        zone: 'managed',
        path: '.agents/skills/seed-error-handling/SKILL.md',
        content: SEED_ERROR_HANDLING_SKILL,
        localExtension: '.agents/local/guidelines.md',
      },
      {
        zone: 'host-owned',
        path: '.agents/local/guidelines.md',
        content: renderGuidelinesStarter(ctx),
      },
    ];
  },
};
