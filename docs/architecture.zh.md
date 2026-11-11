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
| [CLI](../packages/repo-seed/src/cli.ts) | 确定宿主与包路径，固定组合调用和资源计划，呈现结果与退出码 |
| [Foundation](../packages/repo-seed/src/README.zh.md) | 六组共享文档表达、宿主访问、OKF、i18n、配置化检查与接入交付，公共结果连接操作 |
| [Wiki](../packages/repo-seed/src/modules/wiki/README.zh.md) 与 [Notes](../packages/repo-seed/src/modules/notes/README.zh.md) | 维护模块政策、文件范围和专属资源，调用 foundation |
| [检查执行器](../packages/repo-seed/src/foundation/checks/run.ts) | 独立执行传入函数，保留问题诊断与实际覆盖 |
| [接入交付](../packages/repo-seed/src/foundation/adoption/materials.ts)与[初始化](../packages/repo-seed/src/foundation/adoption/write.ts) | 适配安装后的链接，应用选定计划并保留宿主已有文件 |
| 宿主文件与 Git | 保留编写内容、已审配对快照和受保护 Notes 历史 |

[资源树](../packages/repo-seed/assets)是交付规则与模板的可编辑源，不包含任何宿主已经完成的知识正文。安装和普通检查不注册 Git driver，注册遵循其显式流程。

<a id="flow"></a>

## 操作流程

CLI 只解析一次标志并选择明确请求。`--` 后的字面参数保持为路径，只读操作不能因再次解释标志而变成确认或 apply。Foundation 各组通过普通导入调用，完整依赖规则归领域决定。

CLI 解析选定宿主并调用请求的操作。初始化读取宿主配置，组合选定资源，校验计划目标并创建缺失文件。Lint 读取声明的检查和各领域范围，聚合诊断与实际执行覆盖，不修改宿主正文。

i18n 确认写入配对 sidecar，并把已审查正文存入宿主 Git 对象及快照 refs。简报读取最后确认版本与当前正文，其显式 apply 模式可以更新符合条件的代码围栏变化，确认仍是独立操作。Notes 封存按可信变更前提交登记归档哈希。机械检查通过不代表翻译忠实或 Wiki 内容有用。

<a id="repository"></a>

## 本仓库文档

根 docs 描述本项目，包内 assets 定义其他项目可以采用的内容。统一配置为 Agent 与工具显式选择采用副本的[术语](../.agents/references/i18n/terminology.md)及[模板](../.agents/references/i18n/translation-prompt.md)；独立的交付资源提示词检查以 assets 目录作为项目输入。这些绑定使本仓库可以维护自身文档，无须建立指向交付规则的目录别名。

[Foundation 领域决定](../.agents/notes/implemented/architecture/2026-11-11-foundation-domain-boundaries.zh.md)定义六组归属与依赖方向。[统一 CLI 决定](../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.zh.md)拥有命令组合。[MVP 提案](../.agents/notes/proposed/architecture/2026-10-16-belveth-mvp-integration.zh.md)继续将实质 Wiki 正文与维护索引作为独立验收工作。

[根 AGENTS.md](../AGENTS.md) 统一维护全局指令、任务方法与检查要求；.agents/repo-seed-config.yml 选择检查，同一文件的 docs/i18n 分区分别维护文档与双语范围并独立校验。CLI 读取这些项目相对设置。Wiki 内部契约跟随内容，项目说明与工程证据继续归 docs。

## 开发备注

无。
