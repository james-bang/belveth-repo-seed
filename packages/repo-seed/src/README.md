---
description: "Maintain the CLI and its domain checks."
---

# CLI source

English | [中文](README.zh.md)

## Summary

[cli.ts](cli.ts) owns presentation, exit codes and fixed composition; [CLI requests](cli-requests.ts) select operations from parsed options. Operations receive an explicit host path and return structured results. [Package usage](../README.md) owns installation and public commands.

## Table of Contents

- [Domains](#modules)
- [Validation](#validation)

<a id="modules"></a>

## Domains

Foundation owns shared [Markdown syntax](foundation/formats/markdown.ts), [YAML](foundation/formats/yaml.ts), [Schema](foundation/formats/frontmatter-schema.ts), [OKF](foundation/okf/run.ts), [i18n](foundation/i18n/README.md), configured [document checks](foundation/checks/README.md) and [Skills metadata](foundation/checks/README.md). [Wiki](modules/wiki/README.md) and [Notes](modules/notes/README.md) own their module policies and resource choices.

[CLI wiring](cli.ts) selects ordinary operations; the [shared runner](foundation/checks/run.ts) aggregates results without importing modules. [Resource adaptation](foundation/resources/materials.ts) receives the explicit package root and preserves literal examples. [Initialization](foundation/resources/init.ts) applies the selected resource plan and creates missing host files. No operations facade or module registry is required.

<a id="validation"></a>

Shared paths, file discovery and Git access belong to foundation/workspace. Host configuration reading belongs to foundation/workspace/config.ts; the CLI composes root validation with module-owned fields, and structured results belong to foundation/result.ts. Runtime settings belong to the host .agents/repo-seed-config.yml; each consumer validates its own section.

## Validation

Run `pnpm run lint` and `pnpm run test:tools` from the repository root. The [package validation contract](../README.md#validation) defines development and installed-package checks. Pure tests and their helpers belong to the repository test tree; installed checks retain their required runtime examples.

## Dev Note

None.
