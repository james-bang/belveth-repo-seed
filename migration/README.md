---
description: "Find the seed migration designs, adaptations, original sources, and versioned acceptance evidence."
---

# Migration materials

English | [中文](README.zh.md)

## Summary

Find the seed migration designs, adaptations, original sources, and versioned acceptance evidence.

DSH/legacy source import is complete. The [ledger](files.json) retains its entries under `historicalFiles`; those target hashes describe the historical import and do not constrain current code. Snapshots, patches and recorded evidence stay unchanged. Ordinary legacy development uses Git history, decisions and tests. Current CLI/OpenKnowledge source entries remain active under `files`; retired Skill files retain their historical provenance. See the [closure record](records/legacy-package/20260923-dsh-provenance-closure.md).

## Table of Contents

- [Reading path](#reading)
- [Directory map](#layout)
- [Ownership](#ownership)

<a id="reading"></a>

## Reading path

Start with the overall scope, read the batch design, then compare adaptations with actual acceptance results.

- [Overall design](designs/completed/2026_09_11-01-belveth-repo-seed-设计与移植打磨指南.md)
- [Batch one: documentation foundation and i18n](designs/completed/2026_09_15-01-第一批迁移内容与验收设计.md)
- [Batch two: Notes lifecycle](designs/completed/2026_09_15-02-第二批Notes迁移内容与验收设计.md)

[Adaptation records](changes.md) explain changes; the [file ledger](files.json) links targets to originals and patches. Results belong to their recorded versions: [batch one](records/batch-one/acceptance.md), [script documentation](records/scripts-readme/scripts-readme-acceptance.md), and [Notes](records/notes/notes-acceptance.md).

[Final-batch design](designs/completed/2026_09_15-03-最后一批迁移与首版验收设计.md), [adoption](../README.md#adopt-modules), [migration tools](scripts/README.md), and [release acceptance](records/first-release/final-acceptance.md) cover templates, methods and combinations.

The [module SCHEMA design](designs/completed/2026_09_16-01-四类文档SCHEMA与方法蒸馏设计.md), [distillation record](records/schema/schema-distillation.md) and [acceptance](records/schema/schema-acceptance.md) cover module writing contracts and their evidence.

The [decoupling design](designs/completed/2026_09_16-02-DSH业务去耦与通用方法打磨设计.md), [clause-level adaptations](records/decoupling/decoupling-distillation.md) and [acceptance](records/decoupling/decoupling-acceptance.md) cover independent methods and source-free project adoption.

[Minimal-capability design](designs/completed/2026_09_18-01-最小能力组合接入与验收设计.md) and [implementation acceptance](records/minimal-capabilities/acceptance.md) cover unchanged public documentation, single-language Guide and Guide with i18n in independent hosts. The [second-batch plan](designs/completed/2026_09_18-03-第二批能力推广实施计划.md) extends adoption to the remaining modules; its [requirement review](records/capability-rollout/semantic-review.md) separates semantic judgments from executable checks. The [third-batch design](designs/completed/2026_09_20-01-第三批能力退出替换与整体验收设计.md), [lifecycle acceptance](records/capability-lifecycle/acceptance.md) and [semantic review](records/capability-lifecycle/semantic-review.md) cover exit preflight, retained obligations, concrete replacement and the remaining architecture checks.

The [Markdown composition design](designs/2026_09_22-01-Markdown模块引入与渐进式披露设计.md) defines foundation and six optional modules. Its [implementation record](records/markdown-modules/acceptance.md) tracks content ownership, current validation and the unverified agent-behavior boundary.

The [Notes and i18n decoupling design](designs/completed/2026_09_22-02-Notes与i18n解耦设计.md) defines independent English Notes, bilingual exit and readoption, continued frozen-history protection and acceptance requirements. Its [implementation record](records/notes-i18n-decoupling/acceptance.md) owns actual results and coverage limits.

The [OpenKnowledge reuse design](designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md) defines a workflow using files, Git, seed and lint without a project service, with OKF conventions and optional domain schemas. Its [source review](records/open-knowledge/source-review.md) preserves upstream CLI observations and separates them from target implementation acceptance.

The [script responsibility design](designs/completed/2026_09_22-04-脚本职责归位设计.md) defines module checks, independent adoption acceptance and domain-owned helpers, including delivery boundaries and required verification.

Its [implementation acceptance](records/script-layout/acceptance.md) records the executed checks and concurrent-work boundaries.

The [legacy package design](designs/completed/2026_09_23-03-Legacy独立包与手动接入设计.md) proposes an independently installable tool package with manual adoption of selected materials. It defines package and repository ownership, host paths and required acceptance; implementation is complete.

The [final legacy integration record](records/legacy-package/20260923-final-acceptance.md) records package validation, source-owned bilingual history and recovery in a real clone.

The [host configuration design](designs/completed/2026_09_23-06-Legacy宿主配置与根scripts移除设计.md) and [acceptance](records/legacy-package/20260923-host-config.md) place host manifests in `.belveth/legacy/` and keep tool guides in the installed package, removing the host scripts directory.

The [CLI test revision](designs/completed/2026_09_23-04-CLI测试承接与独立安装验收修订设计.md) has a [case map](records/open-knowledge/cli-tests-20260923/upstream-cases.md) and [execution evidence](records/open-knowledge/cli-tests-20260923/acceptance.md) for upstream behavior adoption, CLI failures and independent installation.

The [static contract design](designs/completed/2026_09_23-05-公共契约与Pack静态规则规范设计.md), [source mapping](records/static-contracts/source-mapping.md) and [implementation evidence](records/static-contracts/acceptance.md) cover shared OKF rules, Pack contracts and task routes, independent static delivery and observed Agent reading and maintenance.

The [Pack entrance revision](records/static-contracts/entrance-snippet-20260924/acceptance.md) places root AGENTS.md entry text in each Pack’s `entrance-snippet.md`, with manual path adjustment and installation checks.

The [Legacy-to-CLI integration design](designs/completed/2026_11_09-01-Legacy向CLI整合与退役方案.md) is implemented and locally accepted. The [PDCA execution record](records/legacy-cli-integration/acceptance.md) records the unified CLI, current-branch package removal, preserved history and old-version support boundaries. Complete Wiki content and the maintenance index remain separate work under the [fixed MVP design](../docs/designs/2026_10_16-01-BelVeth-MVP知识维护设计.md).

<a id="layout"></a>

## Directory map

For adoption, use the [CLI instructions](../packages/cli/README.md#adopt-modules); the resource tree owns actual delivery. To maintain migration evidence, follow the directory ownership below and the [placement rules](AGENTS.md).

| Location | Contents |
|---|---|
| Root | Migration rules, navigation, [file ledger](files.json) and [adaptation records](changes.md) |
| [designs/](designs/) | Designs with implementation or required acceptance still pending |
| [designs/completed/](designs/completed/) | Completed designs, with historical wording and coverage limits preserved |
| [records/](records/) | Topic-specific adaptations, exercises, reports and raw evidence kept together |
| [scripts/](scripts/README.md) | Provenance verification and migration maintenance acceptance |
| [upstream/](upstream/) | Fixed-version source originals |
| [patches/](patches/) | Active CLI patches and frozen DSH/legacy patches |

Records are grouped under batch-one, scripts-readme, design-routing, notes, first-release, schema and decoupling. [Design routing](records/design-routing/design-routing-acceptance.md) records the design placement change; [material organization](records/material-organization/acceptance.md) records topic grouping and evidence preservation. Each report owns the results and limits of its recorded version; a new run does not refresh old evidence.

<a id="ownership"></a>

## Ownership

Read [migration rules](AGENTS.md) before creating or moving migration material. Source-import and migration designs live in migration/designs; BelVeth product designs live in [project documentation](../docs/README.md); adopted project documentation follows the docs rules. [Scripts](../packages/cli/src/README.md) own tool usage and tests; [Agent Notes](../packages/cli/assets/.agents/notes/README.md) own maintained decision rationale. Source snapshots provide evidence, not active instructions.

## Dev Note

None.
