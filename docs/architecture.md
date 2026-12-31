# Architecture

BelVeth Repo Seed is built around two closed loops: **continuous upstream sync from DeepSeek Harness** and **non-destructive adoption into arbitrary host repositories**.

```mermaid
flowchart TB
  subgraph Upstream["Upstream Sync Loop (Maintainers)"]
    DSH["deepseek-ai/deepseek-harness<br/>baseline c66d095128"]
    WL["scripts/dsh-watchlist.yaml<br/>18 instructions · 23 skills · 8 templates<br/>3 hook stages · 24 modes · 109 check IDs · 50 workflows"]
    SYNC["scripts/sync-dsh.ts<br/>rename + transitive markdown link routing"]
    DSH --> SYNC
    WL <--> SYNC
  end

  subgraph Workspace["BelVeth Repo Seed Workspace (MIT)"]
    CORE["packages/core/{cli,adoption}<br/>probe · planner · lockfile · doctor · wire"]
    UTIL["packages/util/{git,markdown}<br/>sandbox-safe git · mdast + CJK budgets"]
    CAPS["18 Capability Packages<br/>packages/<group>/<pkg>/"]
    BUNDLES["4 Composable Bundles<br/>default · monorepo · web · oss-release"]
    GATES["packages/verification/gates<br/>change-scope · unified gate runner"]
    BUNDLES --> CAPS
    CORE --> BUNDLES
    CORE --> GATES
    CORE --> UTIL
    CAPS --> UTIL
  end

  subgraph Host["Any Host Repository (Python / Rust / Go / TS / C++)"]
    AGENTS["AGENTS.md (Slotted)<br/>+ CLAUDE.md / .claude/skills symlinks"]
    SKILLS[".agents/skills/seed-* (Managed)"]
    LOCAL[".agents/repo-seed.yml + .agents/notes/ + natural docs/ homes (Host-Owned)"]
    HOOKS["lefthook.yml / .pre-commit-config.yaml<br/>+ .github/workflows/repo-seed.yml"]
  end

  SYNC -.->|human-reviewed updates| CAPS
  CORE -->|init / add / upgrade / wire| Host
  GATES -->|lint / gates / change-scope| Host
```

## 1. Two-Level Package Layout

Following DSH `packages/README.md`, every top-level folder under [`packages/`](../packages/README.md) is a pure container with only `README.md`. Concrete packages live strictly one level below at `packages/<group>/<pkg>/`:

- **Structural groups**: `core/{cli,adoption}`, `util/{git,markdown}`, `test-support/evals`, `bundle/{default,monorepo,web,oss-release}`.
- **9 capability groups (18 packages)**: `instructions/`, `docs/`, `memory/`, `engineering/`, `verification/`, `monorepo/`, `ui/`, `collaboration/`, `release/`.

Every package implements the `SeedPackage` interface in [`packages/core/adoption/src/types.ts`](../packages/core/adoption/src/types.ts), optionally contributing:
- `render(ctx)` artifacts across the three ownership zones;
- `checks` executed by `repo-seed lint` and `repo-seed gates`;
- `hooks` (`pre-commit`, `pre-merge-commit`, `pre-push`) and `ciSteps` collected by `repo-seed wire`.

## 2. Three-Zone Ownership Engine

[`packages/core/adoption/src/planner.ts`](../packages/core/adoption/src/planner.ts) plans every file operation before writing and records baseline SHA-256 hashes in `.agents/repo-seed.lock.json`:

