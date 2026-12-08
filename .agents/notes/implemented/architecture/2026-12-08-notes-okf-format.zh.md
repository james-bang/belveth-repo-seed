---
type: Decision
title: "Notes 采用 OKF"
decision_status: implemented
---

[English](2026-12-08-notes-okf-format.md) | 中文

## 问题

Wiki 和 Notes 都用 Markdown 保存知识。Notes 使用标题行和状态行，需要一套单独的编写和解析规则。统一格式需要保留 Notes 的生命周期，以及已有封存保护的历史证据。

## 决定

活动 Agent Notes 使用 [OKF Markdown](../../../../modules/okf/assets/references/okf.md)。YAML frontmatter 保存 `type: Decision`、`title` 和 `decision_status`。状态须与生命周期目录一致。被否决的记录还保留 `rejection_reason`。Notes 和 Wiki 共用 OKF 字段校验和参考规范。[Notes 格式规则](../../../../modules/notes/assets/references/notes/README.zh.md#the-file-format)定义决定记录专有的字段和章节。

活动记录校验只接受 OKF。[Notes 生命周期与归档基线](../process/2026-09-15-notes-lifecycle.zh.md)维护生命周期目录、分类和可信基线。

新封存组在主记录中保留 `decision_status: implemented`，并添加 `archive_date`。纳入双语配对时，两份记录填写同一天。封存清单记录完整记录组的哈希。[归档规则](../../../../modules/notes/assets/references/notes/archiving.md)规定移动和入站链接的处理。

以可信的变更前清单识别已有封存组，按封存结果核对路径、成员和字节。正文和出站链接保留封存时的原样，元数据免于当前格式校验。基线中没有的记录须通过 OKF 校验才能新封存。

## 曾考虑的替代方案

**保留独立文本头部。** 同样的标题和状态字段仍需要两套元数据约定和解析。YAML 可以同时承载 Notes 专有的生命周期和共享的 OKF 字段。

**过渡期同时读取两种格式。** 切换时没有客户项目需要从文本头部升级。活动记录可以在同一变更完成迁移，双格式会额外增加解析和测试成本。

**把冻结 Notes 也转成 OKF。** 改写头部会改变已封存的字节，并要求替换原有哈希。封存保护的是历史记录经过审阅时的原貌。

## 后果

OKF 读取工具可以从 Notes 和 Wiki 提取类型和标题。Note 离开原目录后仍带有生命周期状态。把它移到另一个生命周期目录时，须在同一变更中更新 `decision_status`。

## 验证

12 月 8 日的迁移转换了 84 份活动文档（42 对中英文）并刷新配对记录。本仓冻结目录中已有的两个文件保留了原字节。

[格式测试](../../../../modules/notes/tests/format.spec.ts)拒绝旧的活动记录头部。[封存测试](../../../../tests/cli/seal-notes.test.ts)覆盖旧归档字节有可信封存与无可信封存两种情况。[Notes 验收](../../../../tests/acceptance/adoption/notes-acceptance.ts)覆盖单语和双语的生命周期与封存。
