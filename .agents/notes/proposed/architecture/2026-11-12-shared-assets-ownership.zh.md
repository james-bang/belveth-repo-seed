# Agent Note: 共享资源与宿主归属

Status: proposed

[English](2026-11-12-shared-assets-ownership.md) | 中文

## Problem

共享规则在包内 assets 和根采用副本中手动维护。目录分组又混合了 Notes 规则与宿主初始状态。整个根目录别名会把默认配置、交付规则和实际项目决定、封存历史混为一体。

## Proposal

遵循[已批准设计](../../../../docs/designs/2026-11-12-shared-assets-ownership.zh.md)：平铺 assets，将 Notes 规则归 references/notes，仅对根 references 和 Skills 建立别名。项目配置与实际 Notes 保留实文件。软链接支持限定为项目内只读输入及共享源位置导航；写入继续严格拒绝。

本方案细化[包决定](../../implemented/architecture/2026-09-23-legacy-package.zh.md)中的采用副本机制及 [i18n 决定](../../implemented/architecture/2026-11-11-i18n-resource-ownership.zh.md)中的共享输入位置。两份记录的包独立性、宿主归属、显式范围、生命周期及恢复契约继续活动；本提案没有完全替代任何一份记录，也不据此删除它们。

## Alternatives considered

**整个根目录软链接：**混合宿主配置、实际记录与交付默认值。**生成并跟踪共享副本：**本仓库已拥有可编辑包源树，却仍需同步。**记录迁入 assets：**会向无关宿主交付项目证据。共享材料的目录别名保留实际记录边界。

## Acceptance criteria

按 0～3 批执行独立 Fresh Review 与范围提交。保留受保护文件及快照 refs；检查真实安装副本、共享别名、clone 恢复及无效读写拒绝。最终工具与文档检查必须通过，不缩小生命周期或双语覆盖。

## Verification

第 1 批已平铺资源树，对照任务前源码，全部 63 个安装资源路径及字节保持一致。文档、类型、155 项 Node 测试、273 项领域测试及真实包验收通过，零跳过；独立审查发现的夹具路径与旧归属说明已修正。

## Risks

相对链接在源与宿主位置解析不同。只读别名支持不得放开写入或项目外读取。替换前须语义核对现有采用定制。文件系统检查不证明真实 Agent 遵从；平台证据仅限实际执行环境。
