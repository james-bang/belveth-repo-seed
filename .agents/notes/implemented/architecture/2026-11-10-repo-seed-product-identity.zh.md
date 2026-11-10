# Agent Note: Repo Seed 产品命名

Status: implemented

[English](2026-11-10-repo-seed-product-identity.md) | 中文

## 问题

BelVeth 是拥有多个产品的品牌。以品牌通用 CLI 命名包、以品牌缩写命名命令，无法识别本仓库的具体产品。只改可见标题，会让安装路径、已采用的源码链接和 Git driver 仍绑定旧名称。

## 决定

产品名为 BelVeth Repo Seed，包名为 `@belveth/repo-seed`，可执行命令为 `repo-seed`，包目录为 [packages/repo-seed](../../../../packages/repo-seed/)，初始化使用 `repo-seed init`。仓库继续名为 belveth-repo-seed。内部 CLI 与 seed 实现文件名描述各自职责，保留原名。

新包不提供 bv 可执行入口或 seed 子命令别名。[包指南](../../../../packages/repo-seed/README.zh.md)维护安装、当前命令与宿主迁移。工作区选择器、锁文件 importer、源码链接适配、交付指令和验收一起使用产品名称。已有宿主更新依赖、命令绑定、已采用的源码链接及显式 Git driver 路径；init 保留已有文件，不迁移其中的自定义指令或链接。

配置、Wiki 内部 .belveth 资源、配对格式、Git driver 配置键和封存记录保留既有约定。许可与署名字节、已封存 Notes、记录的 JSON 和压缩日志保持不变。历史设计与验收正文保留当时记录的名称、命令、日期和限制，只修复指向已归位当前文件的链接。新的验证不改写旧证据。

本决定部分替代[统一 CLI 决定](2026-11-09-unified-knowledge-cli.zh.md)中的命名条款。固定组合、领域选择、宿主归属和历史支持义务继续由该记录及 [Legacy 包决定](2026-09-23-legacy-package.zh.md)维护。没有 Note 被完整替代、归档或删除。

## 曾考虑的替代方案

**保留品牌通用 CLI 名称：**名称更短，但无法在 BelVeth 产品中识别 Repo Seed。

**包目录继续使用 packages/cli：**能表达交互形式，但让当前单一交付产品的目录与包身份不同。以产品命名的目录将源码、资源和测试放在一起。

## 后果

已有消费方需要一起更新旧包、可执行命令和初始化子命令。新包继续交付对应源码与许可。命令测试检查 init 并拒绝退役子命令；真实安装包检查可执行入口、源码链接和宿主边界。独立工作区、接入与生命周期验收使用新绑定，保留历史。这些检查不证明 registry 发布、远端 CI、任意外部宿主兼容或 Agent 内容质量。
