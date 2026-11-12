---
description: "理解 Repo Seed 已实现的架构，并查找产品设计。"
---

# Repo Seed 项目文档

[English](README.md) | 中文

## 摘要

修改 Repo Seed 前先了解已实现的架构，再通过产品设计理解拟议工作及其验收边界。本目录描述 Repo Seed 自身。供其他项目采用的规则与模板在 [CLI（命令行界面）资源](../assets)维护。

## 目录

- [阅读路径](#reading)
- [文档归属](#ownership)

<a id="reading"></a>

## 阅读路径

先通过 [CLI 指南](../README.zh.md)了解安装与命令，再读[架构](architecture.zh.md)理解职责与文件归属。[MVP 设计](designs/2026_10_16-01-BelVeth-MVP知识维护设计.md)定义产品目标，其设计已验收状态不代表实施或完整 Wiki 验收已经完成。

[文档基础重构设计](designs/2026-11-11-document-foundation-refactor.zh.md)定义格式、双语、配置化检查与交付的 foundation，Wiki/Notes 归 modules，并明确宿主配置、迁移边界及实施批次；重构已实施，验证及剩余产品边界归其决定记录。

已实施的 [Foundation 领域重构](designs/2026-11-11-foundation-domain-refactor.zh.md)按六组职责组织内部实现，解释 Frontmatter Schema，并定义依赖约束、文件归属和可独立验收的批次；六组实现已通过完整验收。

已实施的[共享 i18n 材料方案](designs/2026-11-11-i18n-resource-ownership.zh.md)统一九份参考材料，让 Skills 与工具读取同一份选定宿主输入；其决定记录迁移证据、完整验收状态及验证限制。

已实施的[共享资源归属设计](designs/2026-11-12-shared-assets-ownership.zh.md)平铺包内资源，分开 Notes 规则与记录，通过两个目录别名让本仓库只维护一个实际共享源。宿主配置与冻结历史保留其归属。

已实施的[单一根包设计](designs/2026-11-12-single-root-package.zh.md)将源码、资源与测试收拢到仓库根，保留安装包路径，并分开发布内容与项目自有数据。

当前理由归入 [Agent Notes](../.agents/notes/)。[来源引入历史](records/source-import/README.zh.md)保留来源引入和分版本证据。[仓库 README](../README.zh.md)维护开发命令。

通过[工程验收记录](records/README.zh.md)查找仓库改动需要长期保留的证据及其验证边界。

<a id="ownership"></a>

## 文档归属

| 内容 | 归属 |
|---|---|
| Repo Seed 当前架构与产品设计 | 本目录 |
| 选定的工程验收记录 | [records](records/README.zh.md) |
| 安装后的 CLI 用法与公开命令 | CLI README |
| 交付给其他项目的规则与模板 | assets |
| 当前决定理由 | 根 Agent Notes |
| 来源快照与迁移证据 | [迁移 Git 留档](records/source-import/README.zh.md#archive) |

项目页面在适用处链接交付规则。编辑项目文档不会改变 init 的交付内容。

## 开发备注

无。