1. **Managed (`managed`)**: Repo Seed owns the full file (Skills under `.agents/skills/seed-*/` and standard templates). `upgrade` refreshes the file only when on-disk content matches the recorded lockfile baseline; any local modification or missing lockfile triggers a conflict and aborts writes.
2. **Slotted (`slotted`)**: Repo Seed owns only the content inside `<!-- repo-seed:<id>:start -->` / `<!-- repo-seed:<id>:end -->` inside `AGENTS.md`. Host prose outside the markers is preserved verbatim. Tampering inside the markers or breaking marker pairing triggers a conflict.
3. **Host-Owned (`host-owned`)**: Created once on `init` or `add` (`.agents/repo-seed.yml`, `.agents/notes/README.md`, `docs/postmortem/README.md`, `.github/pull_request_template.md`) or discovered in place via `host.existing_homes` (`docs/AGENTS.md`, `docs/testing.md`, `docs/core-guidelines/`, `docs/defensive-patterns/`, `packages/AGENTS.md`). Never overwritten on `upgrade`; `upgrade --advise` reports available starter updates without modifying the file.

## 3. Progressive Context Disclosure

Instead of dumping engineering guidelines into a huge root `AGENTS.md` or duplicating rules in parallel folders, context loads in three layers:

1. **Always loaded**: the compact `AGENTS.md` slot (host commands + dynamic links to active skills and detected natural `docs/` homes) plus 2-line YAML frontmatter (`name` + `description`) discovered via `.claude/skills -> ../.agents/skills`.
2. **Loaded by task**: coding agents open the relevant `.agents/skills/seed-*/SKILL.md` (with self-contained `references/` and `templates/`) and the repository's natural owning docs (`AGENTS.md`, `docs/`, `packages/`, `snapshots/`, `benchmarks/`, `vendor/`) only when performing review, verification, documentation, or archiving tasks.
3. **Guarded by budgets**: `doc-budgets` scans every maintained `**/AGENTS.md` in the repository and enforces CJK/English-fair `tokens_approx` ceilings declared in `.agents/repo-seed.yml`.

## 4. Script Execution & Unified Gates

DSH companion scripts reach host repositories through two clean boundaries:

- **Cross-stack repository checks** live inside the `repo-seed` CLI (`repo-seed lint` and `repo-seed change-scope`) so host repositories add zero TypeScript scripts or `node_modules`.
- **Language-specific lint, build, and test scripts** remain with the host's native toolchain (`ruff`, `pytest`, `cargo clippy`, `cargo test`, `go vet`, `go test`, `pnpm test`), discovered read-only by `probeHost` and orchestrated alongside built-in checks by `repo-seed gates` ([`packages/verification/gates/src/gates-runner.ts`](../packages/verification/gates/src/gates-runner.ts)).

In `fast` mode with a verified Git base (`--base` or `--auto-base`), `change-scope` (`git diff --no-renames`) detects docs-only changes and skips host code tests while keeping rename-deletions and non-doc paths safe.

## 5. Non-Destructive Hook & CI Wiring

[`packages/core/adoption/src/wire.ts`](../packages/core/adoption/src/wire.ts) aggregates `hooks` and `ciSteps` from all enabled packages and validates every emitted YAML document before writing:

- **Fresh hosts**: writes managed `lefthook.yml` or `.pre-commit-config.yaml` (defaulting to `pre-commit` for pure Python hosts and `lefthook` otherwise) and `.github/workflows/repo-seed.yml` pinned to the running `@belveth/repo-seed@<version>`.
- **Pre-existing `lefthook.yml`**: writes `.agents/lefthook.repo-seed.yml` and adds `extends` via comment-preserving YAML AST editing.
- **Pre-existing `.pre-commit-config.yaml`**: mutates `repo: local` hooks in place via `yaml.parseDocument`, preserving host YAML anchors/aliases, comments, and custom hook IDs while detecting conflicts across all `repo: local` sections.

## 6. Minimal, Pure-MIT Dependency Stack

Core runtime dependencies are restricted to six packages: `commander`, `mdast-util-from-markdown`, `micromark-extension-gfm`, `picomatch`, `yaml`, and `zod`. All Git calls go through [`packages/util/git/`](../packages/util/git/src/index.ts) with closed unused stdin, `0o600` private temp files for stdin bytes, and scrubbed `GIT_*` environment variables.
