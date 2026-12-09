---
description: "理解 Repo Seed 当前架构，查找命令、决定与工程证据。"
---

# Repo Seed 项目文档

[English](README.md) | 中文

## 摘要

修改 Repo Seed 前先读当前架构；命令、决定理由与工程证据分别维护。本目录描述 Repo Seed 自身。供其他项目采用的规则与模板在 [CLI（命令行界面）资源](../modules/adoption/assets/README.zh.md)维护。

## 目录

- [阅读路径](#reading)
- [文档归属](#ownership)

<a id="reading"></a>

## 阅读路径

从 [CLI README](../README.zh.md)查看安装方法，从[手册](guide.zh.md)查命令。[架构](architecture.zh.md)说明职责、foundation 领域及资源归属。已完成的计划文档通过 Git 历史读取。

模块维护者从[模块接入协议](architecture.zh.md#module-protocol)查阅注册、交付与跨能力命令的归属。[实施验收](records/module-protocol/acceptance.zh.md)记录实际安装宿主和裁剪发行版的结果。

当前理由归入 [Agent Notes](../.agents/notes/)。[来源引入历史](records/source-import/README.zh.md)保留来源引入和分版本证据。[贡献指南](../CONTRIBUTING.zh.md#start)维护开发命令。

[可移植接入决定](../.agents/notes/implemented/architecture/2026-12-09-portable-adoption.zh.md)说明为什么新克隆中的接入指引不依赖工具的安装位置。

通过[工程验收记录](records/README.zh.md)查找仓库改动需要长期保留的证据及其验证边界。

[接入决定](../.agents/notes/implemented/architecture/2026-11-13-user-journey.zh.md)解释首次默认值、交接及副本审阅升级；[验收记录](records/user-journey/acceptance.zh.md)保留安装宿主证据及其边界。

[根指令合入决定](../.agents/notes/implemented/architecture/2026-11-13-root-agent-entry.zh.md)解释首次自动合入、内容保留、重复执行及失败恢复；[验收记录](records/root-agent-entry/acceptance.zh.md)保留真实安装、中断及 Agent 阅读证据。

<a id="ownership"></a>

## 文档归属

| 内容 | 归属 |
|---|---|
| Repo Seed 当前架构 | 本目录 |
| 选定的工程验收记录 | [records](records/README.zh.md) |
| 安装后的 CLI 用法与公开命令 | [手册](guide.zh.md) |
| 交付给其他项目的规则与模板 | assets |
| 当前决定理由 | 根 Agent Notes |
| 来源快照与迁移证据 | [迁移 Git 留档](records/source-import/README.zh.md#archive) |

项目页面在适用处链接交付规则。编辑项目文档不会改变 init 的交付内容。

## 开发备注

无。
