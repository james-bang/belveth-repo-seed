---
description: "维护 CLI 及其领域检查。"
---

# CLI 源码

[English](README.md) | 中文

## 摘要

[cli.ts](cli.ts) 负责参数、呈现和退出码。操作接收明确宿主路径并返回结构化结果。[包使用说明](../README.zh.md)维护安装与公开命令。

## 目录

- [领域](#modules)
- [验证](#validation)

<a id="modules"></a>

## 领域

[Markdown](foundation/checks/docs/README.zh.md) 负责公共文档规则，[Notes](modules/notes/README.zh.md) 负责生命周期与归档检查，[i18n](foundation/i18n/README.zh.md) 负责配对与恢复。[Skills](foundation/skills/README.zh.md) 检查调用元数据。[Wiki](modules/wiki/README.zh.md) 负责知识文档校验；[lint.ts](lint.ts) 只聚合已声明检查。[资源交付](resources.ts)适配包内源码链接并保留字面示例；[seed.ts](seed.ts) 创建宿主缺失文件。

<a id="validation"></a>

共享路径、文件发现和 Git blob ID 归 foundation/repository；配置加载归 foundation/config，结构化结果归 foundation/diagnostics。运行设置归宿主 .agents/repo-seed-config.yml，各消费能力校验自己的分区。

## 验证

在仓库根运行 `pnpm run lint` 和 `pnpm run test:tools`。[包验证契约](../README.zh.md#validation)定义开发及安装包检查。纯测试及辅助脚本归仓库测试树，安装后检查继续保留必需运行样例。

## 开发备注

无。
