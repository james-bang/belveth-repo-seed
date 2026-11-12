---
description: "通过原生 Markdownlint 配置、OKF 规则和选定 Schema 校验 Wiki 文档。"
---

# Wiki 检查

[English](README.md) | 中文

## 摘要

检查选定知识目录中的文档格式、元数据和项目 Schema 问题。[CLI（命令行界面）契约](../../../README.zh.md#configure-checks)维护宿主配置与公开命令；本模块接收明确宿主根目录和可选目标。

## 目录

- [范围与结果](#scope)
- [实现与验证](#internals)

<a id="scope"></a>

## 范围与结果

checks 包含 wiki 时执行 Wiki 领域。正文位于配置的 content.dir 下，项目忽略规则同时约束扫描与显式目标。隐藏资源、node_modules、符号链接和 Skill 目录不进入知识扫描。无效配置或空选定范围属于执行失败。

项目级规则检查选定文件集合。每份 Markdown 文档接受 Frontmatter 语法、[OKF 规则](../../../assets/foundation/references/okf.md)与适用的项目 Schema 检查，随后执行 Markdownlint。语法问题阻止该文档依赖元数据的检查，Markdownlint 仍独立执行。最近的原生 Markdownlint 配置由 [markdown-config.ts](../../foundation/checks/markdownlint/config.ts)解析，继承受项目边界约束，可执行配置被拒绝。

[lint.ts](lint.ts)通过共享[结果契约](../../foundation/result.ts)返回文档问题、执行失败与实际覆盖。CLI 退出码 0、1、2 分别表示干净完成、发现问题和执行失败。公开诊断使用相对项目根的文件路径及从一开始的行列位置。规则匹配仍使用相对内容根的名称，执行失败保留其声明的路径基准。检查保留宿主正文。

<a id="internals"></a>

## 实现与验证

[聚合检查](../../cli.ts)选择本领域。本目录维护 Wiki 文件发现、默认政策与结果组合。通用文档解析与字段验证归 [formats](../../foundation/formats/markdown.ts)，共享链接、段落、预算检查与配置化 Markdownlint 归 [checks](../../foundation/checks/README.zh.md)。OKF 保留元数据、项目级与正文规则分组，Notes 与 i18n 维护各自语义。

[规则测试](../../../tests/foundation/okf/rules.test.ts)、[原生配置测试](../../../tests/foundation/checks/markdownlint/markdown-config.test.ts)与 [CLI 测试](../../../tests/cli/cli.test.ts)覆盖规则行为、位置与失败处理。在仓库根运行 `pnpm run lint` 和 `pnpm run test:tools`；[安装验收](../../../tests/acceptance/package.ts)共用一次真实安装，对比交付源码与资源字节，验证安装后的命令、Wiki 契约及宿主路径行为。

包内 [NOTICE](../../../NOTICE) 与 [LICENSE](../../../LICENSE)保留来源署名。历史引入记录按仓库[收束政策](../../../../../.agents/notes/implemented/process/2026-11-09-source-import-closure.zh.md)保留其记录路径与哈希，当前源码归属遵循本目录。

## 开发备注

无。
