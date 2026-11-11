---
description: "追踪 CLI 操作如何到达领域检查、交付资源和宿主文件。"
---

# Repo Seed 架构

[English](architecture.md) | 中文

## 摘要

Repo Seed 通过统一 CLI（命令行界面）初始化缺失的知识资源，检查项目文档、Notes 和双语配对。每项操作接收明确的宿主目录。宿主拥有正文、配置和 Git 历史。

## 目录

- [职责](#responsibilities)
- [操作流程](#flow)
- [本仓库文档](#repository)

<a id="responsibilities"></a>

## 职责

| 组件 | 职责 |
|---|---|
| [CLI](../packages/repo-seed/src/cli.ts) | 解析参数和项目根目录，呈现结果与退出码 |
| [初始化](../packages/repo-seed/src/seed.ts) | 规划资源并创建宿主缺失文件，保留已有文件 |
| [Lint](../packages/repo-seed/src/lint.ts) | 执行宿主选定领域，保留诊断和独立执行失败 |
| [领域模块](../packages/repo-seed/src/README.zh.md) | 维护 Markdown、Wiki、Notes 和 i18n 语义及各自文件范围 |
| [资源](../packages/repo-seed/src/resources.ts) | 读取包内规则，并为安装后的宿主适配源码链接 |
| 宿主文件与 Git | 保留已编写正文、已审查的配对快照及受保护的 Notes 历史 |

[资源树](../packages/repo-seed/assets)是交付规则与模板的可编辑源，不包含任何宿主已经完成的知识正文。安装和普通检查不注册 Git driver，注册遵循其显式流程。

<a id="flow"></a>

## 操作流程

CLI 解析选定宿主并调用请求的操作。初始化读取宿主配置，组合选定资源，校验计划目标并创建缺失文件。Lint 读取声明的检查和各领域范围，聚合诊断与实际执行覆盖，不修改宿主正文。

i18n 确认写入配对 sidecar，并把已审查正文存入宿主 Git 对象及快照 refs。简报读取最后确认版本与当前正文，其显式 apply 模式可以更新符合条件的代码围栏变化，确认仍是独立操作。Notes 封存按可信变更前提交登记归档哈希。机械检查通过不代表翻译忠实或 Wiki 内容有用。

<a id="repository"></a>

## 本仓库文档

根 docs 描述本项目，包内 assets 定义其他项目可以采用的内容。仓库配对清单显式选择[包内术语](../packages/repo-seed/assets/docs/i18n/terminology.md)，提示词检查以 assets 目录作为项目输入。这些绑定使本仓库可以维护自身文档，无须建立指向交付规则的目录别名。

[统一 CLI 决定](../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.zh.md)维护实现边界。[MVP 提案](../.agents/notes/proposed/architecture/2026-10-16-belveth-mvp-integration.zh.md)继续将实质 Wiki 正文与维护索引作为独立验收工作。

[根 AGENTS.md](../AGENTS.md) 统一维护全局指令、任务方法与检查要求；.agents/repo-seed-config.yml 选择检查，同一文件的 docs/i18n 分区分别维护文档与双语范围并独立校验。CLI 读取这些项目相对设置。Wiki 内部契约跟随内容，项目说明与工程证据继续归 docs。

## 开发备注

无。
