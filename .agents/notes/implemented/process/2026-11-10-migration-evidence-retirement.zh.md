---
type: Decision
title: "退役工作区迁移证据副本"
decision_status: implemented
---

[English](2026-11-10-migration-evidence-retirement.md) | 中文

## 问题

已完成的来源引入在工作区留下 891 份原文、适配补丁和验收材料，共 91,228,550 字节，并且需要独立哈希校验流程；当前 CLI 行为并不消费这些材料。若不固定版本和修复引用就直接删除副本，读者将失去实际查阅证据的路径。

## 决定

在提交 511e68abda0a203c1a57ac2e425d5220eb2a220f 中保留三棵目录，从当前工作区移除 migration/upstream、migration/patches 和 migration/records。[迁移入口](../../../../docs/records/source-import/README.zh.md#archive)维护本地读取、临时导出及历史链接元数据。每条历史引用保留固定提交、原仓库路径和已有的原锚点，不改写 Git 历史。

原 verify-migration 命令、实现及工作区篡改验收一同退役。当前源码开发无需引入哈希或刷新补丁，来源许可、NOTICE、署名、交付资源及当前 CLI 行为保持不变。[整仓验收](../../../../tests/acceptance/workspace.ts)将留档提交保留为真实祖先，并在普通 clone 后检查历史引用，读取原文、补丁和报告；其本地输出归 CLI 测试产物目录。

Notes 保留独立的现行封存清单、可信基线验证和生命周期验收，不改动、移动或删除任何封存 Note。[来源历史决定](2026-11-10-source-import-documentation-home.zh.md)维护 docs/records/source-import 下的历史入口，以及账本和已完成设计在 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23 的 Git 留档归属。日期、状态、历史字节与覆盖边界保留原有含义。原三棵目录继续固定在 511e68abda0a203c1a57ac2e425d5220eb2a220f。新工程证据归[项目记录](../../../../docs/records/README.zh.md)。

本决定部分替代[来源引入收束](2026-11-09-source-import-closure.zh.md)、[材料整理](2026-09-17-migration-material-organization.zh.md)和[项目文档归属](2026-11-09-project-documentation-ownership.zh.md)中的工作区证据存储与检查条款。它们的来源截止、署名、主题归集、验收边界及项目与交付归属理由仍有价值，三份 Note 均保持活动并互相链接，没有 Note 满足归档或合并条件。

## 曾考虑的替代方案

**保留冻结的工作区副本：**可以直接访问文件，但在来源引入结束后，仍需维护庞大的材料及其专属流程。

**不提供留档入口就删除材料和检查：**虽然移除文件，却破坏引用，使读者无法定位或恢复既有决定使用的证据。

**引入独立压缩包与恢复工具：**增加另一份存储表示及专用读取流程。现有 Git 历史已经提供不可变对象和标准读取、导出命令。

## 后果

当前检出移除三棵目录及其专属校验器。历史查阅要求固定提交可用，浅检出需要先取得相应历史。完整历史 clone 通过祖先关系保留档案；删除不代表 Git 克隆体积同比下降。[验收记录](../../../../docs/records/migration-retirement/acceptance.zh.md)维护 PDCA、导出全量字节比对、引用检查、保真与独立审查证据。既有无关工作不纳入提交。
