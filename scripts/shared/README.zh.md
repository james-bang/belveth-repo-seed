---
description: "维护脚本时复用 Markdown 解析、仓库文件发现和安全的测试样例清理能力。"
---

# 内部公共辅助能力

[English](README.md) | 中文

## 摘要

维护脚本时复用 Markdown 解析、仓库文件发现和安全的测试样例清理能力。

## 目录

- [职责与调用方](#modules)
- [验证与改动](#validation)

<a id="modules"></a>

## 职责与调用方

| 源文件 | 职责与调用方 |
|---|---|
| [markdown.ts](markdown.ts) | 为 Markdown 检查和 i18n 工具提供 GFM 解析与遍历、链接目标和标题 |
| [repo-files.ts](repo-files.ts) | 为 Markdown 和迁移检查提供仓库相对路径发现、排除规则及符号链接去重 |
| [conditional-links.ts](conditional-links.ts) | 供 Markdown 链接检查和能力检查共同使用的可选模块精确引用 |
| [test-fixture-cleanup.ts](test-fixture-cleanup.ts) | 在清理目录前移除样例链接，避免测试沿链接遍历外部内容 |

这些是没有独立命令的内部 TypeScript 模块。调用方传入正文或仓库路径，使用解析结构或发现的文件；导入模块不会运行公开检查。条件引用表仅负责所列专用 skill 的引用；配对、调用元数据和来源追溯逻辑留在各自模块。

<a id="validation"></a>

## 验证与改动

[repo-files.spec.ts](repo-files.spec.ts)验证文件发现。Markdown 与 i18n 测试通过调用方验证解析能力；i18n 套件使用样例清理工具。修改公共行为后，按项目入口运行宿主定义的类型检查、受影响调用方测试及文档聚合检查。扫描范围、排除规则及历史保留政策由调用方拥有。

修改公共行为前核对调用方：解析器变化可能同时影响链接检查和双语结构比较。API 细节由源码契约与测试维护；本页提供模块关系，不重复建立 API 清单。

<a id="dev-note"></a>

## 开发备注

无。
