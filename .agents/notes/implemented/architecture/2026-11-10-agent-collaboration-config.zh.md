---
type: Decision
title: "项目协作入口与配置归属"
decision_status: implemented
---

[English](2026-11-10-agent-collaboration-config.md) | 中文

## 问题

人与 Agent 需要找到当前任务的方法与检查，无须先理解多个工具品牌目录。项目指令、采用的 Skills、决定记录和 CLI 配置各有归属。配置搬迁必须保留宿主设置，避免把已有宿主静默当作新项目。

## 决定

[根入口决定](2026-11-10-root-collaboration-entry.zh.md)替代本记录中单独设置 .agents/README 导航的选择。[根 AGENTS.md](../../../../AGENTS.md)统一维护全局指令、任务方法与检查要求。Skills 保留在 .agents/skills，实际决定与冻结历史保留在 .agents/notes，项目说明继续归 docs。配置归 .agents/repo-seed-config.yml：根字段选择能力与 Wiki 内容，docs 分区保存 Markdown 范围与预算，i18n 分区保存双语范围。这些设置由 CLI 解释，不是所有 Agent 通用的配置格式。

根实例配置本仓库，[CLI assets](../../../../modules/adoption/assets)维护交付模板。可选 Notes、i18n 规则与共享方法继续按原有能力选择交付，seed 不生成单独的协作 README。仅选择 Wiki 时不交付 Skills、Notes 或共享文档规则。seed 保留已有导航与配置。[根指令合入决定](2026-11-13-root-agent-entry.zh.md)允许首次创建根文件或有边界地追加，保留原有字节；匹配入口保持不变，差异要求审阅，显式 --no-agent-entry 保留按[接入流程](../../../../docs/user/README.zh.md#configuration-layout)手工接入。

配置只读取 .agents/repo-seed-config.yml，不探测旧实验布局，也不提供迁移诊断。Wiki 内部的 .belveth 契约与模板，以及根 .belvethignore 保留当前路径。宿主文件、显式配置和 Git 状态仍受初始化与只读检查的写入范围约束。

配置归位保留内容路径相对项目根的语义、文档 sidecar、Git 确认对象与恢复、合并驱动注册、许可署名及冻结 Notes。暂存配对与 Git 合并从其选定仓库平面读取新清单。导航更新需要双语审查，仅移动清单不要求重新确认整个文档范围。

本决定部分替代[领域清单](2026-11-09-domain-manifest-layout.zh.md)的根目录归属选择。该记录继续维护独立领域格式、唯一配置归属和历史保留理由。统一 CLI、包边界与文档归属决定仍有独立价值。没有 Note 被归档或删除。

[发布前清理](../simplification/2026-11-12-prerelease-cleanup.zh.md)移除旧布局探测与升级义务，独立的配置归属与历史保护理由继续适用。

## 曾考虑的替代方案

**保留根 .belveth：**保留路径，却让用户额外理解一个协作配置归属。

**使用 .agents/belveth：**标明实现归属，但按职责命名的 config 目录已经足够，品牌层级没有必要。

**设置直接与方法和记录并列：**缩短路径，却容易让文档设置与项目正文混淆。config 目录集中机器读取的设置，保留已有领域清单。

**同时读取两个根目录，或在旧配置旁生成默认值：**引入优先级，可能忽略自定义范围。唯一的显式配置路径确保活动配置明确。

## 后果

用户通过根指令查找方法、决定与设置。目录归位不会激活方法、采用可选能力、注册 Git 设置、生成知识或证明事实准确。验收记录（`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/agent-config-layout/acceptance.zh.md'`）维护 PDCA、实际检查、保留证据与验证边界。

## 当前配置归属

[文档基础决定](2026-11-11-document-foundation-refactor.zh.md)替代本记录的配置目录与独立文件条款：运行值归 .agents/repo-seed-config.yml，docs/i18n 分区分别校验。宿主归属、内容相对路径与冻结历史义务继续适用，本记录保留这些边界的理由。
