---
description: "Maintain the CLI, shared foundation and product modules."
---

# CLI source

English | [中文](README.zh.md)

## Summary

[cli.ts](cli.ts) resolves the host and package paths, composes selected operations and presents results. [CLI requests](cli-requests.ts) select typed operations from parsed options. [Package usage](../README.md) owns installation and public commands.

## Table of Contents

- [Responsibilities](#modules)
- [Validation](#validation)

<a id="modules"></a>

## Responsibilities

Foundation has six groups. Ordinary functions receive explicit inputs; importing a group triggers no checks or host writes.

| Group | Responsibility |
|---|---|
| [formats](foundation/formats/) | Markdown, YAML, Frontmatter, caller-supplied Schema, links and document IDs |
| [workspace](foundation/workspace/) | Host paths, file discovery, configuration reading and shared Git access |
| [okf](foundation/okf/) | Knowledge-format fields, bodies, reserved files and its own remark pipeline |
| [i18n](foundation/i18n/README.md) | Pairing, reviewed snapshots, confirmation, briefing and merge |
| [checks](foundation/checks/README.md) | Configured project checks, Skills metadata, native Markdownlint and neutral result aggregation |
| [adoption](foundation/adoption/) | Package-tree reading, installed-link adaptation, file planning and missing-file writes |

[Common results](foundation/result.ts) are an exchange contract. Repository dependency checks enforce inward imports and an acyclic graph. Formats interprets supplied content without reading a host. Workspace reads selected inputs without owning Wiki constraints or i18n snapshot policy. Adoption calls i18n for text-preserving record adaptation.

[Wiki](modules/wiki/README.md) and [Notes](modules/notes/README.md) own their module rules, scopes and resource choices. CLI wiring calls ordinary functions; the [runner](foundation/checks/run.ts) aggregates supplied callbacks without discovering modules. [Package location](package-path.ts) supplies an explicit package root to adoption.

Runtime settings belong to the host .agents/repo-seed-config.yml. [Configuration reading](foundation/workspace/config.ts) owns file access; each consumer validates its section. The CLI composes root validation with Wiki-owned fields and selects initialization defaults.

<a id="validation"></a>

## Validation

Run `pnpm run lint` and `pnpm run test:tools` from the repository root. The [package validation contract](../README.md#validation) defines development and installed-package checks. Pure tests and their helpers belong to the repository test tree; installed checks retain their required runtime examples.

## Dev Note

None.
