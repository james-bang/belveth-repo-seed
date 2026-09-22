---
description: "检查 Agent Notes，并封存不可改写的英文或双语归档。"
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

[项目入口](../../AGENTS.md)绑定安装、聚合检查、类型检查和工具测试，并保留业务命令。从仓库根目录使用以下稳定 Notes 入口：

```sh
pnpm run verify-agent-note-classification
pnpm run verify-agent-note-format
pnpm run verify-archived-agent-notes
```

将这些检查纳入宿主文档聚合命令。分类检查生命周期、类别路径与文件组合完整性；格式检查英文头部与章节。可选 i18n 检查选定配对。归档接受英文单文件或完整双语三件套，并检查元数据与封存。检查报告违规并返回非零状态，不修复记录。

审查并移动已实现 Note 后，添加归档日期。双语 Note 的两侧使用相同日期，再机械记录两侧 blob 哈希。`pnpm run verify-archived-agent-notes --write` 先验证所有既有封存，再向 [manifest.json](../../.agents/notes/archived/manifest.json)追加新条目，不覆盖被修改的封存。没有记录的类别无需占位目录；已有类别中的文件仍完整校验。普通配对确认排除归档；遵循[归档流程](../../.agents/skills/dsh-archive-agent-notes/SKILL.md)，禁止修改已封存产物。

<a id="baseline"></a>

## 归档基线

检查器读取 DSH_ARCHIVE_BASE_REF，本地默认使用已提交的 HEAD。CI 使用 pull request 目标基线 SHA 或推送前 SHA，并获取完整历史。空值、全零或不可读取的基线会失败；应建立有效的变更前提交，不能使用待检查提交本身。有效提交中尚无清单时按空初始基线处理。变化已经提交到 HEAD 时，需要更早的基线才能发现正文和清单同时篡改。

接入时保留宿主既有归档与清单字节；新项目从空清单开始，只有归档流程可以追加封存。Markdown 清单及已采用时的双语清单对冻结路径使用历史 `ignore`，不能用移除入站目标的扫描排除项替代。活动文档指向归档的链接继续检查。冻结内容的出站链接、段落格式和翻译不参与普通检查；归档是历史依据，不是当前权威。

<a id="validation"></a>

## 实现与验证

[agent-note-tree.ts](agent-note-tree.ts)维护封闭的生命周期与类别集合，分类和格式入口共用它。[archived-agent-notes.ts](archived-agent-notes.ts)维护单文件、三件套与清单验证；[verify-archived-agent-notes.ts](verify-archived-agent-notes.ts)读取文件与 Git 基线。测试放在工具旁边，公共 Markdown 与双语辅助能力留在既有模块。

使用项目绑定的类型检查和工具测试命令，再运行 `node --import tsx scripts/notes/acceptance.ts` 执行[隔离流程](acceptance.ts)。它只将已安装的 Notes 工具链和选定检查复制到自身 Git 历史，检查新克隆并验证生命周期变化和归档违规。结果写入 .artifacts/notes-acceptance.json；成功时删除临时样例，失败时保留。语义判断与机械检查分别记录，并报告未验证的远端或平台行为。

## 开发备注

无。
