---
type: Decision
title: "能力维护材料归属"
decision_status: implemented
---

[English](2026-09-21-capability-maintenance-ownership.md) | 中文

[Legacy 包决定](../architecture/2026-09-23-legacy-package.zh.md)部分替代本记录的源码位置与交付形式条款。这些条款描述源码复制式接入，包交付遵循新归属；独立的职责、追溯与生命周期理由继续有效。

[来源引入收束决定](2026-11-09-source-import-closure.zh.md)维护 DSH 与 CLI/OpenKnowledge 目标及补丁持续维护的结束边界。本记录保留历史保真与组织理由。

## 问题

能力声明、接入说明与生命周期验证在原始迁移完成后仍需持续维护。将这些入口与迁移工具混放，会模糊长期产品边界，容易让当前架构被当成历史迁移材料。

## 决定

可复用规则和模板由 [CLI 资源源树](../../../../modules/adoption/assets)维护，宿主声明实际采用范围、事实、检查与保留历史。[统一 CLI 决定](../architecture/2026-11-09-unified-knowledge-cli.zh.md)维护固定交付和有限检查选择；[资源验证与退出预检](../../../../scripts/maintenance/README.zh.md)维护完整性及安全退出，[接入验收](../../../../CONTRIBUTING.zh.md#acceptance-tests)维护真实宿主演练。原模块清单只作为迁移证据，不参与运行或交付。

这些属于 seed 维护材料，不是新的可选模块或宿主注册表。受管理范围内的每份能力工具文件都有明确的不交付例外。架构检查拒绝交付材料引用这两个目录，也检查符号链接解析后的真实目标。宿主继续通过自身入口与配置声明能力选择、事实及检查。

[迁移目录](../../../../docs/records/source-import/README.zh.md)保留冻结来源原文、补丁、适配与文件总账、历史设计和证据。[维护检查](../../../../scripts/maintenance/README.zh.md#history)独立于当前目标校验保留证据。历史原始输出与冻结 Notes 保持字节和路径不变；非冻结历史 Markdown 仅修复必要链接。

## 考虑过的替代方案

**所有能力维护继续放在 migration：** 避免协同移动，但让持续维护的产品架构归属于已完成的迁移过程。

**只移动 modules.json：** 改善清单入口，却让接入流程及实际调用方继续归属错误。将现有职责紧密相关的文件一起移动，能明确边界，无需新增包装层或重复清单。

## 后果

移动需要同步链接、命令路径、测试样例、双语范围与追溯。已有命令使用者保留原入口；直接调用旧源码路径的使用者需要采用当前位置。不保留转发文件，也不改变自动安装能力。

本决定部分替代[迁移材料组织](2026-09-17-migration-material-organization.zh.md)中的放置安排；其主题归集与历史保真理由继续有效。[能力架构](2026-09-17-pluggable-capabilities.zh.md)继续拥有依赖、稳定交付及生命周期约束。两份记录均不满足归档或删除条件。

[脚本职责归位决定](2026-09-22-script-responsibility-layout.zh.md)部分替代操作检查与接入验收共址的安排。本记录保留清单归属、seed 专用材料不交付及历史追溯理由，继续活动。

## 验证

架构测试覆盖迁移后的 CLI、依赖边界，以及直接或通过符号链接引用 seed 能力工具。接入验收确认宿主不携带能力工具目录或 seed 模块清单。文档、类型与工具检查、迁移维护验收以及接入和生命周期验收覆盖协同迁移。[归属调整记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-ownership%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-ownership/acceptance.md")维护实际执行结果与未覆盖范围。
