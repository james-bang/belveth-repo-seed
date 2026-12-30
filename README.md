<div align="center">

# BelVeth Repo Seed

English | [中文](README.zh.md)

**Bring DeepSeek Harness's AI-native repository engineering to any codebase.**

[![Version](https://img.shields.io/badge/version-0.2.0--alpha.0-d74027)](package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-12435d)](LICENSE)
[![Runtime](https://img.shields.io/badge/runtime-Node%2024%2B%20%7C%20Native%20Binary-147870)](docs/cli-reference.md)
[![DSH Baseline](https://img.shields.io/badge/DSH%20baseline-a27af8b272-2f5d50)](scripts/dsh-watchlist.yaml)

![A sprouting seed in a red scarf walks a red thread connecting two open books across an ink-wash valley.](assets/repo-seed-first-run.png)

[Quick Start](#quick-start) · [How It Works](#how-it-works) · [Bundles & Packages](#bundles--packages) · [CLI](#cli-commands) · [Documentation](docs/README.md)

</div>

---

**BelVeth Repo Seed** packages the portable repository harness from [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (`dsh`) into **18 composable capability packages** and **4 installable bundles**.

It solves two problems at once:

1. **Adopt anywhere without stack lock-in**: works across **Python, Rust, Go, TypeScript, and C++** repositories — single-package or monorepo — without dropping `package.json`, `node_modules`, or DSH-specific scripts into your repo.
2. **Stay synced with DSH upstream**: tracks every upstream DSH instruction, skill, template, check ID, hook stage, and workflow in [`scripts/dsh-watchlist.yaml`](scripts/dsh-watchlist.yaml) so new engineering practices flow downstream cleanly.

## Why Repo Seed?

Fresh coding-agent sessions start blind: they miss past architectural trade-offs, bloat `AGENTS.md`, skip real-entry verification, or silently overwrite repo conventions. Repo Seed installs a lightweight, mechanically verified harness directly into Git:

- **Progressive context disclosure**: a compact `AGENTS.md` slot routes agents to on-demand Skills (`.agents/skills/seed-*/SKILL.md`) and host-owned local rules (`.agents/local/*.md`), guarded by CJK/English-fair `doc-budgets`.
- **Safe, conflict-aware upgrades**: managed skills upgrade cleanly while host-owned rules and your existing `AGENTS.md` prose are never overwritten.
- **Mechanical enforcement**: 22 built-in checks (`repo-seed lint`), change-scope-aware unified gates (`repo-seed gates`), and non-destructive hook/CI wiring (`repo-seed wire`).

## Quick Start

Install the CLI once (Node.js 24+ or a standalone native binary via `pnpm run build:binary`):

```sh
npm install -g @belveth/repo-seed@next
```

Run from the root of any Git repository:

```sh
# 1. Preview what init will create or slot into AGENTS.md (no writes)
repo-seed init --dry-run

# 2. Probe your host stack & commands, then install bundle/default
repo-seed init

# 3. Verify links, doc budgets, source doc-refs, skill metadata, and note rules
repo-seed lint

# 4. Run built-in harness checks + host native lint/tests in one command
repo-seed gates --mode fast

# 5. Wire Git hooks (lefthook or pre-commit) and GitHub Actions CI non-destructively
repo-seed wire
```

Need monorepo, frontend, or open-source release capabilities? Layer overlay bundles anytime:

```sh
repo-seed add bundle/monorepo
repo-seed add bundle/web
repo-seed add bundle/oss-release
```

## How It Works

Every file Repo Seed touches belongs to one of **three strict ownership zones**, tracked in `.agents/repo-seed.lock.json`:

```mermaid
flowchart LR
  DSH["DeepSeek Harness<br/>(Upstream a27af8b272)"] -->|sync:dsh + watchlist| Seed["BelVeth Repo Seed<br/>18 Packages · 4 Bundles"]
  Seed -->|repo-seed init / add / upgrade| M["Managed Zone<br/>.agents/skills/seed-*<br/>Upgraded cleanly; conflict on local edit"]
  Seed -->|slot markers only| S["Slotted Zone<br/>AGENTS.md<br/>Host prose outside slot never touched"]
  Seed -->|created once| H["Host-Owned Zone<br/>.agents/repo-seed.yml · .agents/local/*<br/>Never overwritten on upgrade"]
```

| Zone | Files | Upgrade Behavior |
|---|---|---|
| **Managed** | `.agents/skills/seed-*/SKILL.md`, managed templates | Updated automatically when pristine; blocks with conflict if edited locally |
| **Slotted** | `<!-- repo-seed:entry:start -->` block in `AGENTS.md` | Refreshes only the compact index slot; host prose outside markers stays untouched |
| **Host-Owned** | `.agents/repo-seed.yml`, `.agents/local/*.md`, `.agents/notes/` | Created once with stack-aware starters; never overwritten on `upgrade` |

Existing repositories keep their own tools and directories: if `docs/adr/` already exists, Repo Seed reuses it instead of creating `.agents/notes/`; if `lefthook.yml` or `.pre-commit-config.yaml` already exists, `repo-seed wire` merges non-destructively while preserving host hooks, comments, and YAML anchors.

## Bundles & Packages

Packages mirror DSH's two-level `packages/<group>/<pkg>/` pure-container structure ([full package index](packages/README.md) · [1:1 DSH mapping](docs/dsh-mapping.md)):

| Bundle | Activated Packages | Target Repositories |
|---|---|---|
| `bundle/default` | `instructions/root`, `docs/conventions`, `memory/notes`, `engineering/guidelines`, `engineering/review`, `verification/gates` | Any repository (installed by `repo-seed init`) |
| `bundle/monorepo` | `monorepo/workspace` | Multi-package workspaces and subsystem-organized repos |
| `bundle/web` | `ui/client-ux`, `verification/snapshots` | Web frontends and desktop clients |
| `bundle/oss-release` | `collaboration/github`, `release/packaging`, `docs/conventions` (`public_content: true`) | Open-source libraries, CLIs, and public releases |

**7 standalone opt-in packages** (`repo-seed add <group>/<pkg>`):
`memory/postmortem` · `engineering/agent-tools` · `engineering/persistence` · `verification/benchmarks` · `docs/i18n` · `docs/site` · `release/vendor`

All 19 portable Skills retain their exact DSH original suffixes with the `seed-` prefix (for example `seed-code-review`, `seed-pre-push-checks`, `seed-doc-writing`, `seed-trim-cot-leakage`, `seed-archive-agent-notes`, `seed-agent-experience`).

## CLI Commands

| Command | Purpose |
|---|---|
| `repo-seed init` | Probe host stack/commands and install selected bundles or packages (`--bundle`, `--packages`, `--dry-run`) |
| `repo-seed add <target>` | Layer an additional bundle (`bundle/web`) or package (`docs/i18n`) onto an initialized repo |
| `repo-seed upgrade` | Upgrade managed skills and `AGENTS.md` slots safely without touching host-owned rules (`--advise`, `--dry-run`) |
| `repo-seed lint [path]` | Run built-in harness checks for active packages (`--base`, `--cached`, `--check <ids>`, `--json`) |
| `repo-seed gates` | Run built-in checks + host native `lint`, `test_unit`, `verify_entry` (`--mode fast\|ci\|full`, `--base`, `--auto-base`) |
| `repo-seed wire [target]` | Non-destructively wire `lefthook`, `pre-commit`, and GitHub Actions CI (`hooks\|ci\|all`, `--dry-run`) |
| `repo-seed change-scope` | Output committed diff (`--no-renames`) and dirty worktree layers (`staged`, `unstaged`, `untracked`) as JSON |
| `repo-seed doctor` | Diagnose unconfigured host commands, missing artifacts, managed-file drift, and broken symlinks |

Full flags and configuration schema: [docs/cli-reference.md](docs/cli-reference.md).

## Documentation

Structured after DeepSeek Harness's **One Home per Fact** tier taxonomy ([docs/AGENTS.md](docs/AGENTS.md)):

- [Documentation Hub](docs/README.md) — full documentation map (English & [中文](docs/README.zh.md))
- [Architecture](docs/architecture.md) — dual-loop design, 3-zone adoption engine, and package layering
- [CLI & Configuration Reference](docs/cli-reference.md) — all commands, flags, exit codes, and `.agents/repo-seed.yml`
- [Cookbook](docs/cookbook/README.md) — step-by-step guides for [adopting a repo](docs/cookbook/adopting-a-repo.md) and [syncing DSH upstream](docs/cookbook/syncing-dsh-upstream.md)
- [Development Guide](docs/development.md) — workspace setup, commands, adding packages, and building native binaries
- [Testing & Evals](docs/testing.md) — unit/E2E verification and heterogeneous Fresh-Agent A/B evaluation (`eval:ab`)
- [DSH 1:1 Package Map](docs/dsh-mapping.md) — complete mapping to DeepSeek Harness (`a27af8b272`)
- [AGENTS.md](AGENTS.md) — standing orders for coding agents working in this repository

## License & Attribution

Licensed under [MIT](LICENSE). Upstream DeepSeek Harness attribution is preserved in [NOTICE](NOTICE).

> Legacy v0.1 (`@belveth/repo-seed@0.1.2`) is preserved on branch `legacy/v0.1`.
