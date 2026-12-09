---
description: "按记录版本查阅来源引入证据，并查找仍有效的决定归属。"
---

# 来源引入历史

[English](README.md) | 中文

## 摘要

通过本入口查阅 BelVeth 已完成来源引入的原文、适配与验收证据。当前开发从[项目文档](../../README.zh.md)与 [CLI 契约](../../../README.zh.md)开始。[收束决定](../../../.agents/notes/implemented/process/2026-11-09-source-import-closure.zh.md)记录来源截止；[文档归属决定](../../../.agents/notes/implemented/process/2026-11-10-source-import-documentation-home.zh.md)维护当前存储。

## 目录

- [读取 Git 留档](#archive)
- [查找历史证据](#reading)
- [历史设计](#design-status)
- [文档归属](#layout)
- [保留与再次引入](#ownership)

<a id="archive"></a>

## 读取 Git 留档

来源引入链接中的提交号和路径指向本版历史中的文件。对照公开副本与历史运行的摘要时，请参阅[证据保存说明](../README.zh.md#format)。

两份保留的祖先提交标识不同快照。来源原文、补丁与分版本结果继续固定在 `511e68abda0a203c1a57ac2e425d5220eb2a220f`。历史账本、已完成设计集合与原完整导航固定在 `7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23`。查阅不需要根目录的 migration 副本。

历史链接指向本入口，其 ref 和 path 查询参数保留精确提交与原仓库路径，anchor 参数在存在原锚点时保留该锚点。链接标题提供 git show 命令。这是本地 Git 查阅约定，不依赖已发布的网页。

在包含两份提交的检出中读取一份报告和一份账本：

```sh
git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md
git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/files.json
```

将最后一版 migration 快照导出到临时目录，其中包含两份历史设计与旧导航，共 29 个文件：

```sh
archive_dir=$(mktemp -d)
git archive --output="$archive_dir/source-import.tar" 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23 migration
tar -xf "$archive_dir/source-import.tar" -C "$archive_dir"
```

更早的 891 份原文、补丁与结果文件应在 511e68a 读取，不在上述较晚快照中。浅检出需要先取得所需历史。导出不恢复日常工作区副本，工作区删减也不代表完整 Git 克隆体积同比下降。

<a id="reading"></a>

## 查找历史证据

[完整主题索引](README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2FREADME.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/README.md")保留文档方法、能力接入与退出、OpenKnowledge/CLI 交付、仓库整理四组导航。其记录路径描述对应快照。设计说明预期范围，报告说明实际结果及覆盖限制。

[逐设计核对](decision-audit.json)将 21 份退役设计对应到现行决定归属、保留取舍与证据边界。[执行记录](acceptance.zh.md)维护本次退役检查。当前理由继续保留在 [Agent Notes](../../../.agents/notes/)，包括[统一 CLI 决定](../../../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.zh.md)，不只留在 Git 历史。

<a id="design-status"></a>

## 历史设计

项目所有者确认 Repo Seed 尚未发布、没有旧用户后，工作区设计集合与两个过时提案退役。原文保留在 af8e9179fc9ab8525572757438f1696c43573d8c。当前行为归[架构](../../architecture.zh.md)、[CLI 契约](../../../README.zh.md)与活动 Notes 维护。[清理决定](../../../.agents/notes/implemented/simplification/2026-11-12-prerelease-cleanup.zh.md)记录本次范围。撤回计划不代表其未执行的真实 Agent 验收已经完成，也不引入插件或维护索引承诺。

<a id="layout"></a>

## 文档归属

本目录维护历史入口及退役证据。[历史账本](README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Ffiles.json#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/files.json")、[适配总账](README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fchanges.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/changes.md")和[已完成设计](README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed")在 Git 保留原始字节。当前项目说明归 [docs](../../README.zh.md)，交付规则和模板归 [CLI 资源](../../../modules/adoption/assets/)。

<a id="ownership"></a>

## 保留与再次引入

来源许可、NOTICE 与署名继续随交付保留。当前工具链为 Node.js 24 或更新版本；历史实验不产生旧版本支持承诺。[Notes 封存校验](../../../GUIDE.zh.md#notes-archives)继续保留可信基线及永久冻结保护。

新正式证据遵循[工程记录规则](../README.zh.md)，日常输出留在忽略的 .artifacts 目录。再次主动引入上游改动时，单独记录来源版本、许可、适配及实际验收，不刷新旧账本或重建根目录 migration。

### 2026-11-12 · agent-experience

共享的 [agent-experience Skill](../../../modules/writing/assets/skills/seed-design-agent-tools/SKILL.md) 取自 deepseek-harness 提交 `fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159` 的 `packages/preset/agent-preset/skills/agent-experience/SKILL.md`，引入时按原名将原文字节与该版本比较；现以 `seed-design-agent-tools` 交付。[NOTICE](../../../NOTICE) 收录了上游 MIT 许可和 DeepSeek 署名。[安装包验收](../../../tests/acceptance/package.ts)中，仅选择 `docs` 的宿主安装打包产物并运行 `repo-seed init`，得到的 `.agents/skills/agent-experience/SKILL.md` 与本仓库共享源文件逐字节一致。

## 开发备注

无。
