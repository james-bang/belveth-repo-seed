---
type: Decision
title: "来源引入文档归属"
decision_status: implemented
---

[English](2026-11-10-source-import-documentation-home.md) | 中文

## 问题

已完成来源引入在工作区证据退役后，仍留下账本、历史设计及独立的根文档入口。不核对决定就删除文档，会使理由失去归属或抹去验收义务；把所有旧计划搬入当前产品设计，又会赋予它们原本没有的现行权威。

## 决定

来源引入证据保留在固定 Git 历史中，不设置工作区入口，根目录不保留 migration。账本与 21 份已完成设计集合在 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23 保留精确字节，来源原文、补丁与报告继续固定在 511e68abda0a203c1a57ac2e425d5220eb2a220f。历史引用保留精确版本、原路径与锚点，通过 Git 对象引用查阅。普通 clone 保留两个祖先提交。

逐设计核对（`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/source-import/decision-audit.json'`）标识可复用方法、宿主归属、Notes 生命周期、语言范围、安全退出、Pack 资源及安装与测试边界的活动归属。[统一 CLI 决定](../architecture/2026-11-09-unified-knowledge-cli.zh.md)同时承接原先主要集中在插件提案中的已交付抽取取舍。详细历史映射、替代方案与结果仍可按记录版本读取，当前理由在 Notes 与交付契约维护。

[发布前清理决定](../simplification/2026-11-12-prerelease-cleanup.zh.md)将工作区中的旧设计和两个过时提案退役至 af8e917。当前行为归 README、架构、源码及活动决定维护。旧计划中的真实 Agent 验收缺口仍是历史事实，删除计划不将其标为完成。项目尚未发布，没有旧用户升级或旧版本支持义务。

本决定部分替代[证据退役](2026-11-10-migration-evidence-retirement.zh.md)、[材料整理](2026-09-17-migration-material-organization.zh.md)、[来源收束](2026-11-09-source-import-closure.zh.md)和[项目文档归属](2026-11-09-project-documentation-ownership.zh.md)中的工作区放置条款。它们仍有独立的留档访问、主题归集、署名、截止版本及项目与交付归属理由，没有记录被完整替代或满足归档条件。本批不删除或归档活动 Note；封存 Notes、路径与封存保持不变。

[发布前清理决定](../simplification/2026-11-12-prerelease-cleanup.zh.md)维护已完成计划及旧版本升级流程的移除，本记录继续保留独立的架构、宿主归属与历史理由。

## 曾考虑的替代方案

**保留根目录 migration：**可以直接读取旧计划和账本，但来源引入结束后仍有第二处文档归属。

**将整个目录搬入 docs：**减少根目录入口，却继续把旧账本与已完成计划作为维护文档，未区分现行决定和未完成义务。

**不核对有效决定就删除计划：**能更快减少文件，却可能让当前选择只在历史中保留理由，或暗示缺失验收已经完成。固定 Git 访问与明确现行归属共同保留两类证据。

## 后果

[文档分类决定](2026-12-09-project-documentation-taxonomy.zh.md)维护剩余报告资料目录的移除。工作区验收在普通克隆后验证被引用的 Git 对象。留档正文及原始结果内的历史路径继续描述对应版本。浅检出需要固定历史，较小的工作区不代表完整 clone 同比缩小。来源许可、NOTICE 与署名继续随交付保留；Notes 保留独立的可信基线与生命周期校验。再次引入来源时，随所属决定或 PR 记录来源和实际验证，不重开旧账本。

执行记录（`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/source-import/acceptance.zh.md'`）维护 PDCA、保真、留档恢复、相关检查与独立审查。已有无关工作不纳入本批。
