---
description: "检查 Agent Notes，并封存不可改写的双语归档。"
---

# Notes 工具

[English](README.md) | 中文

## 摘要

验证提案与决定记录，追加归档封存，并发现冻结历史被改写。[Notes 规则](../../.agents/notes/README.zh.md)维护生命周期政策与语义审查要求。

## 目录

- [命令](#commands)
- [归档基线](#baseline)
- [实现与验证](#validation)

<a id="commands"></a>

## 命令

完成[安装](../../README.zh.md#start)后，从仓库根目录运行：

```sh
pnpm run verify-agent-note-classification
pnpm run verify-agent-note-format
pnpm run verify-archived-agent-notes
```

这些检查纳入 `pnpm run test:docs`。分类检查生命周期与类别路径；格式检查英文头部与章节，i18n 检查另一侧。归档检查三件套、元数据与封存。检查报告违规并返回非零状态，不修复记录。

审查并移动已实现三件套后，添加相同归档日期并机械记录两侧 blob 哈希。`pnpm run verify-archived-agent-notes --write` 先验证所有既有封存，再向 [manifest.json](../../.agents/notes/archived/manifest.json)追加新条目，不覆盖被修改的封存。没有记录的类别无需占位目录；已有类别中的文件仍完整校验。普通配对确认排除归档；遵循[归档流程](../../.agents/skills/dsh-archive-agent-notes/SKILL.md)，禁止修改已封存三件套。

<a id="baseline"></a>

## 归档基线

检查器读取 DSH_ARCHIVE_BASE_REF，本地默认使用已提交的 HEAD。CI 使用 pull request 目标基线 SHA 或推送前 SHA，并获取完整历史。空值、全零或不可读取的基线会失败；应建立有效的变更前提交，不能使用待检查提交本身。有效提交中尚无清单时按空初始基线处理。变化已经提交到 HEAD 时，需要更早的基线才能发现正文和清单同时篡改。

活动文档指向归档的链接继续检查。冻结内容的出站链接、段落格式和翻译不参与普通检查；归档是历史依据，不是当前权威。

<a id="validation"></a>

## 实现与验证

[agent-note-tree.ts](agent-note-tree.ts)维护封闭的生命周期与类别集合，分类和格式入口共用它。[archived-agent-notes.ts](archived-agent-notes.ts)维护三件套与清单验证；[verify-archived-agent-notes.ts](verify-archived-agent-notes.ts)读取文件与 Git 基线。测试放在工具旁边，公共 Markdown 与双语辅助能力留在既有模块。

运行 `pnpm run lint` 和 `pnpm run test:tools` 检查类型与工具测试，再运行 `pnpm run test:acceptance:notes` 执行[隔离流程](acceptance.ts)。它建立自身 Git 历史、检查新克隆、验证生命周期变化和归档违规，将结果写入 .artifacts/notes-acceptance.json。成功时删除临时样例，失败时保留。[迁移证据](../../migration/records/notes/notes-acceptance.md)区分语义审查、本地验证及未验证的远端或平台行为。

## 开发备注

无。
