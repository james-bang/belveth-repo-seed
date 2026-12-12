---
type: Decision
title: "Repo Seed 的 AI 原生研发流程"
decision_status: implemented
---

[English](2026-12-12-ai-native-sdlc.md) | 中文

## 问题

贡献者可以通过 CI，新宿主中的 agent（智能体）却仍需帮助。发货项目首次试跑时，运行器验收了文件，但 12 个会话里有 5 个遇到 Git 权限问题。四个交接克隆中只有最后一个执行了两条业务命令。贡献者交接、用户任务和发布包各自需要证据。

## 决定

[维护者流程](../../../../docs/cookbook/maintainer-workflow.zh.md)将 AI（人工智能）原生研发用于本仓库。维护者设定用户目标、权限和恢复边界。agent 按可验证单元推进，留下简短检查点。实时合并、发布和回收决定由 GitHub 与仓库负责人管理。Repo Seed 继续交付可迁移的项目知识，无需托管调度器。

[Git 执行器](../../../../modules/workspace/src/git.ts)对无输入调用关闭输入管道。传入字节时使用私有文件描述符，用完清理文件。在目标沙箱里，默认管道会让有效结果伴随 `EPERM`，写入输入时还会超时。保留进程错误可以保护历史检查，核对存储的 blob 可以保护双语恢复。

[测试分层](../testing/2026-12-12-test-layers.zh.md)继续将模型调用放在日常 CI 之外。[旅程](../../../../tests/acceptance/journeys.ts)逐克隆验收。[包对照](../../../../tests/acceptance/compare-agent.ts)分别检查修复后的字节以及 agent 自行复现、复验的证据。宿主快照能发现 Git 差异中隐藏的改动。[本地报告](../simplification/2026-11-12-local-validation-artifacts.zh.md)保持私有。[CI 报告检查](../../../../tests/acceptance/check-report.ts)把各组结果绑定到对应事件和实际测试提交。

[发布工作流](../../../../.github/workflows/publish.yml)先核对主线检查和已验收的包，再由独立的特权任务核对注册表。写入成功后仍可能收到不确定的回应。确切版本与摘要决定重试时能否发布。会移动的 `latest` 标签单独检查。宿主文件需独立恢复。

## 曾考虑的替代方案

**给 CLI（命令行界面）增加管理模块。** 实时仓库权限和任务归属可以独立于安装包变化，控制权应留在宿主。

**每个 PR（Pull Request）都要求全套模型试验。** 日常改动会受额度和服务可用性影响。涉及 agent 行为时由维护者选择真实试验。

**只看一个总分。** 它会掩盖越界写入、缺失试验和未经验证的正确文件。各项结果须分开保留。

## 后果

这些检查增加 Git 读取、临时存储和显式模型试验的开销。报告标识运行时所见输入，无法证明远端分支的当前状态。评审人须重新检查实时权限和相关版本。本地演练不授予合并或发布权限。少量任务的对照无法证明普遍提效或真人可用性。

### 试点参考依据

- [OpenAI 的 harness engineering 实践](https://openai.com/index/harness-engineering/)支持短入口与可执行约束。[上下文文件对照研究](https://arxiv.org/abs/2602.11988)未发现普遍的成功率提升。[陈旧指令研究](https://arxiv.org/abs/2611.09802)说明最终成功也可能掩盖试错。指引变更需要本仓实测。
- [Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/)将任务调度放在仓库之外。[Anthropic 编译器项目](https://www.anthropic.com/research/building-c-compiler)展示了多个执行者同时修复同一故障时的冲突。本仓采用任务隔离，由一人负责集成。
- [Anthropic 评估方法](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)区分最终结果与过程记录。[Sierra 案例](https://openai.com/business/customer-stories/sierra-internal-ai-codex/)展示了并行开发后的逐场景验证。[METR 的研究更新](https://metr.org/blog/2026-02-24-uplift-update/)提醒注意选择偏差与计时偏差。本仓比较同类任务，单列人工投入。
