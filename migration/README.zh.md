---
description: "查找已完成的来源引入、冻结原文及对应版本的迁移证据。"
---

# 迁移证据

[English](README.md) | 中文

## 摘要

本目录保留来源引入及对应版本的证据。当前开发从[仓库入口](../README.zh.md)与[项目文档](../docs/README.zh.md)开始。[收束决定](../.agents/notes/implemented/process/2026-11-09-source-import-closure.zh.md)记录 DSH 与 CLI/OpenKnowledge 追溯的截止版本。

## 目录

- [查找历史证据](#reading)
- [目录导航](#layout)
- [保留与再次引入](#ownership)

<a id="reading"></a>

## 查找历史证据

按主题查找，先读设计了解预期范围，再读实施报告判断实际结果和覆盖边界。报告描述其记录版本，不代表当前检出状态。

| 主题 | 设计与证据 |
|---|---|
| 初始文档引入 | [总体设计](designs/completed/2026_09_11-01-belveth-repo-seed-设计与移植打磨指南.md)、[公共文档与 i18n](records/batch-one/acceptance.md)、[Notes](records/notes/notes-acceptance.md)、[首版验收](records/first-release/final-acceptance.md) |
| 写作契约与独立方法 | [Schema](records/schema/schema-acceptance.md)、[去耦](records/decoupling/decoupling-acceptance.md)、[Markdown 模块](records/markdown-modules/acceptance.md) |
| 独立接入与退出 | [最小能力](records/minimal-capabilities/acceptance.md)、[推广](records/capability-rollout/semantic-review.md)、[生命周期](records/capability-lifecycle/acceptance.md)、[Notes 独立于 i18n](records/notes-i18n-decoupling/acceptance.md) |
| 包交付与宿主配置 | [Legacy 包](records/legacy-package/20260923-final-acceptance.md)、[宿主配置](records/legacy-package/20260923-host-config.md) |
| OpenKnowledge 借鉴 | [来源调研](records/open-knowledge/source-review.md)、[CLI 源码映射](records/open-knowledge/cli-source-map.md)、[测试承接](records/open-knowledge/cli-tests-20260923/acceptance.md) |
| 静态契约与 Pack 入口 | [映射](records/static-contracts/source-mapping.md)、[验收](records/static-contracts/acceptance.md)、[入口修订](records/static-contracts/entrance-snippet-20260924/acceptance.md) |
| 统一 CLI 与仓库整理 | [CLI 整合](records/legacy-cli-integration/acceptance.md)、[测试归位](records/test-layout/acceptance.md)、[项目文档](records/documentation-ownership/acceptance.md)、[来源收束](records/source-import-closure/acceptance.md) |

<a id="layout"></a>

## 目录导航

| 位置 | 历史职责 |
|---|---|
| [files.json](files.json) 与 [changes.md](changes.md) | 冻结的逐文件来源、适配理由和登记哈希 |
| [designs/](designs/) | 实施或必需验收尚未完成的来源引入设计 |
| [designs/completed/](designs/completed/) | 已完成设计，保留原文与覆盖边界 |
| [records/](records/) | 按主题相邻存放报告、演练和原始证据 |
| [upstream/](upstream/) | 固定来源原文 |
| [patches/](patches/) | 冻结的适配补丁 |

[整理决定](../.agents/notes/implemented/process/2026-09-17-migration-material-organization.zh.md)维护主题归集与历史保真。BelVeth 产品设计归[项目文档](../docs/README.zh.md)，当前决定理由归根 [Agent Notes](../.agents/notes/README.zh.md)。

<a id="ownership"></a>

## 保留与再次引入

账本的 files 与 historicalFiles 两份列表原样保留，均描述历史引入；目标路径与哈希是记录版本的观察。当前修改无需登记目标、刷新补丁或更新适配总账。固定证据不能替代来源许可与署名，后者继续随包交付。

证据编辑遵循[保留规则](AGENTS.md)。运行 `pnpm run verify-migration` 检查登记原文、补丁与参考文件；其[维护契约](../scripts/maintenance/README.zh.md#history)说明失败与审查边界。完整自检包含该检查，普通文档检查覆盖当前文档和资源。再次主动引入上游改动时，在独立主题记录该次来源、版本、许可、适配与验收，不修改冻结证据。

## 开发备注

无。
