---
type: Decision
title: "按模块组织扩展，在 CLI 组合双语政策"
decision_status: implemented
---

[English](2026-11-14-module-protocol.md) | 中文

## 问题

一项扩展的运行代码、材料、宿主入口和选择逻辑分布在多个中央目录。归档 Skill 还要求调用方自行解释宿主的语言政策。维护者增减扩展时，需要在领域代码以外寻找这些依赖。

## 决定

当前源码归属见[平铺模块布局](2026-12-08-flat-module-layout.zh.md)。

每个模块的代码、材料和测试归同一目录，产品模块在发行版注册一次。CLI 消费模块贡献并编排跨能力操作。Notes 拥有记录组和不可变封存，i18n 模块拥有配对，应用层决定写入前怎样组合两者的公开操作。详细协议、宿主行为和迁移由[模块协议](../../../../docs/subsystems/module-protocol.zh.md)维护。

本决定细化[共享资源决定](../architecture/2026-11-12-shared-assets-ownership.zh.md)中的物理位置和[条件导航决定](../architecture/2026-11-12-conditional-host-navigation.zh.md)中的指令交付方式，保留可编辑源唯一、按需采用和宿主拥有副本的约定。[Foundation 分区](../architecture/2026-11-11-foundation-domain-boundaries.zh.md)、[单包发行](../architecture/2026-11-12-single-root-package.zh.md)与 [Notes 独立性](../architecture/2026-11-12-notes-i18n-independence.zh.md)继续描述已交付行为。

## 考虑过的替代方案

**分别集中管理所有运行代码和所有交付材料。** 这让每种文件都有固定位置，却把同一模块的交付分散到不同归属，导致原本独立的目录需要一起修改。

**由 Notes 按条件调用 i18n。** 归档工作流可以直接调用校验，但每个 Notes 实现与 Skill 的维护者都要理解宿主语言政策。

**每个模块作为独立包动态加载。** 这种安排支持分别发布，现有内置模块共享一个发行周期，目前没有第三方运行时加载的需求。

## 后果

普通模块从一次注册进入 CLI 和发行包。宿主升级需要协调活动副本和根指令，保留已有定制与冻结文件。采用方按所选能力独立验收。实装与裁剪验收（`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/module-protocol/acceptance.zh.md'`）
