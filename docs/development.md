# Development Guide

## Prerequisites

- **Node.js 24+** (`Node.js 26+` when running `pnpm run build:binary` via `--build-sea`)
- **pnpm 11+** (`corepack enable` or `npm i -g pnpm`)
- **Git 2.30+**

## Setup & Daily Commands

```sh
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run test
```

| Script | What it does |
|---|---|
| `pnpm run build` | Bundles `packages/core/cli/src/bin.ts` into `dist/cli.js` (ESM, Node 24 target) |
| `pnpm run build:binary` | Builds a zero-Node standalone native binary (`dist/repo-seed` / `dist/repo-seed.exe`) via esbuild JS API + `node --build-sea` (with macOS ad-hoc `codesign`) |
| `pnpm run typecheck` | Runs `tsc --noEmit` across the entire workspace |
| `pnpm run test` | Builds `dist/cli.js` and runs all Vitest unit and E2E suites |
| `pnpm run verify:watchlist --dsh-dir <path>` | Bidirectionally verifies `scripts/dsh-watchlist.yaml` against a local DeepSeek Harness checkout |
| `pnpm run sync:dsh --dsh-dir <path> --from <sha> --to <sha>` | Generates a package-routed upstream diff report between two DSH commits |
| `pnpm run eval:ab --scenario <id> --oracle` | Runs heterogeneous host A/B evaluation (`python-cli`, `multi-module-service`, `web-app`); pass `--agent-cmd "<cmd>"` for real LLM runs |
| `pnpm pack --dry-run` | Verifies the publishable tarball contains only pure-MIT files (`dist/cli.js`, `LICENSE`, `NOTICE`, `package.json`, `README.md`) |

## Workspace Conventions

1. **Pure-container package groups**: place concrete packages strictly at `packages/<group>/<pkg>/`. Top-level `packages/<group>/` directories contain only `README.md` (enforced by `monorepo/workspace` `package-paths` and `doc-ownership` self-dogfooding tests).
2. **Skill naming**: retain DSH's exact original suffix with the `seed-` prefix (for example `seed-code-review`, `seed-pre-push-checks`, `seed-doc-writing`).
3. **Minimal single-stack dependencies**: core runtime dependencies are restricted to `commander`, `mdast-util-from-markdown`, `micromark-extension-gfm`, `picomatch`, `yaml`, and `zod`. Never add GPL or OpenKnowledge code.
4. **Sandbox-safe Git**: run all Git subprocesses through [`packages/util/git/src/index.ts`](../packages/util/git/src/index.ts) (closed unused stdin, `0o600` temp FD for stdin bytes, `cleanGitEnv`).

## Adding or Extending a Capability Package

1. Choose an existing `packages/<group>/` container (or register a new one in [`packages/README.md`](../packages/README.md) with a `README.md` index).
2. Create `packages/<group>/<pkg>/package.json` (`license: "MIT"`, `private: true`, `type: "module"`) and `src/index.ts` exporting a `SeedPackage`.
3. Register the package in [`packages/bundle/default/src/index.ts`](../packages/bundle/default/src/index.ts) (`ALL_PACKAGES`) and add a compact route line in [`packages/instructions/root/src/index.ts`](../packages/instructions/root/src/index.ts).
4. Add unit tests covering **both** passing and failing (negative control) cases for every check and hook contribution.
5. Update [`scripts/dsh-watchlist.yaml`](../scripts/dsh-watchlist.yaml) and run `pnpm run typecheck && pnpm run test && pnpm run verify:watchlist --dsh-dir <path-to-dsh>`.

## CI & Release Pipelines

- [`.github/workflows/ci.yml`](../.github/workflows/ci.yml): runs frozen install, `typecheck`, `test`, and `pnpm pack --dry-run` on PRs and pushes to `main`.
- [`.github/workflows/release.yml`](../.github/workflows/release.yml): triggered on `v*` tags; enforces tag-to-`package.json` version parity, builds Linux/macOS/Windows standalone binaries + SHA256 checksums for GitHub Releases, and publishes to npm (`--tag next` for prereleases, default `latest` for stable releases).
