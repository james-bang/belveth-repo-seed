# Cookbook: Syncing DeepSeek Harness Upstream

This runbook explains how maintainers keep BelVeth Repo Seed aligned with new commits in `deepseek-ai/deepseek-harness` without locking downstream file hashes.

## Prerequisites

- A local checkout of `deepseek-ai/deepseek-harness` (for example `/data/externals/deepseek-harness`) fetched to the target upstream SHA.

## 1. Verify Current Watchlist Integrity

Confirm [`scripts/dsh-watchlist.yaml`](../../scripts/dsh-watchlist.yaml) matches the recorded `baseline_sha` before inspecting new changes:

```sh
pnpm run verify:watchlist --dsh-dir /path/to/deepseek-harness
```

## 2. Generate the Upstream Diff Report

Run `sync:dsh` from the current `baseline_sha` to the target upstream commit:

```sh
pnpm run sync:dsh \
  --dsh-dir /path/to/deepseek-harness \
  --from <current-baseline-sha> \
  --to <target-sha>
```

`sync:dsh` performs:
- Rename-aware Git diffing (`-c diff.renameLimit=25000`);
- Transitive Markdown link following from tracked skills to external reference documents (such as `tool-design.md`);
- Per-package routing into Repo Seed packages (`instructions/root`, `docs/conventions`, `verification/gates`, etc.), flagging any unmapped new instructions, skills, templates, hook stages, gate modes, check IDs, or workflows.

## 3. Triage & Port Changes

For each routed package group in the report:

1. Decide whether each upstream change is portable (port into the owning `packages/<group>/<pkg>/src/index.ts`) or DSH-specific (record under `disposition: skip` with an explicit `reason` in `scripts/dsh-watchlist.yaml`).
2. Add or update unit tests (including negative controls) in the affected package.
3. Update `baseline_sha` and each synced package's `synced_sha` in `scripts/dsh-watchlist.yaml`.

## 4. Validate Before Merging

```sh
pnpm run verify:watchlist --dsh-dir /path/to/deepseek-harness
pnpm run typecheck
pnpm run test
```

All three commands must exit `0` with zero unmapped upstream items before merging the sync PR.
