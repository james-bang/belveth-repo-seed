# AGENTS.md

## Overview

BelVeth Repo Seed packages the portable repository harness from DeepSeek Harness (`deepseek-harness`) into installable capability packages and bundles for arbitrary software repositories.

- Documentation hub & tier standard: [docs/README.md](docs/README.md) · [docs/AGENTS.md](docs/AGENTS.md)
- Architecture and 1:1 DSH package map: [docs/architecture.md](docs/architecture.md) · [docs/dsh-mapping.md](docs/dsh-mapping.md)
- Workspace package index: [packages/README.md](packages/README.md)
- Upstream tracking manifest: [scripts/dsh-watchlist.yaml](scripts/dsh-watchlist.yaml)
- Legacy v0.1 snapshot: Git branch `legacy/v0.1`

## Commands

- Build CLI (`dist/cli.js`): `pnpm run build`
- Build standalone native binary (`dist/repo-seed`): `pnpm run build:binary`
- Typecheck: `pnpm run typecheck`
- Tests: `pnpm run test`
- Validate upstream watchlist: `pnpm run verify:watchlist`
- Run DSH upstream diff report: `pnpm run sync:dsh --dsh-dir <path-to-dsh> --from <base-sha> --to <target-sha>`
- Run heterogeneous host A/B eval: `pnpm run eval:ab --scenario <python-cli|multi-module-service|web-app> --oracle` (or `--agent-cmd "<cmd>"`)

## Rules

- Keep `packages/<group>/` as pure container directories with only `README.md`; place packages strictly at `packages/<group>/<pkg>/`.
- Keep all Skill names aligned with DSH original suffixes using the `seed-` prefix (for example `seed-code-review`, `seed-pre-push-checks`, `seed-doc-writing`, `seed-trim-cot-leakage`).
- Keep core dependencies minimal and single-stack (`yaml`, `zod`, `mdast-util-from-markdown`, `micromark-extension-gfm`, `commander`, `picomatch`). Never introduce OpenKnowledge or GPL code.
- Never lock downstream Repo Seed target file hashes in upstream sync records; track upstream paths, exact IDs, and per-package synced SHAs in `scripts/dsh-watchlist.yaml`.
- Use sandbox-safe Git execution from `packages/util/git/` (close stdin when unused; use private file descriptors for stdin bytes).
