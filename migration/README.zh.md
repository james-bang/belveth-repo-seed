---
description: "查找 seed 自身的迁移设计、适配记录、原始来源和对应版本的验收证据。"
---

# 迁移材料

[English](README.md) | 中文

## 摘要

查找 seed 自身的迁移设计、适配记录、原始来源和对应版本的验收证据。

DSH/legacy 来源引入已完成。[清单](files.json)以 `historicalFiles` 保留结束时条目，目标哈希描述历史引入，不再约束当前代码。快照、补丁及已登记证据保持原样；legacy 日常开发由 Git 历史、决定记录和测试维护。当前 CLI/OpenKnowledge 源文件条目仍在 `files` 中持续追溯；退出交付的 Skill 文件保留历史追溯。见[收束记录](records/legacy-package/20260923-dsh-provenance-closure.md)。

## 目录

- [阅读路径](#reading)
- [目录导航](#layout)
- [材料归属](#ownership)

<a id="reading"></a>

## 阅读路径

先了解总体范围，再读批次设计，最后对照适配与实际验收结果。

- [总体设计](designs/completed/2026_09_11-01-belveth-repo-seed-设计与移植打磨指南.md)
- [第一批：公共基础与 i18n](designs/completed/2026_09_15-01-第一批迁移内容与验收设计.md)
- [第二批：Notes 生命周期](designs/completed/2026_09_15-02-第二批Notes迁移内容与验收设计.md)

[适配记录](changes.md)解释变化，[逐文件清单](files.json)关联目标、原文与补丁。结果属于其记录版本：[第一批](records/batch-one/acceptance.md)、[脚本文档](records/scripts-readme/scripts-readme-acceptance.md)和 [Notes](records/notes/notes-acceptance.md)。

[最后一批设计](designs/completed/2026_09_15-03-最后一批迁移与首版验收设计.md)、[接入清单](../README.zh.md#adopt-modules)、[迁移工具](scripts/README.zh.md)和[首版验收](records/first-release/final-acceptance.md)承接模板、方法与组合验证。

[模块 SCHEMA 设计](designs/completed/2026_09_16-01-四类文档SCHEMA与方法蒸馏设计.md)、[蒸馏记录](records/schema/schema-distillation.md)及[验收](records/schema/schema-acceptance.md)维护模块写作约定及其证据。

[去耦设计](designs/completed/2026_09_16-02-DSH业务去耦与通用方法打磨设计.md)、[逐项蒸馏](records/decoupling/decoupling-distillation.md)及[验收](records/decoupling/decoupling-acceptance.md)维护独立方法与不携带来源快照的项目接入。

[最小能力设计](designs/completed/2026_09_18-01-最小能力组合接入与验收设计.md)及[实施验收](records/minimal-capabilities/acceptance.md)覆盖独立宿主中无需改写正文的公共文档、单语 Guide 与 Guide 加 i18n。[第二批计划](designs/completed/2026_09_18-03-第二批能力推广实施计划.md)扩展其余模块的接入；[要求审查](records/capability-rollout/semantic-review.md)区分语义判断与可执行检查。[第三批设计](designs/completed/2026_09_20-01-第三批能力退出替换与整体验收设计.md)、[生命周期验收](records/capability-lifecycle/acceptance.md)及[语义审查](records/capability-lifecycle/semantic-review.md)维护退出预检、保留义务、具体替换与剩余架构检查。

[Markdown 组合设计](designs/2026_09_22-01-Markdown模块引入与渐进式披露设计.md)定义公共基础与六个可选模块，其[实施记录](records/markdown-modules/acceptance.md)维护内容归属、当前验证与尚未验证的 Agent 行为边界。

[Notes 与 i18n 解耦设计](designs/completed/2026_09_22-02-Notes与i18n解耦设计.md)定义英文 Notes 独立采用、双语退出与重新采用、冻结历史的持续保护及验收要求，其[实施记录](records/notes-i18n-decoupling/acceptance.md)维护实际结果和覆盖边界。

[OpenKnowledge 借鉴设计](designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md)定义使用文件、Git、seed 和 lint 的无项目服务工作流，采用 OKF 约定并按需增加领域 Schema。其[来源调研](records/open-knowledge/source-review.md)保留上游 CLI 观察，并将其与目标实施验收分开。

[脚本职责归位设计](designs/completed/2026_09_22-04-脚本职责归位设计.md)定义模块检查、独立接入验收及辅助代码的领域归属，明确交付边界与必需验收。

其[实施验收](records/script-layout/acceptance.md)记录实际检查及并行工作的验证边界。

[Legacy 独立包设计](designs/completed/2026_09_23-03-Legacy独立包与手动接入设计.md)提出可独立安装的工具包，由接入者手动采用选定材料。设计定义包与仓库归属、宿主路径及必需验收；已完成实施。

[Legacy 最终整合记录](records/legacy-package/20260923-final-acceptance.md)记录包验证、源文件双语历史及真实 clone 恢复。

[宿主配置设计](designs/completed/2026_09_23-06-Legacy宿主配置与根scripts移除设计.md)及[验收](records/legacy-package/20260923-host-config.md)将宿主清单归入 `.belveth/legacy/`，工具说明保留在安装包，移除宿主脚本目录。

[CLI 测试修订](designs/completed/2026_09_23-04-CLI测试承接与独立安装验收修订设计.md)的[案例表](records/open-knowledge/cli-tests-20260923/upstream-cases.md)与[执行证据](records/open-knowledge/cli-tests-20260923/acceptance.md)记录上游行为承接、CLI 失败及独立安装验证。

[静态契约设计](designs/completed/2026_09_23-05-公共契约与Pack静态规则规范设计.md)、[来源映射](records/static-contracts/source-mapping.md)与[实施证据](records/static-contracts/acceptance.md)记录公共 OKF 规则、Pack 契约和任务路由、独立静态交付及实际 Agent 阅读与维护。

[Pack 入口修订](records/static-contracts/entrance-snippet-20260924/acceptance.md)将根 AGENTS.md 入口文字归入各 Pack 的 `entrance-snippet.md`，并验证手动路径调整与安装交付。

[Legacy 向 CLI 整合设计](designs/completed/2026_11_09-01-Legacy向CLI整合与退役方案.md)已实施并通过本地验收。[PDCA 实施记录](records/legacy-cli-integration/acceptance.md)记录统一 CLI、当前分支删旧、历史保护和旧版支持边界。完整 Wiki 正文与维护索引继续由[固定 MVP 设计](../docs/designs/2026_10_16-01-BelVeth-MVP知识维护设计.md)单独验收。

<a id="layout"></a>

## 目录导航

接入时使用 [CLI 说明](../packages/cli/README.zh.md#adopt-modules)，资源树维护实际交付。维护迁移证据时按下表确定归属，并遵循[放置规则](AGENTS.md)。

| 位置 | 内容 |
|---|---|
| 根目录 | 迁移规则、导航、[逐文件总账](files.json)与[适配记录](changes.md) |
| [designs/](designs/) | 实施或必需验收尚未完成的设计 |
| [designs/completed/](designs/completed/) | 已完成设计，保留历史表述与覆盖边界 |
| [records/](records/) | 按主题相邻存放适配、演练、报告与原始证据 |
| [scripts/](scripts/README.zh.md) | 来源验证与迁移维护验收 |
| [upstream/](upstream/) | 固定版本的来源原文 |
| [patches/](patches/) | 活动 CLI 补丁与冻结的 DSH/legacy 补丁 |

记录按 batch-one、scripts-readme、design-routing、notes、first-release、schema 和 decoupling 分组。[设计路由](records/design-routing/design-routing-acceptance.md)记录设计归属调整；[材料整理](records/material-organization/acceptance.md)记录主题分组与证据保真。各报告维护其记录版本的结果与边界，新运行不会刷新旧证据。

<a id="ownership"></a>

## 材料归属

创建或移动迁移材料前阅读[迁移规则](AGENTS.md)。来源引入和迁移实施设计位于 migration/designs；BelVeth 产品设计归[项目文档](../docs/README.zh.md)；目标项目采用的文档遵循 docs 规则。[Scripts](../packages/cli/src/README.zh.md)维护工具使用与测试说明，[Agent Notes](../packages/cli/assets/.agents/notes/README.zh.md)维护当前决定理由。来源快照提供证据，不是活动指令。

## 开发备注

无。
