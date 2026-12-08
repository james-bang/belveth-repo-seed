---
type: Decision
title: "删除无消费材料"
decision_status: implemented
---

[English](2026-09-22-remove-unconsumed-material.md) | 中文

## 问题

移植的辅助能力可能在实际调用消失后，仍因自身测试或来源清单而保留。重复导航和解析器增加维护，却不推进 AGENTS 或 skill 选定的任务。验收输出反复附带固定评审判词，也会模糊当次运行实际证明的结论。

## 决定

追踪活动 AGENTS 与 skill 引用、命令绑定、代码导入、子进程和样例读取。迁移清单记录来源，不证明当前使用。测试的保留价值在于保护实际使用的行为或支撑真实流程。

删除没有入站引用的 Guide 配方导航、闲置扫描与配对 API、无人读取的结果字段及多余导出。配对调用方直接使用公共 GFM 解析器；简报采用标准配对记录解析器，同样拒绝重复键和意外键。[审计记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fentropy-reduction%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/entropy-reduction/acceptance.md")列出完整删除范围。

验收保留真实命令与断言。固定替代评审判词保留在[历史语义审查](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-lifecycle%2Fsemantic-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-lifecycle/semantic-review.md")，不在每次运行时作为新观察输出。

## 曾考虑的替代方案

**因为存在测试或上游原文而保留 API：**会保留没有实际任务的行为。重新引入需要具体消费方和明确契约。

**删除 Markdown 导航之外的全部文件或合并所有重复：**会删掉脚本读取的样例和真实测试支撑，或耦合独立模块。Notes 按 [Notes/i18n 决定](../process/2026-09-22-notes-i18n-decoupling.zh.md)保留归档格式所属的哈希实现。

## 影响

已删除的内部 API 不保留兼容包装。畸形配对记录在简报恢复前被拒绝。现有命令、模块选择、历史保护与检查范围继续可用。[模块组合](../process/2026-09-22-markdown-module-composition.zh.md)、[维护归属](../process/2026-09-21-capability-maintenance-ownership.zh.md)和[独立方法](../process/2026-09-16-independent-adopted-methods.zh.md)决定仍有独立理由；没有既有 Note 被替代或归档。

## 验证

[审计记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fentropy-reduction%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/entropy-reduction/acceptance.md")区分可达性、实际检查与未测环境。消费方套件验证保留的解析和流程；真实简报请求验证畸形记录拒绝。
