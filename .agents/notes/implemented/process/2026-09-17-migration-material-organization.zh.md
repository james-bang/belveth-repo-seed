---
type: Decision
title: "迁移材料归纳整理"
decision_status: implemented
---

[English](2026-09-17-migration-material-organization.md) | 中文

[来源引入收束决定](2026-11-09-source-import-closure.zh.md)维护 DSH 与 CLI/OpenKnowledge 目标及补丁持续维护的结束边界。本记录保留历史保真与组织理由。

[项目文档决定](2026-11-09-project-documentation-ownership.zh.md)维护项目页面与产品设计归属，本记录维护来源引入设计和历史迁移证据。

[证据退役决定](2026-11-10-migration-evidence-retirement.zh.md)维护 Git 留档存储边界，本记录继续保留主题归集与历史保真理由。

本地报告及临时目录的归属遵循[验收产物决定](../simplification/2026-11-12-local-validation-artifacts.zh.md)。

## 问题

迁移证据在接入入口旁不断累积。仅靠文件名前缀难以跟读同一主题，不加区分地移动历史输出又可能改变其保存的证据。

## 决定

[来源历史决定](2026-11-10-source-import-documentation-home.zh.md)维护跨批次总账和已完成设计的固定 Git 留档。来源引入报告、适配、演练和原始结果在 Git 留档中保留相邻 records 路径；设计、来源原文与冻结逐文件补丁各有独立历史归属，[维护工具](../../../../scripts/maintenance/README.zh.md)具有自身当前代码目录。[迁移规则](../../../../docs/AGENTS.md)定义放置与保真要求，已验收设计（`git show '7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_17-01-迁移材料归纳整理设计.md'`）定义本次整理范围。

普通开发的长期验证结论随所属决定或 PR 记录，日常输出放在忽略的产物目录。既有工程主题在 Git 留档中保留原路径和原始输出。历史引用标明主题和版本，并保留已记录的设计义务；当前产品方向遵循项目文档。普通开发具有独立于来源引入档案的落点，已经保留的证据也无需改写。

已完成设计集合保留在 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23，逐设计核对（`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/source-import/decision-audit.json'`）标识现行决定归属。历史设计保留在记录版本中，明确未完成验收与后置范围。目录名或旧批准标签均不能证明当前完成。

历史原始结果保留原字节，包括执行时有效的路径。非冻结 Markdown 可以修复导航，但不能改变历史结论。新运行留在 .artifacts，只有明确保留时才成为单独标识的正式证据。冻结 Notes 继续遵循独立保护规则。

## 考虑过的替代方案

**拆分 reports、results 和 logs 目录：** 理解同一主题所需的证据会分散到多个位置。

**所有记录继续放在根目录：** 避免路径更新，但入口与持续增加的历史材料仍然混放。主题归集保留现有文件名和稳定的总账入口，无需索引生成器。

## 后果

[能力维护材料归属](2026-09-21-capability-maintenance-ownership.zh.md)部分替代长期能力材料的放置安排：其清单与接入流程位于仓库根目录，[模块检查](../../../../scripts/maintenance/README.zh.md)与[接入验收](../../../../CONTRIBUTING.zh.md#acceptance-tests)分别位于各自职责目录。本记录继续维护 来源引入记录的主题归集与历史保真约束。

链接增加一级目录，移动时需要同步导航、双语确认与检查范围；历史存储遵循退役决定，来源引入登记遵循收束决定。原始输出中的历史路径有意保持不变，它们描述记录版本，而非当前检出。

[接入决定](2026-09-15-cross-language-adoption.zh.md)、[Notes 生命周期](2026-09-15-notes-lifecycle.zh.md)、[模块写作约定](2026-09-16-module-writing-contracts.zh.md)和[独立方法](2026-09-16-independent-adopted-methods.zh.md)各自保留职责。没有记录被替代；它们的证据链接跟随材料的维护位置。

## 验证

[验收流程](../../../../tests/acceptance/workspace.ts)通过公开文档聚合命令拒绝当前项目文档中的断链与硬换行。整理报告（`git show '511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/material-organization/acceptance.md'`）维护其实际运行结果与保真核查。导航与工程证据报告（`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/migration-navigation/acceptance.zh.md'`）记录主题覆盖、当前归属和本地清理验证。
