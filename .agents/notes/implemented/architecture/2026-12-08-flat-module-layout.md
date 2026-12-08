---
type: Decision
title: "Flat module layout"
decision_status: implemented
---

English | [中文](2026-12-08-flat-module-layout.zh.md)

## Problem

The former Foundation directory combined shared operations, application delivery and most of the Docs and i18n implementations. Registration could be several directories away from the code, materials and tests it selects. Locating an implementation or removing one capability from a build requires tracing that split.

## Decision

Put Formats, Workspace, OKF, Writing, Adoption, Docs, Wiki, Notes and i18n under `modules/`. Common module and result types sit at its root. The CLI uses static imports to compose one package, and host `checks` selects Docs, Wiki, Notes and i18n. Each capability owns its implementation and configuration defaults. Docs owns its checks and budget command, Wiki owns its Markdownlint adapter, i18n owns bilingual maintenance, and Notes owns record checks and sealing. [Source ownership](../../../../docs/architecture.md#foundation)

Formats owns pure parsing and rendering, including pairing records. Workspace owns host reads and Git access. Docs, Notes and i18n declare the same Writing trees, and Wiki and Notes declare the same OKF reference. Adoption deduplicates shared projections by source and destination, applies capability conditions, adapts links and hashes the final delivered bytes. It maps package sample configuration links to the host configuration it generates from module defaults.

The CLI supplies Notes with an optional i18n check for new archive candidates. The check applies the host's bilingual selection to each candidate's original `implemented/` path, including links among records moved together. Pair verification and sealing use the same candidate bytes. Notes retains responsibility for record metadata, the trusted baseline and immutable seals.

This decision replaces the physical layout in the [Foundation domain decision](2026-11-11-foundation-domain-boundaries.md), [module protocol](2026-11-14-module-protocol.md) and [shared asset ownership](2026-11-12-shared-assets-ownership.md). Their rationale for direct calls, one release and host-owned copies still applies.

## Alternatives considered

**Move all Foundation content into one module.** This changes fewer paths but retains the split between capability registration and implementation.

**Load modules dynamically.** This supports third-party installation. The single package and its static registry cover the supported capability combinations without a runtime loader.

## Consequences

A capability's source, assets and tests have one owner. Installed-package and module acceptance exercise the selected capabilities and the builds that omit Docs or i18n. Notes acceptance covers the archive workflow. [Package acceptance](../../../../tests/acceptance/package.ts) · [Module acceptance](../../../../tests/acceptance/modules.mjs) · [Notes acceptance](../../../../tests/acceptance/adoption/notes-acceptance.ts)

For the same module selection, new hosts get the established resource paths and generated `AGENTS.md` block. An upgrade from an older package layout can change source links in adopted copies and invalidate an explicitly registered Git driver path. Review `resources diff` before merging updates, preserve host edits, and re-register the driver at the current package path. [i18n tools](../../../../GUIDE.md#i18n-tools)
