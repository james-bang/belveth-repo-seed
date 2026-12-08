---
type: Decision
title: "稳定能力推广与宿主事实归属"
decision_status: implemented
---

[English](2026-09-18-capability-rollout.md) | 中文

## Problem

[文档套件退役决定](../simplification/2026-11-11-optional-document-bundles-retirement.zh.md)替代本记录中 Reference、Guide、Testing 和 Postmortem 的交付条款。这些条款描述原有组合；独立规则归属、宿主事实保留、显式采用及安全退出的理由仍适用于保留能力。

[Notes/i18n 解耦决定](2026-09-22-notes-i18n-decoupling.zh.md)局部替代本记录中强制双语 Notes 与保留 i18n 的要求。这些条款描述原组合；当前语言形式和退出规则由该决定维护。下文独立的生命周期、历史、归属及采用理由继续有效。

[Markdown 组合决定](2026-09-22-markdown-module-composition.zh.md)部分替代本记录的模块分类、skills 归属与接入入口。独立要求与历史证据仍在其记录范围内有效。

可选内容与开发方法的规则若要求双语工具或固定事实模板路径，就无法独立采用。接入时改写模块正文会隐藏这些依赖，复制 seed 归档清单还可能覆盖宿主历史封存。

## Decision

普通内容模块、base-docs 和开发方法只依赖公共基础。Notes 保留必需 i18n 依赖及冻结双语三件套契约。[模块清单](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Flegacy-modules.json#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/legacy-modules.json")声明归属与必需依赖；[能力检查](../../../../scripts/maintenance/verify-capabilities.ts)验证机械关系，与来源追溯及语义审查分开。

稳定模块规则、skills、模板、工具及配套材料原样复制。宿主 AGENTS 绑定实际架构、贡献说明、检查、决定归属和选定维护规则。根导航及两个范围清单属于宿主。事实模板与逐项标识的生成页分开保留，不覆盖既有事实与历史。

Notes 历史及归档清单属于宿主。新项目从空状态开始，已有项目保留其字节与封存，只有归档流程可以追加封存。Notes 所属隔离流程使用自身必需工具链，因此采用后无需迁移材料或开发方法也能运行。历史 ignore 保留入站链接及冻结验证，不引入单语 Notes 模式。

## Alternatives considered

**保留逐宿主正文适配：**会掩盖缺失义务并使升级材料分化。逐字节比较要求在模块所属文件修复缺陷。

**开发方法强制依赖 base-docs：**混淆模板与证据，强加已有项目的事实位置。明确链接真实宿主事实即可提供所需证据，无需模板包。

**接入时复制或重新生成归档清单：**可能抹掉历史身份。保留既有封存，并以可信变更前 Git 基线发现记录与清单同时变化。

## Consequences

[第二批计划](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_18-03-%E7%AC%AC%E4%BA%8C%E6%89%B9%E8%83%BD%E5%8A%9B%E6%8E%A8%E5%B9%BF%E5%AE%9E%E6%96%BD%E8%AE%A1%E5%88%92.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_18-03-第二批能力推广实施计划.md")扩展[最小组合决定](2026-09-18-minimal-capability-adoption.zh.md)，不替代其稳定材料或范围理由。[接入决定](2026-09-15-cross-language-adoption.zh.md)仅在强制组合方面被部分替代，来源独立、宿主命令保留及归属声明继续有效。写作契约和 Notes 生命周期各自保留义务。既有 seed 记录不会仅因组合扩展就满足删除或归档条件。

[总体能力决定](2026-09-17-pluggable-capabilities.zh.md)拥有已实现架构及替换、退出规则。本批接入结果不证明移除后保护保留；[生命周期记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-lifecycle%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-lifecycle/acceptance.md")拥有这项独立证据及剩余缺口。完整参考语言材料及工具依赖继续交付，没有安装器、插件运行时或配置继承。

## Verification

[接入流程](../../../../tests/acceptance/adoption/acceptance.ts)在新建和已有 Python 宿主中比较最小及完整组合的稳定文件，记录真实操作、生成页来源、预期失败和检查器禁用负对照。[语义审查](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-rollout%2Fsemantic-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-rollout/semantic-review.md")覆盖要求保留、方法、反例及保留价值判断。机械检查不能证明语义完整或任意宿主兼容；实际结果与限制由注明日期的能力推广报告维护。
