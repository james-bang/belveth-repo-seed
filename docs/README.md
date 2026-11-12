---
description: "Understand Repo Seed's implemented architecture and find its product designs."
---

# Repo Seed project documentation

English | [中文](README.zh.md)

## Summary

Read the implemented architecture before changing Repo Seed, and use product designs to understand proposed work and its acceptance boundaries. This directory describes Repo Seed itself. Rules and templates for other projects are maintained in [CLI assets](../assets).

## Table of Contents

- [Reading path](#reading)
- [Document ownership](#ownership)

<a id="reading"></a>

## Reading path

Start with the [CLI guide](../README.md) for installation and commands, then read [architecture](architecture.md) for responsibilities and file ownership. The [MVP design](designs/2026_10_16-01-BelVeth-MVP知识维护设计.md) defines a product target; its accepted design status does not establish implementation or complete Wiki acceptance.

The [document-foundation refactor design](designs/2026-11-11-document-foundation-refactor.md) defines foundation for formats, bilingual maintenance, configured checks and delivery, with Wiki/Notes under modules, explicit host configuration, migration boundaries and implementation batches; the refactor is implemented, with verification and remaining product boundaries recorded in its decision.

The implemented [foundation domain refactor](designs/2026-11-11-foundation-domain-refactor.md) groups the internals by six responsibilities, explains Frontmatter Schema, and defines dependency constraints, file ownership and independently verifiable batches. Its six-group implementation has passed complete acceptance.

The implemented [shared i18n material design](designs/2026-11-11-i18n-resource-ownership.md) places nine references together and binds Skills and tools to the same selected host inputs. Its decision records migration evidence, complete-acceptance status and verification limits.

The implemented [shared-asset ownership design](designs/2026-11-12-shared-assets-ownership.md) flattens packaged resources, separates Notes guidance from records and gives this repository one physical shared source through two directory aliases. Host configuration and frozen history retain their ownership.

The implemented [single-root package design](designs/2026-11-12-single-root-package.md) consolidates source, assets and tests at the repository root, preserves installed package paths and separates publication from project-only data.

Current rationale lives in [Agent Notes](../.agents/notes/). [Source-import history](records/source-import/README.md) preserves source imports and version-specific evidence. The [repository README](../README.md) owns development commands.

Use [engineering acceptance records](records/README.md) for retained evidence about repository changes and their verification limits.

<a id="ownership"></a>

## Document ownership

| Content | Owner |
|---|---|
| Repo Seed's current architecture and product designs | This directory |
| Selected engineering acceptance records | [records](records/README.md) |
| Installed CLI usage and public commands | The CLI README |
| Rules and templates delivered to other projects | assets |
| Current decision rationale | Root Agent Notes |
| Source snapshots and migration evidence | [Migration Git archive](records/source-import/README.md#archive) |

Project pages link to delivered rules when they apply. Editing project documentation does not change what init delivers.

## Dev Note

None.
