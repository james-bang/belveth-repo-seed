---
type: Decision
title: "平铺模块布局"
decision_status: implemented
---

[English](2026-12-08-flat-module-layout.md) | 中文

## 问题

原 Foundation 目录同时容纳共享方法、接入交付和 Docs、i18n 的大部分实现。模块注册与其选用的代码、材料和测试可能相隔数个目录。查找实现或从构建中移除单项能力时，需要跨目录追踪。

## 决定

在 `modules/` 下平铺 Formats、Workspace、OKF、Writing、Adoption、Docs、Wiki、Notes 和 i18n。公共模块协议及结果类型归该目录根层。CLI 通过静态导入组装单一发行包，宿主用 `checks` 选择 Docs、Wiki、Notes 和 i18n。各能力拥有实现与配置默认值。Docs 维护检查和预算命令，Wiki 维护 Markdownlint 适配器，i18n 维护双语配对，Notes 维护记录检查与封存。[源码归属](../../../../docs/architecture.zh.md#foundation)

Formats 维护纯解析和渲染，包括配对记录。Workspace 负责读取宿主及访问 Git。Docs、Notes 和 i18n 声明同一组 Writing 资源树，Wiki 和 Notes 声明同一份 OKF 参考。Adoption 按来源与落点合并重复投影，按能力处理条件，适配链接并计算最终交付字节的哈希。指向包内配置示例的链接，映射到根据模块默认值生成的宿主配置。

CLI 为 Notes 提供可选的 i18n 检查，用于新的归档候选。检查按每份候选原来的 `implemented/` 路径应用宿主双语范围，也按原路径解析同批移动记录之间的链接。配对校验与封存使用同一份候选字节。Notes 负责记录元数据、可信基线和不可变封存。

本决定取代[基础领域边界](2026-11-11-foundation-domain-boundaries.zh.md)、[模块协议](2026-11-14-module-protocol.zh.md)和[共享资源归属](2026-11-12-shared-assets-ownership.zh.md)中的物理布局。直接调用、单一发行和宿主拥有副本的理由仍然适用。

## 考虑过的替代方案

**将 Foundation 整体移入一个模块。** 需要修改的路径较少，但能力注册与实现依然分为两处。

**动态加载模块。** 可以支持第三方安装。单一发行包使用静态清单即可覆盖所支持的能力组合，无需运行时加载器。

## 后果

每项能力的源码、资源和测试归同一个模块。安装包与模块验收覆盖选定能力，以及移除 Docs 或 i18n 的构建。Notes 验收覆盖归档流程。[安装包验收](../../../../tests/acceptance/package.ts) · [模块验收](../../../../tests/acceptance/modules.mjs) · [Notes 验收](../../../../tests/acceptance/adoption/notes-acceptance.ts)

模块选择相同时，新宿主沿用现有资源落点和生成的 `AGENTS.md` 区块。从旧包布局升级时，已采用副本的源码链接可能变化，手工注册的 Git driver 路径可能失效。合入更新前先审阅 `resources diff`，保留宿主定制，并用当前包路径重新注册驱动。[i18n 工具](../../../../GUIDE.zh.md#i18n-tools)
