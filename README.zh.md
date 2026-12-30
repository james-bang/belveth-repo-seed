<div align="center">

# BelVeth Repo Seed

[English](README.md) | 中文

**把 DeepSeek Harness 经过验证的 AI-Native 仓库工程体系，零侵入迁移到任意代码仓。**

[![版本](https://img.shields.io/badge/version-0.2.0--alpha.0-d74027)](package.json)
[![许可: MIT](https://img.shields.io/badge/license-MIT-12435d)](LICENSE)
[![运行时](https://img.shields.io/badge/runtime-Node%2024%2B%20%7C%20单文件原生二进制-147870)](docs/cli-reference.md)
[![DSH 基线](https://img.shields.io/badge/DSH%20baseline-a27af8b272-2f5d50)](scripts/dsh-watchlist.yaml)

![水墨山谷里，一颗系着红围巾的嫩芽种子沿着红线，在两本翻开的书卷之间前行。](assets/repo-seed-first-run.png)

[快速开始](#快速开始) · [工作原理](#工作原理) · [组合包与能力包](#组合包与能力包) · [CLI 命令](#cli-命令) · [文档中心](docs/README.zh.md)

</div>

---

**BelVeth Repo Seed** 将 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（`dsh`）中可复用的 Repository Harness 去掉产品专有耦合，按 DSH 原生两层包规范拆分为 **18 个可独立启用的能力包** 与 **4 个可叠加组合包**。

它同时解决两件事：

1. **跨语言无侵入迁移**：适用于 **Python、Rust、Go、TypeScript、C++** 仓库（单包或 Monorepo），不往宿主仓库塞 `package.json`、`node_modules` 或 DSH 专属脚本，沿用宿主自己的命令、ADR 目录和测试工具。
2. **持续同步 DSH 上游实践**：通过 [`scripts/dsh-watchlist.yaml`](scripts/dsh-watchlist.yaml) 和 `sync:dsh` 精确追踪 DSH 的指令、Skill、写作模板、检查 ID、Hook 阶段与工作流演进，不锁定下游输出哈希。

## 为什么用 Repo Seed？

每一次新开的 Agent 会话都从零开始：容易忘掉历史架构取舍、把 `AGENTS.md` 写胖成万字长文、改完代码只跑 mock 不验真实入口，或者直接覆盖团队原有规范。Repo Seed 把工程经验沉淀为可发现、可执行、可升级的仓库设施：

- **上下文渐进式披露**：根 `AGENTS.md` 只保留极短命令与目录索引槽位，按任务按需加载 `.agents/skills/seed-*/SKILL.md` 与 `.agents/local/*.md`，并由中英文兼容的 `doc-budgets` 守门。
- **三区无冲突升级**：托管 Skills 可随上游安全升级，宿主手写规则与 `AGENTS.md` 槽外正文永远不会被覆盖。
- **机械化自动约束**：内建 22 项跨栈检查（`repo-seed lint`）、按变更范围编排宿主测试的统一门禁（`repo-seed gates`）以及非破坏式 Hook/CI 接线（`repo-seed wire`）。

## 快速开始

安装一次 CLI（需要 Node.js 24+，或通过 `pnpm run build:binary` 构建零 Node 单文件原生二进制）：

```sh
npm install -g @belveth/repo-seed@next
```

在任意 Git 仓库根目录运行：

```sh
# 1. 预览 init 计划写入的文件与 AGENTS.md 槽位（不落盘）
repo-seed init --dry-run

# 2. 探测宿主技术栈与命令，安装默认组合 bundle/default
repo-seed init

# 3. 执行文档断链、篇幅预算、源码文档引用、Skill 元数据与笔记检查
repo-seed lint

# 4. 一条命令串联内建检查与宿主原生 lint / 单测
repo-seed gates --mode fast

# 5. 非破坏式接入 Git Hooks（lefthook / pre-commit）与 GitHub Actions CI
repo-seed wire
```

按项目阶段随时叠加组合包：

```sh
repo-seed add bundle/monorepo
repo-seed add bundle/web
repo-seed add bundle/oss-release
```

## 工作原理

Repo Seed 写入宿主的每个文件严格归属 **三个所有权分区**，并由 `.agents/repo-seed.lock.json` 追踪基线哈希：

```mermaid
flowchart LR
  DSH["DeepSeek Harness<br/>上游基线 a27af8b272"] -->|sync:dsh + watchlist| Seed["BelVeth Repo Seed<br/>18 能力包 · 4 组合包"]
  Seed -->|init / add / upgrade| M["Managed 托管区<br/>.agents/skills/seed-*<br/>未改动自动升级，改动则报冲突"]
  Seed -->|仅更新标记槽内| S["Slotted 槽位区<br/>AGENTS.md<br/>宿主原有正文永远不动"]
  Seed -->|仅首次生成| H["Host-Owned 宿主自有区<br/>.agents/repo-seed.yml · .agents/local/*<br/>升级永不覆盖"]
```

| 分区 | 包含文件 | 升级策略 |
|---|---|---|
| **Managed（托管区）** | `.agents/skills/seed-*/SKILL.md`、标准写作模板 | 本地未改动时自动升级；若被手动修改则报 `conflict` 停下，绝不静默覆盖 |
| **Slotted（槽位区）** | `AGENTS.md` 中的 `<!-- repo-seed:entry:start -->` 标记块 | 仅刷新标记块内的索引槽；槽位外宿主手写内容原样保留 |
| **Host-Owned（宿主自有区）** | `.agents/repo-seed.yml`、`.agents/local/*.md`、`.agents/notes/` | 首次初始化按宿主技术栈生成起始模板，`upgrade` 永不覆盖 |

复用宿主已有设施：若仓库已有 `docs/adr/`，自动复用而不再新建 `.agents/notes/`；若已有 `lefthook.yml` 或 `.pre-commit-config.yaml`，`repo-seed wire` 原地无损合并，保留宿主钩子、注释和 YAML 锚点。

## 组合包与能力包

目录结构严格对齐 DSH 的两层纯容器规范 `packages/<group>/<pkg>/`（[全部包索引](packages/README.md) · [DSH 1:1 映射表](docs/dsh-mapping.md)）：

| 组合包 | 激活的能力包 | 适用仓库 |
|---|---|---|
| `bundle/default` | `instructions/root`、`docs/conventions`、`memory/notes`、`engineering/guidelines`、`engineering/review`、`verification/gates` | 任意软件仓库（`repo-seed init` 默认安装） |
| `bundle/monorepo` | `monorepo/workspace` | 多包工作区与按子系统组织的大型仓库 |
| `bundle/web` | `ui/client-ux`、`verification/snapshots` | Web 前端与桌面客户端项目 |
| `bundle/oss-release` | `collaboration/github`、`release/packaging`、`docs/conventions`（开启 `public_content`） | 开源库、CLI 与对外发包项目 |

**7 个可独立按需启用的能力包**（`repo-seed add <group>/<pkg>`）：
`memory/postmortem` · `engineering/agent-tools` · `engineering/persistence` · `verification/benchmarks` · `docs/i18n` · `docs/site` · `release/vendor`

全部 19 个可迁移 Skills 均保留 DSH 原名后缀并统一加 `seed-` 前缀（如 `seed-code-review`、`seed-pre-push-checks`、`seed-doc-writing`、`seed-trim-cot-leakage`、`seed-archive-agent-notes`、`seed-agent-experience`）。

## CLI 命令

| 命令 | 用途 |
|---|---|
| `repo-seed init` | 探测宿主技术栈与命令，安装选定组合包或能力包（`--bundle`、`--packages`、`--dry-run`） |
| `repo-seed add <target>` | 向已初始化仓库叠加组合包（`bundle/web`）或单包（`docs/i18n`） |
| `repo-seed upgrade` | 安全升级托管 Skills 与 `AGENTS.md` 索引槽，不覆写宿主自有规则（`--advise`、`--dry-run`） |
| `repo-seed lint [path]` | 运行当前启用包的内建仓库检查（`--base`、`--cached`、`--check <ids>`、`--json`） |
| `repo-seed gates` | 串联内建检查与宿主 `lint`、`test_unit`、`verify_entry`（`--mode fast\|ci\|full`、`--base`、`--auto-base`） |
| `repo-seed wire [target]` | 非破坏式接线 `lefthook`、`pre-commit` 与 GitHub Actions CI（`hooks\|ci\|all`、`--dry-run`） |
| `repo-seed change-scope` | 输出精确 Git 变更范围 JSON（含 `--no-renames` 已提交、暂存、未暂存与未跟踪层） |
| `repo-seed doctor` | 诊断未配置宿主命令、缺失产物、托管区漂移与悬空软链 |

完整参数与 `.agents/repo-seed.yml` 配置参考见 [docs/cli-reference.md](docs/cli-reference.md)。

## 文档中心

文档体系参照 DeepSeek Harness 的 **One Home per Fact（每个事实只有一个权威归属）** 分层标准组织（[docs/AGENTS.md](docs/AGENTS.md)）：

- [文档导航中心](docs/README.zh.md)（[English](docs/README.md)）
- [架构设计](docs/architecture.md) — 双闭环设计、三区升级引擎与 18 包分层架构
- [CLI 与配置参考](docs/cli-reference.md) — 全部命令参数、退出码与 `.agents/repo-seed.yml` 说明
- [操作手册（Cookbook）](docs/cookbook/README.md) — [接入宿主仓库](docs/cookbook/adopting-a-repo.md) 与 [同步 DSH 上游](docs/cookbook/syncing-dsh-upstream.md)
- [开发指南](docs/development.md) — 本地开发、新增能力包、运行上游同步与构建单文件二进制
- [测试与评测](docs/testing.md) — 单测/端到端测试体系与异构宿主 Fresh-Agent A/B 对照（`eval:ab`）
- [DSH 1:1 包映射](docs/dsh-mapping.md) — 与 DeepSeek Harness（`a27af8b272`）的完整逐项映射
- [AGENTS.md](AGENTS.md) — 本仓 Agent 常驻指令

## 许可证与署名

本项目采用纯 [MIT](LICENSE) 许可协议。DeepSeek Harness 上游 MIT 署名保留于 [NOTICE](NOTICE)。

> 旧版 v0.1（`@belveth/repo-seed@0.1.2`）完整保留在 `legacy/v0.1` 分支。
