---
description: "按任务查找文档检查、双语维护命令，以及验证 seed 改动的工具。"
---

# 仓库脚本

[English](README.md) | 中文

## 摘要

按任务查找文档检查、双语维护命令，以及验证 seed 改动的工具。

## 目录

- [选择模块](#modules)
- [环境与依赖](#environment)
- [验证改动](#validation)

<a id="modules"></a>

## 选择模块

| 模块 | 用途 |
|---|---|
| [Markdown](markdown/README.zh.md) | 检查链接、段落格式和配置的文档预算 |
| [i18n](i18n/README.zh.md) | 检查双语配对、记录已审查正文和恢复确认基线 |
| [Skills](skills/README.zh.md) | 检查跨产品 skill 调用策略 |
| [Capabilities](capabilities/README.zh.md) | 检查能力边界，并演练接入、替换与退出 |
| [Migration](../migration/scripts/README.zh.md) | 校验来源追溯，并执行迁移维护验收 |
| [Notes](notes/README.zh.md) | 检查记录生命周期、结构和冻结归档 |
| [Shared](shared/README.zh.md) | 维护内部解析、文件发现和测试样例清理能力 |

<a id="environment"></a>

## 环境与依赖

先完成[仓库安装](../README.zh.md#start)，再从仓库根目录运行命令。[package.json](../package.json)维护命令定义和依赖版本范围，[锁文件](../pnpm-lock.yaml)固定实际安装版本。

日常检查使用 Node.js、pnpm 和 tsx；Markdown/GFM 库解析文档结构，js-yaml 解析 skill 元数据。TypeScript、类型声明和 Vitest 用于开发与测试。这些包全部声明为 devDependencies，其中也包含日常检查需要的依赖。阅读文档无需安装它们。

<a id="validation"></a>

## 验证改动

修改工具或其说明后，运行以下命令：

```sh
pnpm run test:docs
pnpm run lint
pnpm run test:tools
```

第一个命令检查文档、来源追溯与能力声明，第二个检查 TypeScript 类型，第三个运行工具测试。模块页面介绍针对性的检查。[迁移模块](../migration/scripts/README.zh.md)维护独立的隔离验收流程。

测试与配置放在所属工具旁边，可复用的内部辅助能力放在 shared；shared 没有公开 CLI。修改 README 时同步两种语言及确认记录。[迁移清单](../migration/files.json)追踪的文件发生变化时，还需审查并更新哈希与补丁；[适配记录](../migration/changes.md)说明原要求、理由和验证方式。

<a id="dev-note"></a>

## 持续保护

`pnpm run test:all` 是 seed CI 入口，编排文档检查、工具类型与测试、第一批验收、Notes 生命周期和独立模块接入。[能力工具](capabilities/README.zh.md)维护干净安装的 Python 宿主组合与失效检查负例。领域测试随工具放置。

检查保护发现范围内的链接、结构、确认哈希与归档封存；语义审查负责含义，业务测试负责宿主行为。通过数量不是覆盖率；远端 CI、分支保护及未测平台须分别报告。

## 开发备注

无。
