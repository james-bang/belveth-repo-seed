---
description: "开发 BelVeth CLI 与可独立安装的旧文档工具。"
---

# belveth-repo-seed

[English](README.md) | 中文

## 摘要

使用可独立安装的工具建设和维护项目知识与文档实践。本工作区维护 [BelVeth CLI](packages/cli/README.zh.md)、[legacy](packages/legacy/README.zh.md) 及面向 AI Agent 协作的可复用规则。各包维护自己的安装约定和许可。

## 目录

- [选择工具](#adopt-modules)
- [开发本仓库](#start)
- [维护文档](#maintain-documents)
- [检查与范围](#checks-and-scope)
- [来源与边界](#source-and-limits)
- [开发备注](#dev-note)

<a id="adopt-modules"></a>

## 选择工具

| 需求 | 包 | 采用方式 |
|---|---|---|
| 初始化代码 Wiki 并检查 OKF 知识 | [BelVeth CLI](packages/cli/README.zh.md) | 安装包，使用 `bv seed` 和 `bv lint` |
| 检查 Markdown、双语配对和 Agent Notes，采用文档规则与模板 | [legacy](packages/legacy/README.zh.md) | 安装 `bv-legacy`，手动复制和合并选定材料 |

采用项目可以使用其他编程语言；使用工具包不要求接入整个工作区。CLI 运行独立于 legacy。两个包当前通过本地构建的 tarball 安装。具体安装和使用见各包入口；模块选择、配置及 Git 流程见 [legacy 手动接入](packages/legacy/README.zh.md#adopt-modules)。安装 legacy 不会自动配置宿主规则或 Git。

<a id="start"></a>

## 开发本仓库

完整工作区需要 Node.js 24 和 pnpm `11.7.0`。安装锁定依赖并构建 legacy 后，再使用仓库文档命令：

```sh
pnpm install --frozen-lockfile
pnpm run build:legacy
pnpm run test:docs
```

阅读 [AGENTS.md](AGENTS.md) 了解采用规则和任务路由。依赖安装仅启用 esbuild 的原生转换器构建脚本。

<a id="maintain-documents"></a>

## 维护文档

在 `packages/legacy` 编辑可复用的 legacy 规则，其 `materials/` 与 `dist/` 是构建产物。根 `docs/` 指向构建材料，供本仓库自身采用，因此这些规则及其双语历史在包内源文件上维护。根 Skills 和 Notes 规则是手动同步的材料副本。根 README、CLI 文档和实际仓库 Notes 在各自位置维护；冻结归档保留在根目录。按 [i18n](packages/legacy/docs/i18n/README.zh.md)维护声明的双语范围，仅确认已审查配对：

```sh
pnpm run verify-translation-pairing --write README.md
pnpm run verify-translation-pairing README.md
pnpm run test:docs
```

将审查后的两种语言文件与 sidecar 一起提交，让新 clone 可以恢复确认的 Git 对象。配对检查验证结构和记录哈希，人工或 Agent 审查判断含义是否忠实。冻结记录与原始历史证据不属于改写对象。

<a id="checks-and-scope"></a>

## 检查与范围

| 命令 | 职责 |
|---|---|
| `pnpm run build:cli` | 构建 CLI 可执行产物 |
| `pnpm run build:legacy` | 构建 legacy 可执行产物和手动接入材料 |
| `pnpm run test:docs` | 文档、双语状态、Notes、追溯和包能力声明 |
| `pnpm run lint` | 仓库维护代码与两个包的类型检查 |
| `pnpm run test:tools` | Legacy 工具测试及 CLI 构建与测试 |
| `pnpm run test:acceptance` | 隔离仓库维护与失败场景 |
| `pnpm run test:acceptance:notes` | 已安装 legacy 的 Notes 生命周期与冻结历史检查 |
| `pnpm run test:acceptance:adoption` | 独立包安装、手动接入与生命周期演练 |
| `pnpm run test:acceptance:package` | 在工作区外安装并验证 legacy tarball |
| `pnpm run test:all` | 完整本地工作区验证 |

[Markdown 范围](.belveth/legacy/markdown-scope.manifest.json)与[双语范围](.belveth/legacy/translation-pairing.manifest.json)属于本仓库。包验证不能证明任意宿主兼容、远端 CI 或未测平台可用，业务检查仍由宿主维护。

<a id="source-and-limits"></a>

## 来源与边界

[迁移材料](migration/README.zh.md)保存两个包的设计、上游快照、精确补丁与版本化证据。[Legacy 打包设计](migration/designs/completed/2026_09_23-03-Legacy独立包与手动接入设计.md)定义其交付边界。历史结果只适用于记录的版本。Legacy 保留 MIT 归属，CLI 独立采用 GPL-3.0-or-later。本工作区不会自动发布包。

<a id="dev-note"></a>

## 开发备注

无。
