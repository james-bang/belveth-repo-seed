---
description: "Maintain the CLI and its domain checks."
---

# CLI source

English | [中文](README.zh.md)

## Summary

[cli.ts](cli.ts) owns arguments, presentation and exit codes. Operations receive an explicit host path and return structured results. [Package usage](../README.md) owns installation and public commands.

## Table of Contents

- [Domains](#modules)
- [Validation](#validation)

<a id="modules"></a>

## Domains

[Markdown](foundation/checks/docs/README.md) owns public document rules, [Notes](modules/notes/README.md) owns lifecycle and archive checks, and [i18n](foundation/i18n/README.md) owns pairing and recovery. [Skills](foundation/skills/README.md) checks invocation metadata. [Wiki](modules/wiki/README.md) owns knowledge-document validation; [lint.ts](lint.ts) aggregates only declared checks. [Resources](resources.ts) adapts package-owned links while preserving literal examples; [seed.ts](seed.ts) creates missing host files.

<a id="validation"></a>

Shared paths, file discovery and Git blob IDs belong to foundation/repository; configuration loading belongs to foundation/config and structured results to foundation/diagnostics. Runtime settings belong to the host .agents/repo-seed-config.yml; each consumer validates its own section.

## Validation

Run `pnpm run lint` and `pnpm run test:tools` from the repository root. The [package validation contract](../README.md#validation) defines development and installed-package checks. Pure tests and their helpers belong to the repository test tree; installed checks retain their required runtime examples.

## Dev Note

None.
