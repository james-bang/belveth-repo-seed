---
type: Decision
title: "Agent Notes 的查阅与写入时机"
decision_status: implemented
---

[English](2026-12-08-notes-decision-recording.md) | 中文

## 问题

Agent 可能在没看到项目约束的决定理由时就开始修改。要求每个非琐碎改动都维护一份 Note，也可能重复其他材料已经解释的理由，让活动决定更难找到。

## 决定

[生成的 Notes 入口](../../../../modules/notes/assets/init.md)要求 Agent 在非琐碎改动前搜索 `.agents/notes/` 并阅读相关活动记录。入口直达写入规则和归档流程。本仓与选择 Notes 的宿主使用同一份生成入口。

选择 Notes 即采用[共享写入规则](../../../../modules/notes/assets/references/notes/README.zh.md#when-to-write-one)。宿主为新决定指定其他记录时，明确声明该政策。默认规则要求为值得长期保留、且代码、测试和现有文档未解释理由的决定新增 Note。已有决定的落地事实变化时更新原 Note。另行记录替代决定，并检查替代关系。本决定替代[生命周期与归档基线决定](2026-09-15-notes-lifecycle.zh.md)中的写入门槛。

## 曾考虑的替代方案

**每个非琐碎改动都要求维护 Note。** 改动的大小或影响可以提醒 Agent 搜索。实质性修复也可能只是落实已有决定，原 Note 仍然准确描述当前行为。

**根入口只链接通用 Notes 规则。** 参考规则让 Agent 在决定写入后有地方可查。开工提示明确要求在动手前查阅已有决定。

**要求每个宿主声明默认写入政策。** 即使共享门槛适用，也要增加接入步骤。宿主改变新决定的记录归属时，才需要声明自己的政策。

## 后果

Agent 开工前查阅相关决定，并判断改动是否增加了值得长期保留的理由或改变了记录里的事实。相关记录准确时，局部修复只需交付代码和测试。

## 验证

[根入口测试](../../../../tests/cli/agent-entry.test.ts)分别通过启用和未启用 Notes 的 `init` 检查开工提示、写入与归档链接，以及基线交接提示。[资源检查](../../../../scripts/maintenance/verify-resources.ts)比较本仓根入口标记块与生成结果。
