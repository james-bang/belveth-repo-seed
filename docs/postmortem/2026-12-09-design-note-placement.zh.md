---
description: "解释可移植接入决定为何出现在 docs/designs，以及仓库如何防止重现。"
---

# 设计决定写到 Agent Notes 之外

[English](2026-12-09-design-note-placement.md) | 中文

## 影响

2026-12-09，可移植接入设计出现在 `docs/designs/` 下，而当前决定理由应归 `.agents/notes/`。该路径下的文档没有接受 Notes 元数据和生命周期检查。确认的问题是文档归属错误，没有报告运行时故障。

## 证据与原因

在版本 `b226470` 中，根 `AGENTS.md` 把产品设计归到 `docs/`，而 `docs/AGENTS.md` 把当前理由归到根 Agent Notes。可移植接入设计因此作为普通文档提交。通用 Markdown 和双语检查可以验证它，但因文件位于 Notes 目录之外，不会检查 Notes 生命周期。

根因是相互冲突的放置指令，加上仓库缺少拒绝 `docs/designs/` 的检查。因此，有效 Markdown 即使放错维护位置，也能通过所选格式检查。

## 修复与预防

提交 `8c098e1` 把决定放入[已实施架构 Notes](../../.agents/notes/implemented/architecture/2026-12-09-portable-adoption.zh.md)，整理为 Notes 格式，修复引用并删除 `docs/designs/`。根指令现将提案和决定理由归入 Agent Notes。

[仓库资源检查](../../scripts/maintenance/verify-resources.ts)拒绝 `docs/designs/` 存在，包括空目录。[文档总检查](../../CONTRIBUTING.zh.md#checks-and-scope)执行这项检查。该规则保护本仓库的归属决定，不判断每段 Markdown 的含义，也不强制采用方使用同一目录结构。

## 验证边界

修复时记录了文档、类型和工具检查通过，并分别在禁止目录存在和删除后验证目录检查。当前源码及保留的 Git 版本支持本报告描述的归属和约束。报告不声称机械检查通过即可证明编辑准确性，也不声称能识别所有放错位置的理由。
