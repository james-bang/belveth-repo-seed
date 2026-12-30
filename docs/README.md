# Documentation Hub

English | [中文](README.zh.md)

Documentation for **BelVeth Repo Seed** follows DeepSeek Harness's **One Home per Fact** tier taxonomy ([docs/AGENTS.md](AGENTS.md)). Each topic lives in one authoritative document and is linked from everywhere else.

## User Documentation

| Guide | What you will find |
|---|---|
| [Adopting a Repository](cookbook/adopting-a-repo.md) | End-to-end walkthrough for Python, Rust, Go, TypeScript, and monorepo hosts |
| [CLI & Configuration Reference](cli-reference.md) | Every subcommand, flag, exit code, `.agents/repo-seed.yml` field, and all 22 built-in checks |
| [Packages & Bundles Index](../packages/README.md) | Overview of all 4 bundles, 5 structural packages, and 18 capability packages |

## Architecture & Upstream Alignment

| Document | What you will find |
|---|---|
| [Architecture](architecture.md) | Dual-loop system design, 3-zone adoption engine, unified gate runner, and non-destructive wiring |
| [DSH 1:1 Package Map](dsh-mapping.md) | 1:1 mapping against DeepSeek Harness (`a27af8b272`) across instructions, skills, templates, hooks, and checks |
| [Upstream Watchlist](../scripts/dsh-watchlist.yaml) | Machine-verified tracking manifest for DSH upstream diff routing |

## Contributor & Maintainer Guides

| Guide | What you will find |
|---|---|
| [Development Guide](development.md) | Local setup, workspace rules, adding a package, and building standalone native binaries (`build:binary`) |
| [Testing & Fresh-Agent Evals](testing.md) | Unit/E2E tests, self-dogfooding checks, and heterogeneous host A/B evaluations (`eval:ab`) |
| [Syncing DSH Upstream](cookbook/syncing-dsh-upstream.md) | Step-by-step runbook for reviewing and absorbing a new DeepSeek Harness commit |
| [Cookbook Index](cookbook/README.md) | All task-oriented how-to guides |
| [Documentation Standard](AGENTS.md) | Tier taxonomy, writing rules, and doc-budget guardrails |
