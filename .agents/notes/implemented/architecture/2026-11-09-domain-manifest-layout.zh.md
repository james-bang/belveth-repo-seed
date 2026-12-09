---
type: Decision
title: "按领域归属的宿主维护清单"
decision_status: implemented
---

[English](2026-11-09-domain-manifest-layout.md) | 中文

## 问题

已退役的包名仍作为当前文档和双语配置的位置。宿主会自定义这些清单，确认恢复与 Git 合并也读取其中的范围。仅重命名目录而不更新读取方、不保护宿主原配置，会引入超出表面范围的行为变化。

## 决定

Markdown 扫描范围与文档预算归 .agents/repo-seed-config.yml 的 docs 分区；双语范围归 i18n 分区，各自保留独立校验。根实例配置本仓库；[CLI 资源](../../../../modules/adoption/assets)维护宿主模板的唯一可编辑源。初始化、验证、简报、暂存检查及配对合并从所选工作树或索引读取统一配置。

[接入流程](../../../../docs/guide.zh.md#configuration-layout)绑定当前配置与规则。初始化保留已有配置原文，只读取唯一配置路径，不探测旧布局。仅选择 Wiki 的初始化交付配置、共享契约与 Pack，不交付共享文档材料。

配置归位不改变内容路径相对项目根的语义、文档 sidecar、Git 确认对象、快照 refs、归档格式或冻结 Notes。普通 clone 通过相同历史恢复已提交的确认正文。[来源引入收束](../process/2026-11-09-source-import-closure.zh.md)继续冻结迁移账本、原文、补丁与登记证据；历史路径保留为对应版本的观察。非冻结历史 Markdown 只修复必要导航。

本决定部分替代[统一 CLI](2026-11-09-unified-knowledge-cli.zh.md)与 [Legacy 包](2026-09-23-legacy-package.zh.md)决定中的路径沿用条款。其固定领域选择、安装工具边界、宿主归属、显式 Git 注册与历史保留理由继续有用，保持活动；没有 Note 被归档或删除。

[发布前清理](../simplification/2026-11-12-prerelease-cleanup.zh.md)移除旧布局探测与升级义务，独立的配置归属与历史保护理由继续适用。

## 曾考虑的替代方案

**保留包名目录：**避免宿主搬迁，却让当前领域配置继续以已退役实现命名。

**同时读取两处，或在旧文件旁自动生成新默认值：**产生优先级歧义，可能掩盖宿主自定义范围。要求显式移动，并在写入前拒绝旧输入。

**把全部清单并入 config.yml：**扩大顶层 Schema，使独立维护的领域语义耦合。目录归位无需新增配置抽象。

[协作配置决定](2026-11-10-agent-collaboration-config.zh.md)只替代本记录的根目录归属选择。领域划分、独立分区格式与历史保留仍然有效。

## 后果

当前路径直接说明职责。宿主设置与正文保留自身归属，资源目标冲突需要显式合并。仅移动路径不授权确认翻译、修改归档或注册 Git driver。[执行记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdomain-manifest-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/domain-manifest-layout/acceptance.md")维护 PDCA、独立审查与实际验证边界。

## 当前配置归属

[文档基础决定](2026-11-11-document-foundation-refactor.zh.md)替代本记录的配置目录与独立文件条款：运行值归 .agents/repo-seed-config.yml，docs/i18n 分区分别校验。宿主归属、内容相对路径与冻结历史义务继续适用，本记录保留这些边界的理由。
