---
type: Decision
title: "平铺模块布局"
decision_status: proposed
---

[English](2026-12-08-flat-module-layout.md) | 中文

## 问题

Foundation 同时容纳共享方法、接入交付和 Docs、i18n 的大部分实现。模块即使有明确的代码、材料和测试归属，入口也可能只剩一张调用表。查找改动位置或从构建中移除单项能力时，需要跨目录追踪。

## 提案

在 `modules/` 下平铺 Formats、Workspace、OKF、Writing、Adoption、Docs、Wiki、Notes 和 i18n。Formats 维护纯解析和配对记录文本。Workspace 维护项目文件、配置读取和 Git。OKF 维护共享格式规则与参考。Writing 维护公共文档规则和 Skills。Adoption 维护资源投影、交付配对哈希、写入及根入口合入。公共模块协议和结果类型归 `modules/` 根目录，CLI 组装单一发行包。

Docs 维护检查与预算命令。Wiki 维护 Markdownlint 适配。i18n 维护双语范围、确认、快照、提示词与合并。Notes 维护决定记录和封存。对选定的新双语 Notes 显式组合 i18n 预检，使用 Notes 实际封存的候选字节。Docs、Notes 和 i18n 请求同一组 Writing 资源树。Wiki 和 Notes 请求同一份 OKF 参考。

先迁共享格式和宿主访问，再迁 Docs 和 Wiki 的检查，然后迁 i18n 和 Notes 封存。最后迁共享资源及 Adoption。本提案细化[基础领域边界](../../implemented/architecture/2026-11-11-foundation-domain-boundaries.zh.md)、[模块协议](../../implemented/architecture/2026-11-14-module-protocol.zh.md)和[共享资源归属](../../implemented/architecture/2026-11-12-shared-assets-ownership.zh.md)中的物理布局。

## 考虑过的替代方案

将 Foundation 整体移动到一个模块，只需较少路径改动。能力注册与实现仍分为两处。动态加载器能支持第三方安装，当前单包和显式静态组装已经覆盖所需组合。

## 验收标准

真实安装包能独立接入 Docs、Notes 和 Wiki，保留宿主入口及资源落点，并比较已采用资源。移除 Docs 或 i18n 的构建能运行剩余模块。通过选定双语封存、真实 Git 合并和旧安装的资源刷新验证受影响的边界。

## 风险

包内路径移动会改变部分已交付链接及手工设置的 Git driver 路径。审阅资源差异、保留宿主定制并注册新驱动路径。普通导入须保持无环。即使宿主只启用 Docs 或 Notes，交付配对哈希也须对应完成投影的字节。
