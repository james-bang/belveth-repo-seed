# Agent Note: 按模块组织扩展，在 CLI 组合双语政策

Status: proposed

[English](2026-11-14-module-protocol.md) | 中文

## 问题

一项扩展的运行代码、材料、宿主入口和选择逻辑分布在多个中央目录。归档 Skill 还要求调用方自行解释宿主的语言政策。维护者增减扩展时，需要在领域代码以外寻找这些依赖。

## 方案

Foundation 自带代码、材料与测试，每个扩展拥有完整目录，并在发行版注册一次。CLI 消费模块贡献并编排跨能力操作。Notes 拥有记录组和不可变封存，Foundation 的 i18n 拥有配对，应用层决定写入前怎样组合两者的公开操作。详细协议、宿主行为和迁移由[设计稿](../../../../docs/designs/2026-11-14-module-protocol.zh.md)维护。

本提案细化[共享资源决定](../../implemented/architecture/2026-11-12-shared-assets-ownership.zh.md)中的物理位置和[条件导航决定](../../implemented/architecture/2026-11-12-conditional-host-navigation.zh.md)中的指令交付方式，保留可编辑源唯一、按需采用和宿主拥有副本的约定。[Foundation 分区](../../implemented/architecture/2026-11-11-foundation-domain-boundaries.zh.md)、[单包发行](../../implemented/architecture/2026-11-12-single-root-package.zh.md)与 [Notes 独立性](../../implemented/architecture/2026-11-12-notes-i18n-independence.zh.md)继续描述已交付行为，各批实施时再协调受影响条款。

## 考虑过的替代方案

**分别集中管理所有运行代码和所有交付材料。** 这让每种文件都有固定位置，却把同一模块的交付分散到不同归属，导致原本独立的目录需要一起修改。

**由 Notes 按条件调用 i18n。** 归档工作流可以直接调用校验，但每个 Notes 实现与 Skill 的维护者都要理解宿主语言政策。

**每个模块作为独立包动态加载。** 这种安排支持分别发布，现有内置模块共享一个发行周期，目前没有第三方运行时加载的需求。

## 验收标准

维护者新增普通模块只需注册一次。移除 Notes 的发行版能构建并使用 Foundation 和 Wiki。同一份 Notes 可在单语宿主封存，在选定配对有误时于写入前拒绝封存，并在语言政策变更后继续保护冻结字节。按设计的升级路径安装新版本后，既有宿主记录、定制副本、已发布链接及根指令都可继续使用。

## 风险

源目录搬迁可能使安装宿主的旧链接失效，既有宿主可能仍以旧名称调用 Skill 或定制了其规则。即使归档目标被忽略，按范围校验配对仍需使用原路径和真实候选字节。这些情况需要安装宿主和可信基线场景与模块测试共同覆盖。
