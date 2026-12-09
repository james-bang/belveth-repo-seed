---
description: "查阅内置模块贡献点与初始化指引模板。"
---

# 模块协议

[English](module-protocol.md) | 中文

## 摘要

通过模块定义提供配置、资源、检查和 CLI（命令行界面）命令。每个模块维护自己的初始化指引。组件组合和执行流程见[架构](../architecture.zh.md)。

## 目录

- [模块贡献](#module-contributions)

<a id="module-contributions"></a>

## 模块贡献

内置模块在 `modules/<id>/module.ts` 维护定义，代码、资源与测试也归该模块。只有 `id` 必填。将定义导入并加入发行清单即可接入。只提供共享函数或材料的模块可以直接导出这些内容。[模块接口](../../modules/module.ts) · [发行清单](../../cli/builtins.ts) · [Wiki 示例](../../modules/wiki/module.ts) · [Notes 示例](../../modules/notes/module.ts)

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

贡献 `entry` 的模块在 `modules/<id>/assets/init.md` 维护根指令和初始化任务。顶层 `markdown` 围栏提供指令，顶层 `text` 围栏提供任务。模块为 `{{name}}` 占位符提供值。模板提供回退值时，使用 `{{name|default}}`。Init 渲染通用模板，按注册顺序在 Enabled modules 下列出已选模块，并用模块 ID 标记各节。Init 在规划合入时比较完整的生成入口。[通用初始化模板](../../modules/adoption/assets/init/common.md) · [模板归属决定](../../.agents/notes/implemented/architecture/2026-12-08-init-guidance-templates.zh.md)

运行代码与资源随同一个包交付。宿主维护采用的副本。Wiki 编写参考交付到 `.agents/references/wiki/`。配置的 `content.dir` 保存概览、日志和知识正文。[宿主接入](../../README.zh.md) · [模块验收](../../tests/acceptance/modules.mjs)

## 开发备注

无。
