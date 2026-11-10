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

[Markdown](markdown/README.md) owns public document rules, [Notes](notes/README.md) owns lifecycle and archive checks, and [i18n](i18n/README.md) owns pairing and recovery. [Skills](skills/README.md) checks invocation metadata. [Wiki](wiki/README.md) owns knowledge-document validation; [lint.ts](lint.ts) aggregates only declared checks. [Resources](resources.ts) adapts package-owned links while preserving literal examples; [seed.ts](seed.ts) creates missing host files.

<a id="validation"></a>

## Validation

Run `pnpm run lint` and `pnpm run test:tools` from the repository root. [Installed acceptance](../tests/host-package-acceptance.ts) checks host boundaries; [adoption](../tests/adoption/README.md) covers business tasks and history. Repository-only [resource and exit checks](../../../scripts/maintenance/README.md) are not host runtime APIs.

## Dev Note

None.
