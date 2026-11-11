---
description: "Trace CLI operations to domain checks, delivered resources and host-owned files."
---

# Repo Seed architecture

English | [中文](architecture.zh.md)

## Summary

Repo Seed initializes missing knowledge resources and checks project documents, Notes and bilingual pairs through one CLI. Each operation receives an explicit host directory. The host owns its content, configuration and Git history.

## Table of Contents

- [Responsibilities](#responsibilities)
- [Operation flow](#flow)
- [This repository's documents](#repository)

<a id="responsibilities"></a>

## Responsibilities

| Component | Responsibility |
|---|---|
| [CLI](../packages/repo-seed/src/cli.ts) | Resolve the host and package paths, compose fixed calls and resource plans, present results and exit codes |
| [Foundation](../packages/repo-seed/src/README.md) | Six groups share formats, host access, OKF, i18n, configured checks and adoption; common results connect operations |
| [Wiki](../packages/repo-seed/src/modules/wiki/README.md) and [Notes](../packages/repo-seed/src/modules/notes/README.md) | Own module policy, file scope and module-specific resources; consume foundation |
| [Check runner](../packages/repo-seed/src/foundation/checks/run.ts) | Execute supplied functions independently, preserving findings and actual coverage |
| [Adoption](../packages/repo-seed/src/foundation/adoption/materials.ts) and [initialization](../packages/repo-seed/src/foundation/adoption/write.ts) | Adapt installed links and apply the selected plan while preserving existing host files |
| Host files and Git | Retain authored content, reviewed pair snapshots and protected Notes history |

The [assets tree](../packages/repo-seed/assets) is the editable source of delivered rules and templates. It contains no host's completed knowledge. Installation and ordinary checks do not register Git drivers; registration follows its explicit procedure.

<a id="flow"></a>

## Operation flow

The CLI parses flags once and selects explicit requests. Literal arguments after `--` remain paths; read-only operations cannot become confirmation or apply through a second flag parse. Foundation groups use ordinary imports, with the detailed dependency rules in the domain decision.

The CLI resolves the selected host and calls the requested operation. Initialization reads host configuration, combines selected resources, validates planned destinations and creates missing files. Lint reads declared checks and each domain's scope, then combines diagnostics and execution coverage without modifying host content.

i18n confirmation writes the pair's sidecar and stores reviewed text in the host's Git objects and snapshot refs. Briefing reads the last confirmation and current text; its explicit apply mode can update eligible code-fence changes, and confirmation remains a separate action. Notes sealing records archive hashes against a trusted pre-change commit. A passing mechanical check does not establish translation fidelity or useful Wiki content.

<a id="repository"></a>

## This repository's documents

Root docs describes this project; package assets defines what other projects can adopt. The unified configuration explicitly selects the adopted [terminology](../.agents/references/i18n/terminology.md) and [template](../.agents/references/i18n/translation-prompt.md) for both Agents and tools. The separate delivered-resource prompt check selects the assets directory as its project input. These bindings let this repository maintain its own documentation without a directory alias to delivered rules.

The [foundation domain decision](../.agents/notes/implemented/architecture/2026-11-11-foundation-domain-boundaries.md) defines six-group ownership and import direction. The [unified CLI decision](../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.md) owns command composition. The [MVP proposal](../.agents/notes/proposed/architecture/2026-10-16-belveth-mvp-integration.md) retains substantive Wiki content and the maintenance index as separate acceptance work.

[Root AGENTS.md](../AGENTS.md) owns global instructions, task routes and required checks; .agents/repo-seed-config.yml selects checks and holds the independently validated docs/i18n sections in the same file. The CLI reads these project-relative settings. Wiki-local contracts remain with their content; project explanations and engineering evidence remain in docs.

## Dev Note

None.
