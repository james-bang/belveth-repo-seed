---
description: "Find the seed migration designs, adaptations, original sources, and versioned acceptance evidence."
---

# Migration materials

English | [中文](README.zh.md)

## Summary

Find the seed migration designs, adaptations, original sources, and versioned acceptance evidence.

## Table of Contents

- [Reading path](#reading)
- [Ownership](#ownership)

<a id="reading"></a>

## Reading path

Start with the overall scope, read the batch design, then compare adaptations with actual acceptance results.

- [Overall design](designs/2026_09_11-01-belveth-repo-seed-设计与移植打磨指南.md)
- [Batch one: documentation foundation and i18n](designs/2026_09_15-01-第一批迁移内容与验收设计.md)
- [Batch two: Notes lifecycle](designs/2026_09_15-02-第二批Notes迁移内容与验收设计.md)

[Adaptation records](changes.md) explain changes; the [file ledger](files.json) links targets to originals and patches. Results belong to their recorded versions: [batch one](acceptance.md), [script documentation](scripts-readme-acceptance.md), and [Notes](notes-acceptance.md).

[Final-batch design](designs/2026_09_15-03-最后一批迁移与首版验收设计.md), [adoption](adoption.md), [migration tools](scripts/README.md), and [release acceptance](final-acceptance.md) cover templates, methods and combinations.

The [module SCHEMA design](designs/2026_09_16-01-四类文档SCHEMA与方法蒸馏设计.md), [distillation record](schema-distillation.md) and [acceptance](schema-acceptance.md) cover module writing contracts and their evidence.

The [decoupling design](designs/2026_09_16-02-DSH业务去耦与通用方法打磨设计.md), [clause-level adaptations](decoupling-distillation.md) and [acceptance](decoupling-acceptance.md) cover independent methods and source-free project adoption.

<a id="ownership"></a>

## Ownership

Read [migration rules](AGENTS.md) before creating or moving migration material. Full migration designs live in migration/designs; adopted project documentation follows the docs rules. [Scripts](../scripts/README.md) own tool usage and tests; [Agent Notes](../.agents/notes/README.md) own maintained decision rationale. Source snapshots provide evidence, not active instructions.

## Dev Note

None.
