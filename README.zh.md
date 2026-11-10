---
description: "开发统一的 BelVeth CLI，建设项目知识并维护文档。"
---

# belveth-repo-seed

[English](README.md) | 中文

## 摘要

[BelVeth CLI](packages/cli/README.zh.md) 通过 `bv` 提供 Wiki 初始化、文档检查、Notes 和双语维护。宿主拥有正文、配置和 Git 历史。其他语言的项目可以独立安装工具包，无须采用整个工作区。

## 目录

- [接入 CLI](#adopt-modules)
- [开发本仓库](#start)
- [维护文档](#maintain-documents)
- [检查与范围](#checks-and-scope)
- [来源与边界](#source-and-limits)

<a id="adopt-modules"></a>

## 接入 CLI

构建本地 tarball，并按[包内说明](packages/cli/README.zh.md#adopt-modules)接入。新项目采用固定组合；已有项目选择内置检查并手动合并规则。Reference、Guide、Testing 和 Postmortem 仍是可选资源。安装工具不会配置 Git 或合并根指令。

<a id="start"></a>

## 开发本仓库

使用 Node.js 24 和 pnpm 11.7.0：

```sh
pnpm install --frozen-lockfile
pnpm run build:cli
pnpm run test:docs
```

[AGENTS.md](AGENTS.md) 维护仓库规则。[协作入口](.agents/README.zh.md)按任务连接方法、决定与设置。依赖安装只启用 esbuild 的原生转换器构建脚本。

<a id="maintain-documents"></a>

## 维护文档

规则在 `packages/cli/assets` 编辑，工具在 `packages/cli/src` 编辑。根指令直接链接包内资源。项目当前架构和产品设计见[项目文档](docs/README.zh.md)。`docs/` 项目正文与 `packages/cli/assets/` 交付规则分别维护。配对清单显式指定包内术语，提示词检查显式选择包内资源。根 Skills 和 Notes 规则是采用副本，源文件变化后手动审查并同步。实际 Notes 与冻结归档保留根目录归属。遵循 [i18n](packages/cli/assets/docs/i18n/README.zh.md)，只确认已审查配对：

```sh
pnpm exec bv i18n confirm README.md
pnpm exec bv i18n check README.md
pnpm run test:docs
```

语言文件与 sidecar 一起提交，使普通 clone 可以恢复已确认的 Git 对象。哈希检查不证明译文忠实。冻结 Notes 保持不变；来源引入证据保留在下述 Git 留档中。

<a id="checks-and-scope"></a>

## 检查与范围

| 命令 | 职责 |
|---|---|
| `pnpm run build:cli` | 构建可执行文件 |
| `pnpm run test:docs` | 一次聚合 lint、翻译提示词和交付资源 |
| `pnpm run lint` | 仓库与包类型检查 |
| `pnpm run test:tools` | Wiki、公共文档、Notes 和 i18n 回归测试 |
| `pnpm run test:acceptance:workspace` | 独立仓库及普通 clone 恢复 |
| `pnpm run test:acceptance:notes` | 纯英文和双语 Notes 生命周期 |
| `pnpm run test:acceptance:adoption` | 独立宿主接入、业务任务和安全退出 |
| `pnpm run test:acceptance:host-package` | 安装后聚合、宿主边界及专项操作 |
| `pnpm run test:acceptance:wiki-package` | 安装后 Wiki 契约、Schema、路径与文件保护 |
| `pnpm run test:all` | 全部必需的本地检查 |

本仓库[配置](.agents/config/config.yml)选择 `docs`、`notes` 和 `i18n`。[Markdown 范围](.agents/config/docs/markdown-scope.manifest.json)和[配对范围](.agents/config/i18n/translation-pairing.manifest.json)分别归 `.agents/config/docs/` 与 `.agents/config/i18n/`；已有宿主见[配置迁移](packages/cli/README.zh.md#configuration-layout)。CI 提供可信的变更前 `DSH_ARCHIVE_BASE_REF`；`bv lint --base <commit>` 可覆盖它。撤销检查时，[退出预检](scripts/maintenance/README.zh.md#exit)保护保留内容和历史。业务验收由宿主负责。

<a id="source-and-limits"></a>

## 来源与边界

[迁移材料](docs/records/source-import/README.zh.md)保留来源与分版本证据。[Legacy 整合记录](docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md")记录迁移和旧版支持边界。CLI 保留 OpenKnowledge GPL-3.0-or-later 与 DSH MIT 声明。不据此声称已发布、已运行远程 CI 或支持未经验证的平台。完整 Wiki 正文及维护索引仍是独立 MVP 工作。

## 开发备注

无。
