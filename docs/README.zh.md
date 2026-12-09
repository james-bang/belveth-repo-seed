---
description: "查找 Repo Seed 的用户任务、架构、子系统参考和决定。"
---

# Repo Seed 项目文档

[English](README.md) | 中文

## 摘要

修改 Repo Seed 前，先找到对应的用户任务、架构、接口参考和决定。本目录描述 Repo Seed 自身。供其他项目采用的规则与模板在 [CLI（命令行界面）资源](../modules/adoption/assets/README.zh.md)维护。

## 目录

- [阅读路径](#reading)
- [文档归属](#ownership)

<a id="reading"></a>

## 阅读路径

从 [CLI README](../README.zh.md)查看安装方法，从[用户手册](user/README.zh.md)查命令，或通过[操作指南](cookbook/README.zh.md)完成有明确结果的任务。

[架构](architecture.zh.md)说明组成与操作流程。模块维护者通过[接入协议](subsystems/module-protocol.zh.md)查阅注册、资源及跨模块命令。

当前理由归入 [Agent Notes](../.agents/notes/)。[来源引入收束决定](../.agents/notes/implemented/process/2026-11-09-source-import-closure.zh.md)保留历史提交与原始路径。[贡献指南](../CONTRIBUTING.zh.md#start)维护开发与验证命令。

<a id="ownership"></a>

## 文档归属

| 内容 | 归属 |
|---|---|
| 安装、配置与命令约定 | [user](user/README.zh.md) |
| 可验证结果的操作步骤 | [cookbook](cookbook/README.zh.md) |
| 设计规范 | [core-guidelines](core-guidelines/README.zh.md) |
| 代码审查中的缺陷检查 | [defensive-patterns](defensive-patterns/README.zh.md) |
| 模块接口与当前持久化状态 | [subsystems](subsystems/README.zh.md) |
| 格式变化与兼容证据 | [persistence-changes](persistence-changes/README.zh.md) |
| 升级时用户必须执行的操作 | [upgrade-guide](upgrade-guide/README.zh.md) |
| 问题、原因与预防措施 | [postmortem](postmortem/README.zh.md) |
| Repo Seed 当前组成与操作流程 | [architecture](architecture.zh.md) |
| 交付给其他项目的规则与模板 | assets |
| 当前决定理由 | 根 Agent Notes |

项目页面在适用处链接交付规则。编辑项目文档不会改变 init 的交付内容。

## 开发备注

无。
