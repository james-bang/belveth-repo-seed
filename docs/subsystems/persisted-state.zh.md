---
description: "定位 Repo Seed 宿主状态的读取器、写入器和保真义务。"
---

# 持久化状态

[English](persisted-state.md) | 中文

## 摘要

查找宿主项目中各类保留状态的负责组件。配置选择行为，双语记录标识已审查文本，归档封印保护冻结 Notes。解析器定义格式，对应参考维护操作与恢复规则。

## 目录

- [配置](#configuration)
- [双语记录与快照](#bilingual-records-and-snapshots)
- [冻结 Notes](#frozen-notes)

<a id="configuration"></a>

## 配置

宿主配置位于 `.agents/repo-seed-config.yml`，内容是 YAML 映射。Workspace 读取文件，各模块校验自己的字段，Adoption 仅在文件缺失时创建它。文件没有顶层格式版本字段。[读取器](../../modules/workspace/src/config.ts) · [模块定义](../../modules/module.ts) · [配置参考](../user/README.zh.md#configure-checks)

<a id="bilingual-records-and-snapshots"></a>

## 双语记录与快照

活动配对由英文 Markdown、简体中文 Markdown 和同目录 `.i18n.yaml` 文件组成。一致性记录把两份文档的文件名映射到已确认的 Git blob 哈希。解析器目前要求每个哈希为 40 个小写十六进制字符，没有独立版本字段。[记录解析器](../../modules/formats/src/translation-pairing-record.ts)

确认会将已审查的确切字节存入 Git，并在 `refs/dsh/translation-pairing/snapshots/` 下保留快照引用。虽然命令名为 `repo-seed`，该引用命名空间仍是持久化状态。普通克隆中即使没有这些本地引用，已提交的文档内容也可用于恢复。[快照写入器](../../modules/i18n/src/translation-pairing-git.ts) · [恢复约定](../../modules/i18n/assets/references/i18n/maintenance.zh.md)

<a id="frozen-notes"></a>

## 冻结 Notes

归档清单位于 `.agents/notes/archived/manifest.json`，包含 `version: 1` 和 `files` 映射。键为相对归档根目录的产物路径，值为 `sha256:` 加 64 个小写十六进制字符。解析器拒绝不支持的版本及额外字段。[清单解析器](../../modules/notes/src/archived-agent-notes.ts)

验证通过可信改动前 Git 基线保护已有路径、内容哈希和附件成员。封存只追加新产物，不能批准修改已经冻结的内容。[归档验证器](../../modules/notes/src/verify-archived-agent-notes.ts) · [生命周期规则](../../modules/notes/assets/references/notes/README.zh.md)

这些格式的变化需要[兼容证据](../persistence-changes/README.zh.md)。本参考不新增格式或迁移。

## 开发备注

无。
