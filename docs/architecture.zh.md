---
description: "追踪 CLI 操作如何到达模块检查、交付资源和宿主文件。"
---

# Repo Seed 架构

[English](architecture.md) | 中文

## 摘要

Repo Seed 通过统一 CLI（命令行界面）初始化缺失的知识资源，检查项目文档、Notes 和双语配对。每项操作针对选定的宿主目录。宿主拥有正文、配置和 Git 历史。

## 目录

- [职责](#responsibilities)
- [模块接入协议](#module-protocol)
- [共享模块](#foundation)
- [操作流程](#flow)
- [本仓库文档](#repository)

<a id="responsibilities"></a>

## 职责

| 组件 | 职责 |
|---|---|
| [CLI](../cli/main.ts) | 确定宿主与发行包根目录，组装内置模块，呈现结果与退出码 |
| [Docs](../modules/docs/) | 维护[文档检查](../modules/docs/src/checks/)、Skill 元数据检查和预算命令 |
| [Wiki](../modules/wiki/) | 维护知识起始页、编写参考和检查，包括自己的 [Markdownlint 适配器](../modules/wiki/src/markdownlint/) |
| [Notes](../modules/notes/) | 维护决定记录、附件、生命周期检查和归档封存 |
| [i18n](../modules/i18n/) | 维护双语范围、确认、快照、翻译提示词和合并 |
| [检查执行器](../cli/checks.ts) | 独立运行传入的检查，报告诊断和实际覆盖范围 |
| 宿主文件与 Git | 保留编写内容、已审查的配对快照和受保护的 Notes 历史 |

宿主配置的 `checks` 字段选择 Docs、Wiki、Notes 和 i18n。CLI 通过普通静态导入组装可用的模块定义。

<a id="module-protocol"></a>

## 接入一个内置模块

内置模块在 `modules/<id>/module.ts` 维护定义，代码、资源与测试也归该模块。只有 `id` 必填。将定义导入并加入发行清单即可接入。只提供共享函数或材料的模块可以直接导出这些内容。[模块接口](../modules/module.ts) · [发行清单](../cli/builtins.ts) · [Wiki 示例](../modules/wiki/module.ts) · [Notes 示例](../modules/notes/module.ts)

```mermaid
flowchart LR
    Host["Host checks configuration"] --> CLI["CLI selects registered modules"]
    Module["Module definitions"] --> CLI
    CLI --> Init["init delivers resources and guidance"]
    CLI --> Diff["resources diff compares static copies"]
    CLI --> Lint["lint runs applicable checks"]
```

| 贡献 | 消费方与边界 |
|---|---|
| `id`、`config` | 提供选择名、配置字段、默认值和宿主路径校验 |
| `assets`、`materials` | 投影宿主文件，或将包内规则树映射到宿主路径。Wiki 的配置路径可以扩充初次接入的 Docs 范围 |
| `bootstrap`、`entry` | 接入时准备宿主状态，并提供根指令或下一项任务。没有入口时，init 保留根文件状态 |
| `checks`、`commands` | 提供按范围执行的检查和专用 CLI 操作。CLI 绑定模块间的可选调用 |

贡献 `entry` 的模块在 `modules/<id>/assets/init.md` 维护根指令和初始化任务。顶层 `markdown` 围栏提供指令，顶层 `text` 围栏提供任务。模块为 `{{name}}` 占位符提供值。模板提供回退值时，使用 `{{name|default}}`。Init 渲染通用模板，按注册顺序在 Enabled modules 下列出已选模块，并用模块 ID 标记各节。Init 在规划合入时比较完整的生成入口。[通用初始化模板](../modules/adoption/assets/init/common.md) · [模板归属决定](../.agents/notes/implemented/architecture/2026-12-08-init-guidance-templates.zh.md)

运行代码与资源随同一个包交付。宿主维护采用的副本。Wiki 编写参考交付到 `.agents/references/wiki/`。配置的 `content.dir` 保存概览、日志和知识正文。[宿主接入](../README.zh.md) · [模块验收记录](records/module-protocol/acceptance.zh.md)

<a id="foundation"></a>

## 共享模块

| 模块 | 职责 |
|---|---|
| [Formats](../modules/formats/src/) | 解析和渲染传入的文本，包括 Markdown、YAML 和配对记录 |
| [Workspace](../modules/workspace/src/) | 读取宿主路径、文件、配置和 Git 对象 |
| [OKF](../modules/okf/) | 定义并校验共享知识格式，为 Wiki 和 Notes 提供参考 |
| [Writing](../modules/writing/assets/) | 为 Docs、Notes 和 i18n 提供公共文档规则和 Skills |
| [Adoption](../modules/adoption/) | 投影选定资源，适配链接与配对记录，规划并执行宿主写入 |

Formats 处理传入的文本。Workspace 读取宿主。Adoption 使用两者，并在适配交付文本后计算配对哈希。依赖检查要求导入无环，并将宿主访问和产品策略留在共享格式代码之外。[公共结果](../modules/result.ts) · [模块布局决定](../.agents/notes/implemented/architecture/2026-12-08-flat-module-layout.zh.md)

`.agents/repo-seed-config.yml` 归宿主。Workspace 读取文件，各模块负责校验字段并提供默认值。即使未选择 Wiki，显式传入的 Wiki 字段也由 Wiki 校验。接入示例按已选模块的默认值核对。[配置读取](../modules/workspace/src/config.ts) · [示例配置](../modules/adoption/assets/repo-seed-config.yml)

<a id="flow"></a>

## 操作流程

CLI 只解析一次标志，再对选定宿主调用请求的操作。`--` 后的字面参数保持为路径。Lint 执行适用的检查，报告诊断和实际覆盖范围，保留宿主正文。

Init 和 `resources diff` 共用选定资源的静态投影。Adoption 对相同的源与目标只投影一次，按已选模块处理条件区块，适配链接后再计算最终共享 sidecar 的哈希。原先指向包内配置示例的链接改为指向生成的宿主配置。Init 还会调用模块的 `bootstrap` 函数。资源比较是只读操作，读取失败时保留已完成结果。将更新合入采用的副本前，先审阅双边差异。[材料投影](../modules/adoption/src/materials.ts) · [资源比较](../modules/adoption/src/diff.ts)

Init 预检查资源与根入口计划，串行执行多个协作调用，交付缺失文件后再发布完整根文件。原有资源字节和匹配的根入口均保留。根入口有差异时，需要审阅或显式退出自动接入。资源写入若失败，可能在发布根文件前留下不完整的输出。[根入口合入](../modules/adoption/src/root-integration.ts)

i18n 确认写入配对 sidecar，并将已审查正文存入宿主 Git 对象及快照 refs。简报比较最后确认版本和当前正文。显式 apply 模式会更新符合条件的代码围栏，确认仍是独立操作。Git driver 需要显式注册。从旧包布局升级的宿主可审阅资源差异，并用当前包路径重新注册驱动。[i18n 工具](../GUIDE.zh.md#i18n-tools)

封存命令归 Notes。CLI 提供可选的 i18n 检查，按每份新候选记录原来的 `implemented/` 路径匹配宿主双语范围。Notes 检查记录元数据，通过该检查校验新的配对，再按可信基线封存同一份候选字节。已有归档记录保留原封存与附件成员。[Notes 命令](../modules/notes/module.ts) · [i18n 归档检查](../cli/commands/notes.ts) · [Notes 与 i18n 独立决定](../.agents/notes/implemented/architecture/2026-11-12-notes-i18n-independence.zh.md)

<a id="repository"></a>

## 本仓库文档

仓库根目录是 `@belveth/repo-seed` 包。唯一的包清单及锁文件 importer 维护构建与依赖。一个 TypeScript 项目纳入 `cli/`、`modules/`、`tests/` 和维护脚本。发布白名单包含运行源码、资源与许可，排除项目指令、文档、脚本、测试及实际 `.agents/` 数据。工作区验收检查独立检出只会发现一个包。

根 `docs/` 描述本项目。模块资源定义其他项目可采用的内容。`.agents/references/` 和 `.agents/skills/` 下的各项链接到模块源文件。共享规则在实际路径编辑。Docs 和 i18n 范围各选这些路径一次，暂存配对检查也使用这些路径。实际配置、Notes 和冻结归档状态归根 `.agents/` 目录。[项目指令](../AGENTS.md) · [共享资源归属](../.agents/notes/implemented/architecture/2026-11-12-shared-assets-ownership.zh.md)

Agent 与工具使用配置选定的术语和提示词。只读输入别名必须解析到项目内。配置和资源写入要求使用实际路径。宿主收到适配了已选模块链接的普通文件，选择变化后需要审阅并刷新副本。默认双语范围覆盖 README 和 docs，宿主显式添加需要配对的 Notes。工作区验收覆盖开发别名和已提交版本的 clone 恢复，交付资源检查覆盖安装后的副本。[术语](../modules/i18n/assets/references/i18n/terminology.md) · [翻译提示词](../modules/i18n/assets/references/i18n/translation-prompt.md) · [条件宿主导航](../.agents/notes/implemented/architecture/2026-11-12-conditional-host-navigation.zh.md)

## 开发备注

无。
