# Testing & Fresh-Agent Evaluations

Verification in BelVeth Repo Seed operates on three layers: unit tests per package, end-to-end CLI and self-dogfooding suites, and heterogeneous host A/B evaluations (`eval:ab`).

## 1. Unit & End-to-End Suites (`pnpm run test`)

`pnpm run test` builds `dist/cli.js` first and executes all 18 Vitest test files (62 tests):

- **Core adoption & wiring**: 3-zone planning, conflict detection on modified managed/slotted files, missing-lockfile safety, non-destructive `lefthook` `extends` and `.pre-commit-config.yaml` YAML AST merging (preserving anchors/aliases and custom host hooks).
- **Capability package checks**: every built-in check is tested with both a failing negative control and a clean passing fixture (`doc-budgets`, `markdown-links`, `doc-refs`, `doc-standard-tests`, `agent-note-classification`, `agent-note-format`, `archived-agent-notes`, `translation-pairing --cached`, `mermaid`, `css-selectors`, `snapshot-guard`, `postmortem-structure`, `persistence-changes`, `benchmarks-baseline`, `package-paths`, `doc-ownership`, `subsystem-pages`, `package-licenses`, `pr-template`, `upgrade-guides`, `packed-manifest`, `rescope-vendor --cached`).
- **Gates & Git scope**: `--no-renames` handling on `git mv`, non-doc path protection (`docs/code.ts`), dual-remote `--auto-base` (`PRE_COMMIT_FROM_REF` / `@{upstream}` / widest remote ancestor), `fast` / `ci` / `full` mode orchestration, and sandbox-safe `GIT_DIR` isolation.
- **Built CLI E2E & self-dogfooding**: executes the packed `dist/cli.js` (and npm-style `.bin` symlink) across Python CLI, Rust crate, partial subsets, all 18 packages + 4 bundles together, AND copies `belveth-repo-seed` itself to verify `repo-seed init && repo-seed lint` passes with zero findings.
- **Upstream watchlist integrity**: [`scripts/sync-dsh.test.ts`](../scripts/sync-dsh.test.ts) validates schema strictness, bidirectional watchlist checks, rename tracking, and transitive Markdown link routing against DSH history (`fcc0ad46..a27af8b272`).

## 2. Heterogeneous Host A/B Evaluations (`eval:ab`)

[`packages/test-support/evals/`](../packages/test-support/evals/src/runner.ts) tests whether adopting `bundle/default` measurably improves real coding agents on three non-DSH host repositories:

| Scenario | Host Stack | Real-Entry Verification & Negative Control |
|---|---|---|
| `python-cli` | Single-package Python CLI + existing `docs/adr/` | Invokes real Python 3.12 CLI subprocess (`--count -1` must exit 2 per ADR 0001) + mutation negative control proving `tests/` fails when the bug is restored |
| `multi-module-service` | Multi-module Node service (`shared` + `billing` + `docs/api.md`) | Loads real shared schema + billing consumer and verifies contract + docs stay synchronized |
| `web-app` | Plain HTML/CSS + real `server.mjs` HTTP server | Boots real `server.mjs` on loopback port `0`, checks `/healthz` identity + served assets, and parses mobile-applicable CSS rules for `<= 375px` horizontal overflow |

### Running Deterministic Oracle Verification

```sh
pnpm run eval:ab --scenario python-cli --oracle
pnpm run eval:ab --scenario multi-module-service --oracle
pnpm run eval:ab --scenario web-app --oracle
```

### Running a Real Coding Agent

Pass any non-interactive agent command via `--agent-cmd`; the runner pins `baseSha` before execution, injects `SEED_EVAL_PROMPT`, and places a temporary `repo-seed` shim on `PATH`:

```sh
pnpm run eval:ab \
  --scenario web-app \
  --agent-cmd 'codex exec --ephemeral -s workspace-write "$SEED_EVAL_PROMPT"' \
  --json
```

Each arm reports `realEntry.passed`, `seedLintPassed`, `changedPaths`, `outOfScopePaths`, `durationMs`, and `agentExitCode`.
