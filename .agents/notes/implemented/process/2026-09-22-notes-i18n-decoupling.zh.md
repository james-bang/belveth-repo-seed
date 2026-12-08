---
type: Decision
title: "Notes 与 i18n 解耦"
decision_status: implemented
---

[English](2026-09-22-notes-i18n-decoupling.md) | 中文

## 问题

把每份 Note 与持续翻译绑定，会阻止宿主独立维护英文决定记录，即使只剩冻结历史也一样。决定维护和翻译具有不同的持续义务。

## 决定

[独立能力决定](../architecture/2026-11-12-notes-i18n-independence.zh.md)拥有当前记录分组、归档准备及保留附件退出规则。下文的退出与仅允许三件套归档条款记录已被替代的决定。单语独立接入、选定双语维护中的两语同权、可信历史及审查要求继续有效。

[设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_22-02-Notes%E4%B8%8Ei18n%E8%A7%A3%E8%80%A6%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_22-02-Notes与i18n解耦设计.md")允许 Notes 只组合公共基础。单语 Notes 以英文为准，双语 Notes 保持两语同权。项目明确选择双语范围，缺文件不能触发语言模式切换。

退出双语维护前，同步并提交活动三件套。从 worktree 删除其中文及 sidecar，修复链接，再维护英文 Notes。已确认译文保存在可达的 Git 历史中。重新采用时从当前英文创建经审查的配对，再恢复两语同权。

归档接受英文单文件或完整双语三件套，沿用现有清单。既有冻结文件保持不变。逐文件封存和可信变更前基线继续拒绝删除、修改及清单伪造。无需归档格式字段或停更译文附件。

## 曾考虑的替代方案

**双语维护期间始终以英文为准：**能够简化方向，但取消了现有的任一语言起草决定能力。英文权威仅适用于单语维护期间。

**在活动英文 Notes 旁保留停更译文：**需要处理不同步的生命周期状态，并在归档时区分陈旧附件。提交可恢复配对后删除活动译文，可以避免额外状态及其格式元数据。

**只删除声明的依赖：**三件套格式、退出限制和验收假设仍然存在，不能证明独立采用。

## 验证

[核心测试](../../../../modules/notes/tests/archived-agent-notes.spec.ts)、[退出测试](../../../../tests/maintenance/capability-exit.spec.ts)及[独立宿主流程](../../../../tests/acceptance/adoption/acceptance.ts)覆盖纯英文 Notes、双语完整性、退出与重新采用、混合归档及可信基线保护。[实施记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fnotes-i18n-decoupling%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/notes-i18n-decoupling/acceptance.md")维护实际结果和覆盖边界；测试源码本身不能证明运行通过。

## 影响

退出后，旧活动译文通过 Git 历史查看，不再留在 worktree。删除前必须处理未同步的修改，并修复活动链接。对被伪造的当前 HEAD 进行检查不能替代可信变更前基线。翻译质量仍需审查。

## 关联

[Notes 生命周期决定](2026-09-15-notes-lifecycle.zh.md)、[能力决定](2026-09-17-pluggable-capabilities.zh.md)、[推广决定](2026-09-18-capability-rollout.zh.md)、[Markdown 组合决定](2026-09-22-markdown-module-composition.zh.md)及[跨语言采用决定](2026-09-15-cross-language-adoption.zh.md)继续拥有各自独立已实施职责的权威。本决定局部替代其中强制 Notes/i18n 组合及仅允许三件套的义务。它们独立的生命周期、历史、归属和采用理由仍然有效，因此全部保留活动状态，没有记录符合归档或合并条件。
