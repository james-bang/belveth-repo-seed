---
description: "Trace CLI operations to module checks, delivered resources and host-owned files."
---

# Repo Seed architecture

English | [中文](architecture.zh.md)

## Summary

Repo Seed initializes missing knowledge resources and checks project documents, Notes and bilingual pairs through one CLI. Each operation targets a selected host directory. The host owns its content, configuration and Git history.

## Table of Contents

- [Responsibilities](#responsibilities)
- [Module protocol](#module-protocol)
- [Shared modules](#foundation)
- [Operation flow](#flow)
- [This repository's documents](#repository)

<a id="responsibilities"></a>

## Responsibilities

| Component | Responsibility |
|---|---|
| [CLI](../cli/main.ts) | Resolve the host and package roots, compose built-in modules and present results and exit codes |
| [Docs](../modules/docs/) | Own [document checks](../modules/docs/src/checks/), Skill metadata checks and the budget command |
| [Wiki](../modules/wiki/) | Own knowledge starter pages, authoring references and checks, including its [Markdownlint adapter](../modules/wiki/src/markdownlint/) |
| [Notes](../modules/notes/) | Own decision records, attachments, lifecycle checks and archive seals |
| [i18n](../modules/i18n/) | Own bilingual scope, confirmation, snapshots, translation prompts and merges |
| [Check runner](../cli/checks.ts) | Run the supplied checks independently and report findings and actual coverage |
| Host files and Git | Retain authored content, reviewed pair snapshots and protected Notes history |

The `checks` field in the host configuration selects Docs, Wiki, Notes and i18n. The CLI composes the available definitions through ordinary static imports.

<a id="module-protocol"></a>

## Integrate a built-in module

A built-in module owns its definition in `modules/<id>/module.ts` alongside its code, assets and tests. Only `id` is required. Import the definition and add it to the registry. Modules that only provide shared functions or materials can export those directly. [Module interface](../modules/module.ts) · [Registry](../cli/builtins.ts) · [Wiki example](../modules/wiki/module.ts) · [Notes example](../modules/notes/module.ts)

```mermaid
flowchart LR
    Host["Host checks configuration"] --> CLI["CLI selects registered modules"]
    Module["Module definitions"] --> CLI
    CLI --> Init["init delivers resources and guidance"]
    CLI --> Diff["resources diff compares static copies"]
    CLI --> Lint["lint runs applicable checks"]
```

| Contribution | Consumer and boundary |
|---|---|
| `id`, `config` | Supply the selection name, configuration fields, defaults and host path validation |
| `assets`, `materials` | Project host files or map package-owned rule trees to host destinations. Configured Wiki paths can extend the initial Docs scope |
| `bootstrap`, `entry` | Prepare host state at adoption and supply root instructions or a next task. Without an entry, init preserves the root file state |
| `checks`, `commands` | Supply scoped checks and dedicated CLI actions. The CLI binds optional calls between modules |

A module that contributes an `entry` keeps its root instructions and init task in `modules/<id>/assets/init.md`. The top-level `markdown` fence supplies the instructions and the top-level `text` fence supplies the task. The module supplies values for `{{name}}` placeholders. Use `{{name|default}}` when the template supplies a fallback value. Init renders the common template, lists selected modules in registry order under Enabled modules, and marks each section with its module ID. Init compares the complete generated entry when planning integration. [Common init template](../modules/adoption/assets/init/common.md) · [Template ownership decision](../.agents/notes/implemented/architecture/2026-12-08-init-guidance-templates.md)

The package ships runtime code with its assets. Hosts own the adopted copies. Wiki authoring references go to `.agents/references/wiki/`. The configured `content.dir` contains the overview, log and authored knowledge. [Host setup](../README.md) · [Module acceptance record](records/module-protocol/acceptance.md)

<a id="foundation"></a>

## Shared modules

| Module | Responsibility |
|---|---|
| [Formats](../modules/formats/src/) | Parse and render supplied text, including Markdown, YAML and pairing records |
| [Workspace](../modules/workspace/src/) | Read host paths, files, configuration and Git objects |
| [OKF](../modules/okf/) | Define and validate the shared knowledge format and publish its reference for Wiki and Notes |
| [Writing](../modules/writing/assets/) | Supply common documentation rules and Skills to Docs, Notes and i18n |
| [Adoption](../modules/adoption/) | Project selected assets, adapt links and pairing records, and plan and apply host writes |

Formats works on supplied text. Workspace handles host reads. Adoption uses both and computes pairing hashes after adapting the delivered text. The dependency checks enforce acyclic imports and keep host access and product policy out of shared formats. [Common results](../modules/result.ts) · [Layout decision](../.agents/notes/implemented/architecture/2026-12-08-flat-module-layout.md)

The host owns `.agents/repo-seed-config.yml`. Workspace reads the file and the modules own field validation and defaults. Wiki validates a supplied field even if Wiki is unselected. The adoption sample is checked against the selected module defaults. [Configuration reader](../modules/workspace/src/config.ts) · [Sample configuration](../modules/adoption/assets/repo-seed-config.yml)

<a id="flow"></a>

## Operation flow

The CLI parses flags once and calls the requested operation on the selected host. Literal arguments after `--` stay paths. Lint executes the applicable checks and reports diagnostics and actual coverage without modifying host content.

Init and `resources diff` share the static projection of selected resources. Adoption projects each identical source and destination once, applies conditions for selected modules, and adapts links before computing the final shared sidecar hashes. Links to the package's configuration sample become links to the generated host configuration. Init also calls module `bootstrap` functions. Resource comparison is read-only and retains completed findings on read failure. Review two-way differences before merging updates into adopted copies. [Material projection](../modules/adoption/src/materials.ts) · [Resource comparison](../modules/adoption/src/diff.ts)

Init preflights resource and root-entry plans, serializes cooperating calls, delivers missing files, then publishes the complete root file. It retains existing resource bytes and matching root entries. Root entry differences require review or an explicit opt-out. A failed resource write can leave partial output before root publication. [Root integration](../modules/adoption/src/root-integration.ts)

i18n confirmation writes the pair sidecar and stores reviewed text in the host's Git objects and snapshot refs. Briefing compares the last confirmation with current text. Its explicit apply mode updates eligible code fences, and confirmation remains a separate action. Git driver registration is explicit. Hosts upgrading from an older package layout can review the resource diff and re-register the driver at its current package path. [i18n tools](../GUIDE.md#i18n-tools)

Notes owns the seal command. The CLI supplies an optional i18n check that matches each new candidate's original `implemented/` path against the host's bilingual scope. Notes checks record metadata and verifies new pairs through that check before sealing the same candidate bytes against the trusted baseline. Established archive records keep their existing seals and attachment membership. [Notes command](../modules/notes/module.ts) · [i18n archive check](../cli/commands/notes.ts) · [Notes and i18n independence](../.agents/notes/implemented/architecture/2026-11-12-notes-i18n-independence.md)

<a id="repository"></a>

## This repository's documents

The root is the `@belveth/repo-seed` package. One manifest and one lockfile importer own the build and dependencies. One TypeScript project covers `cli/`, `modules/`, `tests/` and maintenance scripts. The publication allowlist includes runtime source, assets and licenses and excludes project instructions, docs, scripts, tests and actual `.agents/` data. Workspace acceptance checks that an independent checkout discovers one package.

The root `docs/` describes this project. Module assets define what other projects can adopt. Individual entries in `.agents/references/` and `.agents/skills/` link to module sources. Edit shared rules at those physical paths. The Docs and i18n scopes select them once, and cached pairing uses them too. Actual configuration, Notes and frozen archive state belong to the root `.agents/` directory. [Project instructions](../AGENTS.md) · [Shared asset ownership](../.agents/notes/implemented/architecture/2026-11-12-shared-assets-ownership.md)

Agents and tools use the configured terminology and prompt. Read-only input aliases must resolve within the project. Configuration and resource writes require real paths. Hosts receive regular files with links adapted for the selected modules, and changing selection requires a reviewed refresh. Default bilingual scope covers README and docs. Hosts explicitly add Notes they want paired. Workspace acceptance covers development aliases and committed clone recovery, and delivered-resource checks cover installed copies. [Terminology](../modules/i18n/assets/references/i18n/terminology.md) · [Translation prompt](../modules/i18n/assets/references/i18n/translation-prompt.md) · [Conditional host navigation](../.agents/notes/implemented/architecture/2026-11-12-conditional-host-navigation.md)

## Dev Note

None.
