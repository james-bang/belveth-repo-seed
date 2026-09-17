---
description: "Find the seed migration designs, adaptations, original sources, and versioned acceptance evidence."
---

# Migration materials

English | [中文](README.zh.md)

## Summary

Find the seed migration designs, adaptations, original sources, and versioned acceptance evidence.

## Table of Contents

- [Reading path](#reading)
- [Directory map](#layout)
- [Ownership](#ownership)

<a id="reading"></a>

## Reading path

Start with the overall scope, read the batch design, then compare adaptations with actual acceptance results.

- [Overall design](designs/2026_09_11-01-belveth-repo-seed-设计与移植打磨指南.md)
- [Batch one: documentation foundation and i18n](designs/2026_09_15-01-第一批迁移内容与验收设计.md)
- [Batch two: Notes lifecycle](designs/2026_09_15-02-第二批Notes迁移内容与验收设计.md)

[Adaptation records](changes.md) explain changes; the [file ledger](files.json) links targets to originals and patches. Results belong to their recorded versions: [batch one](records/batch-one/acceptance.md), [script documentation](records/scripts-readme/scripts-readme-acceptance.md), and [Notes](records/notes/notes-acceptance.md).

[Final-batch design](designs/2026_09_15-03-最后一批迁移与首版验收设计.md), [adoption](adoption.md), [migration tools](scripts/README.md), and [release acceptance](records/first-release/final-acceptance.md) cover templates, methods and combinations.

The [module SCHEMA design](designs/2026_09_16-01-四类文档SCHEMA与方法蒸馏设计.md), [distillation record](records/schema/schema-distillation.md) and [acceptance](records/schema/schema-acceptance.md) cover module writing contracts and their evidence.

The [decoupling design](designs/2026_09_16-02-DSH业务去耦与通用方法打磨设计.md), [clause-level adaptations](records/decoupling/decoupling-distillation.md) and [acceptance](records/decoupling/decoupling-acceptance.md) cover independent methods and source-free project adoption.

<a id="layout"></a>

## Directory map

Use the [adoption checklist](adoption.md) and [module inventory](modules.json) to adopt the seed. To maintain migration evidence, follow the directory ownership below and the [placement rules](AGENTS.md).

| Location | Contents |
|---|---|
| Root | Rules, navigation, adoption guidance, module inventory, [file ledger](files.json) and [adaptation records](changes.md) |
| [designs/](designs/) | Full migration designs and acceptance requirements |
| [records/](records/) | Topic-specific adaptations, exercises, reports and raw evidence kept together |
| [scripts/](scripts/README.md) | Migration tools, isolated acceptance workflows and fixtures |
| [upstream/](upstream/) | Fixed-version source originals |
| [patches/](patches/) | Exact per-file patches associated with the current ledger |

Records are grouped under batch-one, scripts-readme, design-routing, notes, first-release, schema and decoupling. [Design routing](records/design-routing/design-routing-acceptance.md) records the design placement change; [material organization](records/material-organization/acceptance.md) records topic grouping and evidence preservation. Each report owns the results and limits of its recorded version; a new run does not refresh old evidence.

<a id="ownership"></a>

## Ownership

Read [migration rules](AGENTS.md) before creating or moving migration material. Full migration designs live in migration/designs; adopted project documentation follows the docs rules. [Scripts](../scripts/README.md) own tool usage and tests; [Agent Notes](../.agents/notes/README.md) own maintained decision rationale. Source snapshots provide evidence, not active instructions.

## Dev Note

None.
