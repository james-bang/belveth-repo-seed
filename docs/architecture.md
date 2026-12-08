---
description: "Trace CLI operations to domain checks, delivered resources and host-owned files."
---

# Repo Seed architecture

English | [中文](architecture.zh.md)

## Summary

Repo Seed initializes missing knowledge resources and checks project documents, Notes and bilingual pairs through one CLI. Each operation receives an explicit host directory. The host owns its content, configuration and Git history.

## Table of Contents

- [Responsibilities](#responsibilities)
- [Module protocol](#module-protocol)
- [Foundation](#foundation)
- [Operation flow](#flow)
- [This repository's documents](#repository)

<a id="responsibilities"></a>

## Responsibilities

| Component | Responsibility |
|---|---|
| [CLI](../cli/main.ts) | Resolve the host and package paths, compose fixed calls and resource plans, present results and exit codes |
| [Foundation](#foundation) | Six groups share formats, host access, OKF, i18n, configured checks and adoption; common results connect operations |
| [Docs](../modules/docs/), [Wiki](../modules/wiki/), [Notes](../modules/notes/) and [i18n](../modules/i18n/) | Own module entry text, scope and resources. Use Foundation for shared methods and checks |
| [Check runner](../foundation/src/checks/run.ts) | Execute supplied functions independently, preserving findings and actual coverage |
| [Adoption](../foundation/src/adoption/materials.ts) and [initialization](../foundation/src/adoption/write.ts) | Adapt installed links and apply the selected plan while preserving existing host files |
| Host files and Git | Retain authored content, reviewed pair snapshots and protected Notes history |

The [assets tree](../foundation/assets) is the editable source of delivered rules and templates. It contains no host's completed knowledge. Installation and ordinary checks do not register Git drivers; registration follows its explicit procedure.

<a id="module-protocol"></a>

## Integrate a built-in module

Only `id` is required. A module selects the contributions it implements and owns `module.ts`, runtime code, deliverable assets and domain tests under `modules/<id>/`. Import the definition and add it to the distribution registry. Wiki demonstrates resource projection and Notes demonstrates a record lifecycle. [Module interface](../foundation/src/module.ts) · [Registry](../cli/builtins.ts) · [Wiki](../modules/wiki/module.ts) · [Notes](../modules/notes/module.ts)

```mermaid
flowchart LR
    Host["Host checks configuration"] --> CLI["CLI selects registered capabilities"]
    Module["Module definitions and assets"] --> CLI
    Foundation["Foundation formats, access and i18n"] --> CLI
    CLI --> Init["init delivers and hands off"]
    CLI --> Diff["resources diff compares static copies"]
    CLI --> Lint["lint runs applicable checks"]
```

| Contribution | Consumer and boundary |
|---|---|
| `id`, `config` | Unique selection name, configuration fields, defaults and host path validation |
| `assets`, `materials` | Project host files and comparable sources, or map package-owned rule trees to host directories. Configured content paths can contribute to initial docs scope |
| `sharedMethods` | Select common document methods. Identical projections from the same source can be shared. Competing targets fail before writes |
| `bootstrap`, `entry` | Prepare host state at adoption and optionally supply root instructions and a next task. An empty entrance preserves the root file state |
| `checks`, `commands` | Supply scoped checks and dedicated CLI actions. Cross-capability commands are bound by the application |

A module that contributes an `entry` keeps its root instructions and init task in `modules/<id>/assets/init.md`. The top-level `markdown` fence supplies the root instructions, and the top-level `text` fence supplies the task. The module provides values for `{{name}}` placeholders. Use `{{name|default}}` when the template supplies text for a missing value. Foundation owns the [common init text](../foundation/assets/init/common.md). Init lists the selected modules in registry order under Enabled modules. Each module's registered ID heads its section and identifies its `repo-seed:module:<id>:start` and `repo-seed:module:<id>:end` comments. Init compares the entire generated root entry when planning the integration. Package templates reach the host as rendered text. [Template ownership decision](../.agents/notes/implemented/architecture/2026-12-08-init-guidance-templates.md)

Shared Foundation Skills use `seed-<verb>-<object>` and module Skills use `seed-<module>-<action>`. Notes owns OKF decision records, attachments and frozen manifests. Its `decision_status` follows the record directory. Hosts select bilingual maintenance by document path. The application coordinates both operations before writing seals. [Notes format decision](../.agents/notes/implemented/architecture/2026-12-08-notes-okf-format.md) · [Seal command](../cli/commands/notes.ts)

Runtime sources and assets ship in one distribution. Hosts own their adopted copies and data. Wiki uses `.agents/references/wiki/` for authoring methods. The configured `content.dir` contains the overview, log and authored knowledge. [Shared resource ownership decision](../.agents/notes/implemented/architecture/2026-11-12-shared-assets-ownership.md) · [Host setup](../README.md) · [Acceptance record](records/module-protocol/acceptance.md)

<a id="foundation"></a>

## Foundation

Foundation has six groups. Ordinary functions receive explicit inputs; importing a group triggers no checks or host writes.

| Group | Responsibility |
|---|---|
| [formats](../foundation/src/formats) | Markdown, YAML, Frontmatter, caller-supplied Schema, links and document IDs |
| [workspace](../foundation/src/workspace) | Host paths, file discovery, configuration reading and shared Git access |
| [okf](../foundation/src/okf) | Knowledge-format fields, bodies, reserved files and its own remark pipeline |
| [i18n](../foundation/src/i18n/) | Pairing, reviewed snapshots, confirmation, briefing and merge |
| [checks](../foundation/src/checks/) | Configured project checks, Skills metadata, native Markdownlint and neutral result aggregation |
| [adoption](../foundation/src/adoption) | Package-tree reading, installed-link adaptation, file planning and missing-file writes |

[Common results](../foundation/src/result.ts) are an exchange contract. Repository dependency checks enforce inward imports and an acyclic graph. Formats interprets supplied content without reading a host. Workspace reads selected inputs without owning Wiki constraints or i18n snapshot policy. Adoption calls i18n for text-preserving record adaptation. Notes imports no i18n code: it owns primary records, opaque attachments and immutable seals. i18n owns pair formats without Notes lifecycle knowledge; the application composes them explicitly.

[Package location](../cli/package-path.ts) supplies an explicit package root to adoption.

Runtime settings belong to the host .agents/repo-seed-config.yml. [Configuration reading](../foundation/src/workspace/config.ts) owns file access; each consumer validates its section. The [built-in capabilities](../cli/builtins.ts) contribute configuration fields, adoption defaults and scoped checks. Wiki owns its field validation even when a supplied field belongs to an unselected Wiki.

<a id="flow"></a>

## Operation flow

The CLI parses flags once; [request selection](../cli/cli-requests.ts) supplies typed operations. Literal arguments after `--` remain paths; read-only operations cannot become confirmation or apply through a second flag parse. Foundation groups use ordinary imports, with the detailed dependency rules in the domain decision.

The CLI resolves the selected host and calls the requested operation. Initialization reads host configuration, combines selected resources, validates planned destinations and creates missing files. Lint reads declared checks and each domain's scope, then combines diagnostics and execution coverage without modifying host content.

Initialization returns capability-specific root instruction snippets and remaining tasks through [handoff guidance](../foundation/src/adoption/guidance.ts). [Resource comparison](../foundation/src/adoption/diff.ts) reads projected materials and static Wiki resources without preparing actual Notes state. It allows confined read-only aliases, preserves host files and retains completed results on read failure; current two-way differences require human review.

Root integration is owned by [root-integration](../foundation/src/adoption/root-integration.ts): it preflights entry plans, serializes cooperating init calls, delivers resources first and publishes a complete root file. Existing bytes and matching entries are retained. Review differences or opt out explicitly; the publication guarantee does not make resource writes transactional.

i18n confirmation writes the pair's sidecar and stores reviewed text in the host's Git objects and snapshot refs. Briefing reads the last confirmation and current text; its explicit apply mode can update eligible code-fence changes, and confirmation remains a separate action. For new Note archives, [application composition](../cli/commands/notes.ts) matches the original implemented-record path against i18n scope, validates selected pair buffers and related Note metadata, then invokes sealing against the trusted pre-change commit. Destination archive ignores cannot bypass preparation; frozen records use immutable seals without translation revalidation. Record groups cannot gain attachments after sealing. A passing mechanical check does not establish translation fidelity or useful Wiki content.

<a id="repository"></a>

## This repository's documents

The repository root is the @belveth/repo-seed package. One package manifest and one lockfile importer own build and dependencies; one TypeScript project covers cli, foundation, modules, tests and maintenance scripts. The publication allowlist includes runtime source, assets and license material while excluding root project AGENTS, docs, scripts, tests and actual .agents data. pnpm-workspace.yaml retains only the esbuild installation policy, and independent checkout acceptance verifies that pnpm discovers exactly one package.

Root docs describes this project; package assets defines what other projects can adopt. Each entry under .agents/references and .agents/skills links to its Foundation or module source. Edit and navigate shared rules at their physical source paths. Root docs/i18n scope selects those paths once, including in cached checks. Root .agents/repo-seed-config.yml retains actual settings, while foundation/assets/repo-seed-config.yml is a default template. Actual Notes and frozen archive state remain real files under .agents/notes; shared Notes guidance belongs to modules/notes/assets/references/notes.

Agents and tools use the same selected [terminology](../foundation/assets/references/i18n/terminology.md) and [template](../foundation/assets/references/i18n/translation-prompt.md). Read-only translation input aliases must resolve inside the project; configuration and resource writes continue rejecting symlinks. Other hosts receive regular copied resources selected by capability: Notes guidance and its archive Skill, i18n references and its manual Skill, plus shared methods. Adoption projects capability-conditional source sections before adapting links; newly delivered materials contain no visible links into unselected capabilities. Retained links keep their normal checks; selected runtime inputs never fall back. Existing adopted copies require reviewed refresh when selection changes. Default i18n scope covers README/docs; each host explicitly includes any Notes records it wants paired. Inactive translation attachments do not require i18n; reentry checks and reviews drift before confirmation. The delivered-resource verifier checks those copies in a temporary host; workspace acceptance checks the development aliases and committed clone recovery separately.

The [Notes/i18n independence decision](../.agents/notes/implemented/architecture/2026-11-12-notes-i18n-independence.md) owns record grouping, archive preparation and independent lifecycle. The [conditional host navigation decision](../.agents/notes/implemented/architecture/2026-11-12-conditional-host-navigation.md) owns delivery-time instruction selection. The [foundation domain decision](../.agents/notes/implemented/architecture/2026-11-11-foundation-domain-boundaries.md) defines six-group ownership and import direction. The [unified CLI decision](../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.md) owns command composition.

[Root AGENTS.md](../AGENTS.md) owns global instructions, task routes and required checks; .agents/repo-seed-config.yml selects checks and holds the independently validated docs/i18n sections in the same file. The CLI reads these project-relative settings. Wiki-local contracts remain with their content; project explanations and engineering evidence remain in docs.

## Dev Note

None.
