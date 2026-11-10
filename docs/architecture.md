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
| [CLI](../packages/repo-seed/src/cli.ts) | Resolve arguments and project root; present results and exit codes |
| [Initialization](../packages/repo-seed/src/seed.ts) | Plan resources and create missing host files while preserving existing files |
| [Lint](../packages/repo-seed/src/lint.ts) | Run the domains selected by the host, retaining findings and independent execution failures |
| [Domain modules](../packages/repo-seed/src/README.md) | Own Markdown, Wiki, Notes and i18n semantics and their file scopes |
| [Resources](../packages/repo-seed/src/resources.ts) | Read package-owned rules and adapt source links for installed hosts |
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

[Root AGENTS.md](../AGENTS.md) owns global instructions, task routes and required checks; .agents/config/config.yml selects checks, with separate documentation and bilingual manifests under the same config directory. The CLI reads these project-relative settings. Wiki-local contracts remain with their content; project explanations and engineering evidence remain in docs.

## Dev Note

None.
