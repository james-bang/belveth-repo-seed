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
| [Foundation](../packages/repo-seed/src/README.md) | Share Markdown, YAML, Schema, OKF, i18n, configured checks, configuration, resources and repository mechanisms |
| [Wiki](../packages/repo-seed/src/modules/wiki/README.md) and [Notes](../packages/repo-seed/src/modules/notes/README.md) | Own module policy, file scope and module-specific resources; consume foundation |
| [Check runner](../packages/repo-seed/src/foundation/checks/run.ts) | Execute supplied functions independently, preserving findings and actual coverage |
| [Resources](../packages/repo-seed/src/foundation/resources/materials.ts) and [initialization](../packages/repo-seed/src/foundation/resources/init.ts) | Adapt installed links and apply the selected plan while preserving existing host files |
| Host files and Git | Retain authored content, reviewed pair snapshots and protected Notes history |

The [assets tree](../packages/repo-seed/assets) is the editable source of delivered rules and templates. It contains no host's completed knowledge. Installation and ordinary checks do not register Git drivers; registration follows its explicit procedure.

<a id="flow"></a>

## Operation flow

The CLI resolves the selected host and calls the requested operation. Initialization reads host configuration, combines selected resources, validates planned destinations and creates missing files. Lint reads declared checks and each domain's scope, then combines diagnostics and execution coverage without modifying host content.

i18n confirmation writes the pair's sidecar and stores reviewed text in the host's Git objects and snapshot refs. Briefing reads the last confirmation and current text; its explicit apply mode can update eligible code-fence changes, and confirmation remains a separate action. Notes sealing records archive hashes against a trusted pre-change commit. A passing mechanical check does not establish translation fidelity or useful Wiki content.

<a id="repository"></a>

## This repository's documents

Root docs describes this project; package assets defines what other projects can adopt. The repository pairing manifest explicitly selects [package terminology](../packages/repo-seed/assets/docs/i18n/terminology.md), and prompt validation selects the assets directory as its project input. These bindings let this repository maintain its own documentation without a directory alias to delivered rules.

The [unified CLI decision](../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.md) owns the implementation boundary. The [MVP proposal](../.agents/notes/proposed/architecture/2026-10-16-belveth-mvp-integration.md) retains substantive Wiki content and the maintenance index as separate acceptance work.

[Root AGENTS.md](../AGENTS.md) owns global instructions, task routes and required checks; .agents/repo-seed-config.yml selects checks and holds the independently validated docs/i18n sections in the same file. The CLI reads these project-relative settings. Wiki-local contracts remain with their content; project explanations and engineering evidence remain in docs.

## Dev Note

None.
