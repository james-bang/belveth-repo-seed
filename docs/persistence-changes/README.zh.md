---
description: "记录 Repo Seed 配置、双语快照和冻结归档格式的兼容性变化。"
---

# 持久化格式变更

[English](README.md) | 中文

## 摘要

本目录记录影响 Repo Seed 读写已有宿主数据的变化。[持久化状态参考](../subsystems/persisted-state.zh.md)标明当前读取器与写入器。移动文档不构成格式迁移。

## 目录

- [记录格式变化](#record-a-format-change)
- [已有兼容决定](#existing-compatibility-decisions)

<a id="record-a-format-change"></a>

## 记录格式变化

仅在数据格式实际变化时新增变更记录。标明受影响文件、前序格式及所属决定。说明新读取器支持哪些旧数据、写入器输出什么，以及受影响用户如何迁移或恢复。用户需要操作时链接[升级指南](../upgrade-guide/README.zh.md)。

区分三类证据产物。变更记录描述一项兼容决定。发布比较需要两个真实标签和可复现的 schema 差异。历史格式参考需要从该版本根类型可达的完整 schema。后两类只在确有标签、schema 和消费方时维护。[共享审查规则](../../modules/writing/assets/skills/seed-maintain-docs/references/review.md#persisted-format-changes)定义其证据要求。

通过实际读取器验证受支持的旧数据，通过消费方验证新输出。明确记录不支持的情况。只读源码或测试新文件不能证明升级兼容性。决定理由归 [Agent Notes](../../.agents/notes/)，日常输出放在被忽略的产物目录。

<a id="existing-compatibility-decisions"></a>

## 已有兼容决定

已有决定保留各自的证据。本目录尚无单独的逐项变更记录。

- [双语输入归属与默认值](../../.agents/notes/implemented/architecture/2026-11-11-i18n-resource-ownership.zh.md)。
- [Notes、i18n 与冻结历史独立性](../../.agents/notes/implemented/architecture/2026-11-12-notes-i18n-independence.zh.md)。
- [归档保真规则](../../modules/notes/assets/references/notes/archiving.md)。

## 开发备注

无。
