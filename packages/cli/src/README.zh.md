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

[Markdown](markdown/README.zh.md) 负责公共文档规则，[Notes](notes/README.zh.md) 负责生命周期与归档检查，[i18n](i18n/README.zh.md) 负责配对与恢复。[Skills](skills/README.zh.md) 检查调用元数据。Wiki 检查由 [wiki-lint.ts](wiki-lint.ts)负责；[lint.ts](lint.ts) 只聚合已声明检查。[资源交付](resources.ts)适配包内源码链接并保留字面示例；[seed.ts](seed.ts) 创建宿主缺失文件。

<a id="validation"></a>

## 验证

在仓库根运行 `pnpm run lint` 和 `pnpm run test:tools`。[安装验收](../tests/host-package-acceptance.ts)检查宿主边界，[接入验收](../tests/adoption/README.zh.md)覆盖业务任务和历史。仓库专用的[资源与退出检查](../../../scripts/maintenance/README.zh.md)不是宿主运行时 API。

## 开发备注

无。
