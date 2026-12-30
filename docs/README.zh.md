# 文档中心

[English](README.md) | 中文

**BelVeth Repo Seed** 的文档遵循 DeepSeek Harness 的 **One Home per Fact（每个事实只有一个权威归属）** 分层体系（[docs/AGENTS.md](AGENTS.md)）。每类信息只在权威文档维护一份，其余位置通过链接引用。

## 用户文档

| 文档 | 内容说明 |
|---|---|
| [宿主仓库接入指南](cookbook/adopting-a-repo.md) | Python、Rust、Go、TypeScript 与 Monorepo 仓库的分步接入实操 |
| [CLI 与配置参考](cli-reference.md) | 全部子命令、参数、退出码、`.agents/repo-seed.yml` 配置项与 22 项内建检查 |
| [包与组合包索引](../packages/README.md) | 4 个组合包、5 个结构包与 18 个能力包的完整目录 |

## 架构与上游映射

| 文档 | 内容说明 |
|---|---|
| [系统架构](architecture.md) | 双闭环设计、三区所有权升级引擎、统一门禁编排与非破坏式 Hook/CI 接线 |
| [DSH 1:1 包映射](dsh-mapping.md) | 与 DeepSeek Harness（`a27af8b272`）指令、Skills、模板、Hook 与检查 ID 的 1:1 映射 |
| [上游追踪清单](../scripts/dsh-watchlist.yaml) | 供 `sync:dsh` 与 `verify:watchlist` 校验的上游精确清单 |

## 贡献与维护文档

| 文档 | 内容说明 |
|---|---|
| [开发指南](development.md) | 本地环境搭建、目录规范、新增能力包与单文件原生二进制构建（`build:binary`） |
| [测试与评测体系](testing.md) | 单元/端到端测试、本仓自检与异构宿主 Fresh-Agent A/B 对照（`eval:ab`） |
| [同步 DSH 上游手册](cookbook/syncing-dsh-upstream.md) | 使用 `sync:dsh` 和 `verify:watchlist` 跟进 DSH 新提交的标准步骤 |
| [Cookbook 索引](cookbook/README.md) | 全部面向任务的分步操作手册 |
| [文档规范](AGENTS.md) | 文档分层归属、写作规则与篇幅预算守门 |
