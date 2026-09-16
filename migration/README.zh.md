---
description: "查找 seed 自身的迁移设计、适配记录、原始来源和对应版本的验收证据。"
---

# 迁移材料

[English](README.md) | 中文

## 摘要

查找 seed 自身的迁移设计、适配记录、原始来源和对应版本的验收证据。

## 目录

- [阅读路径](#reading)
- [材料归属](#ownership)

<a id="reading"></a>

## 阅读路径

先了解总体范围，再读批次设计，最后对照适配与实际验收结果。

- [总体设计](designs/2026_09_11-01-belveth-repo-seed-设计与移植打磨指南.md)
- [第一批：公共基础与 i18n](designs/2026_09_15-01-第一批迁移内容与验收设计.md)
- [第二批：Notes 生命周期](designs/2026_09_15-02-第二批Notes迁移内容与验收设计.md)

[适配记录](changes.md)解释变化，[逐文件清单](files.json)关联目标、原文与补丁。结果属于其记录版本：[第一批](acceptance.md)、[脚本文档](scripts-readme-acceptance.md)和 [Notes](notes-acceptance.md)。

[最后一批设计](designs/2026_09_15-03-最后一批迁移与首版验收设计.md)、[接入清单](adoption.zh.md)、[迁移工具](scripts/README.zh.md)和[首版验收](final-acceptance.md)承接模板、方法与组合验证。

[模块 SCHEMA 设计](designs/2026_09_16-01-四类文档SCHEMA与方法蒸馏设计.md)、[蒸馏记录](schema-distillation.md)及[验收](schema-acceptance.md)维护模块写作约定及其证据。

[去耦设计](designs/2026_09_16-02-DSH业务去耦与通用方法打磨设计.md)、[逐项蒸馏](decoupling-distillation.md)及[验收](decoupling-acceptance.md)维护独立方法与不携带来源快照的项目接入。

<a id="ownership"></a>

## 材料归属

创建或移动迁移材料前阅读[迁移规则](AGENTS.md)。完整迁移设计位于 migration/designs；目标项目采用的文档遵循 docs 规则。[Scripts](../scripts/README.zh.md)维护工具使用与测试说明，[Agent Notes](../.agents/notes/README.zh.md)维护当前决定理由。来源快照提供证据，不是活动指令。

## 开发备注

无。
