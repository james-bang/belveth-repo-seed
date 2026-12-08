---
type: Decision
title: "发布前计划与兼容清理"
decision_status: implemented
---

[English](2026-11-12-prerelease-cleanup.md) | 中文

## 问题

尚未发布、没有用户的产品维护着升级指南、退役配置探测和已完成设计。这些材料暗示项目并不存在的支持承诺，并形成当前行为的多处归属。

## 决定

当前行为归包 README、项目架构、源码、交付规则与活动决定维护。已完成设计文件及过时的 MVP/插件提案从工作区移除，原文保留在 af8e917。提案撤回；未实现的 Wiki 正文/索引及插件验收不标为完成，也不作为产品承诺继续保留。[统一 CLI 决定](../architecture/2026-11-09-unified-knowledge-cli.zh.md)保留普通组合替代插件框架的理由。

配置只读取 .agents/repo-seed-config.yml。移除旧 .belveth 与拆分清单探测、迁移诊断及旧布局搬迁演练。当前 YAML 校验、未合并索引拒绝、宿主文件保护、配对恢复及冻结历史保护保留。配置必须显式声明 `checks`。init 仅在创建配置时写入默认选择。已有代码仓库可以首次接入 Repo Seed；该能力与旧产品版本升级分别处理。

构建使用 pnpm run build，撤掉 build:cli 转发别名。内部 cli.ts 与 dist/cli.js 描述命令行界面；产品包名与用户命令分别为 @belveth/repo-seed 和 repo-seed。

本决定部分细化[根包](../architecture/2026-11-12-single-root-package.zh.md)、[产品身份](../architecture/2026-11-10-repo-seed-product-identity.zh.md)、[共享基础](../architecture/2026-11-11-document-foundation-refactor.zh.md)、[来源引入位置](../process/2026-11-10-source-import-documentation-home.zh.md)、[领域配置](../architecture/2026-11-09-domain-manifest-layout.zh.md)、[协作配置](../architecture/2026-11-10-agent-collaboration-config.zh.md)及[根协作入口](../architecture/2026-11-10-root-collaboration-entry.zh.md)决定。它们独立的包、依赖、署名、宿主归属及恢复理由继续活动。没有已实施 Note 被归档或删除；两个过时提案因适用理由已有现行决定承接，且独立拒绝记录不再具有防错价值而移除。

## 考虑过的替代方案

**保留旧版本升级说明与配置探测：**发布前没有接收方，却增加与当前输入无关的路径、诊断及测试样例。

**将已完成计划与当前架构并列保留：**可以直接阅读，但实施后会形成竞争描述。Git 保留原计划，当前架构与活动决定维护行为及理由。

## 影响

旧实验布局不再具有专门识别或迁移路径。当前配置错误仍通过消费入口明确失败。LICENSE、NOTICE、交付资源、原始工程证据、冻结 Notes 及既有快照 refs 保留原有身份。真实 Agent 行为、翻译质量和远端 CI 仍需单独验证；退役计划不提供这些问题的新证据。

## 验证

本地完整 test:all 的 8 项检查全部通过，无跳过：159 项 Node 测试、274 项领域测试、普通 clone 恢复、Notes 保护及安装包检查通过。全部 12 个接入身份与 66 个生命周期身份与清理前基线一致。保护检查保留 117 个许可、资源、原始证据及冻结文件，以及 1634 个原有快照 refs。

完整运行覆盖 af8e917 及实施改动，最后的 README 删减与本验证记录随后接受文档和点名暂存配对检查；完整运行后不改变可执行行为。证据来自本地 Linux 执行，未发起模型请求、远端 CI、推送或发布。
