---
description: "使用和维护仓库的文档规则、写作 skills 与双语检查。"
---

# belveth-repo-seed

[English](README.md) | 中文

## 摘要

为 AI agent 协作提供基础，沉淀共享实践与长期项目知识。提供双语内容模板、Notes 生命周期、写作与开发 skills、配对合并和提示词工具。按项目需要选择模块，业务代码可以使用其他语言。

## 目录

- [开始使用](#start)
- [维护文档](#maintain-documents)
- [检查及其范围](#checks-and-scope)
- [来源与限制](#source-and-limits)
- [接入模块](#adopt-modules)
- [开发备注](#dev-note)

<a id="start"></a>

## 开始使用

使用 Node.js `^22.19.0 || >=24.0.0`、pnpm `11.7.0`，以及采用 SHA-1 对象数据库的 Git。业务代码无需使用 Node.js。在本仓库的克隆中安装锁定的工具依赖：

```sh
pnpm install --frozen-lockfile
pnpm run test:docs
```

编辑文档前，阅读 [AGENTS.md](AGENTS.md) 了解任务入口，并阅读[文档规范](docs/AGENTS.md)。安装过程只允许 esbuild 执行必要的原生转换器构建脚本。

<a id="maintain-documents"></a>

## 维护文档

阅读[配对约定](docs/i18n/README.zh.md)、[翻译规则](docs/i18n/translation-rules.zh.md)和[术语表](docs/i18n/terminology.md)。任一语言都可以先修改。最小更新另一侧，审查含义与结构后，只为确实确认过的配对写入记录：

```sh
pnpm run verify-translation-pairing --write README.md
pnpm run verify-translation-pairing README.md
pnpm run test:docs
```

对于未同步的配对，`pnpm run gen-translation-brief README.md` 会恢复最后确认的正文并展示变化上下文；配对已经同步时，该命令会失败。确认操作将精确内容保存到本仓库的 Git 数据库。两种语言的文件及 sidecar 应一起提交，使新克隆包含已确认的内容；普通 clone 不会传递仅在本地存在的快照引用。旧对象缺失时，必须从拥有它的仓库恢复，不能用当前正文代替。

日常翻译由当前工作的 agent 完成。扩展翻译 skill 需要用户显式调用，并要求 agent 运行环境支持委派。配对检查成功证明结构一致、内容与记录的哈希匹配；语义忠实必须通过审查确认。

<a id="checks-and-scope"></a>

## 检查及其范围

各命令承担不同职责。文件存在或检查通过，不能证明未经验证的能力。

| 命令 | 范围 |
|---|---|
| `pnpm run test:docs` | 链接、段落格式、配置的预算、适用的 skill 调用元数据、双语配对、迁移来源追溯、能力声明及 Notes 分类、格式和归档 |
| `pnpm run lint` | 对所有迁入及新增 TypeScript 工具进行类型检查，无需 DSH 产品构建 |
| `pnpm run test:tools` | 保留的上游解析、文件发现、链接、元数据与配对测试 |
| `pnpm run test:acceptance` | 隔离 Git 仓库中的完整流程与负例；结果写入 `.artifacts/acceptance.json` |

[Markdown 范围](scripts/markdown/markdown-scope.manifest.json)覆盖根入口、采用材料、活动 Notes 以及 seed 迁移设计与记录。[双语范围](scripts/i18n/translation-pairing.manifest.json)显式纳入普通文档与 README，跳过冻结历史并登记不配对例外。两份配置均归宿主所有；同一工具源码支持单语项目或仅选定子树双语。预算只覆盖配置的文件。调用元数据检查仅覆盖带 `agents/openai.yaml` 的 skills，不验证全部 skill 的语义。

修改非琐碎行为或决定前阅读 [Agent Note 规则](.agents/notes/README.zh.md)。`pnpm run test:acceptance:notes` 在独立 Git 仓库中验证 Notes 生命周期与冻结归档。

脚本入口、领域职责与维护方式见[脚本总览](scripts/README.zh.md)。

<a id="source-and-limits"></a>

## 来源与限制

前三批迁移采用 DSH 提交 `c291e7961a515f6d7af9304e7fd1d257929aef26`。模块 SCHEMA 另从 `27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb` 蒸馏方法，单独保留[来源证据](migration/records/schema/schema-distillation.md)。[迁移差异](migration/changes.md)记录原要求、适配、理由、能力影响和证据。逐字节保留的 `.txt` 原文和精确补丁用于追溯，不是 seed 的活动指令或项目历史。交付边界见[首版设计](migration/designs/completed/2026_09_15-03-最后一批迁移与首版验收设计.md)，实际验证与未覆盖分支见[验收记录](migration/records/first-release/final-acceptance.md)。

<a id="dev-note"></a>

<a id="adopt-modules"></a>

## 接入模块

在项目 AGENTS 中要求遵循所需模块入口 Markdown 即可选择能力，见[接入说明](adoption.zh.md)。可选模块为 [Reference](docs/reference/README.zh.md)、[Guide](docs/guide/README.zh.md)、[Testing](docs/testing/README.zh.md)、[Notes](.agents/notes/README.zh.md)、[Postmortem](docs/postmortem/README.zh.md) 与 [i18n](docs/i18n/README.zh.md)。公共基础包含全部交付 skills。这些材料是规则与模板，不是 seed 业务事实。Python 3 仅用于 seed 接入验收。运行 `pnpm run test:all` 完成 seed 自检，见 [scripts](scripts/README.zh.md)。

Reference、Guide、Testing、Postmortem、Notes 与公共 skills 无需 i18n 即可使用原样稳定材料。Notes 支持英文记录或选定的双语三件套，两者均保留生命周期与归档保护。宿主负责能力路由、实际事实及扫描配置。撤销已采用能力前，按[退出与替换流程](adoption.zh.md#exit)预检依赖及历史义务。[接入说明](adoption.zh.md)定义组合与保留规则；[首批证据](migration/records/minimal-capabilities/acceptance.md)继续只对应其记录版本。

网站、TypeScript 业务文档检查器、DSH 产品生成器和模块安装器。[最终设计](migration/designs/completed/2026_09_15-03-最后一批迁移与首版验收设计.md)与[最终验收](migration/records/first-release/final-acceptance.md)分别记录要求和实际证据。

采用的规则与方法可独立理解，目标项目不需要携带上游快照。语言切换使用相对链接。[去耦记录](migration/records/decoupling/decoupling-distillation.md)说明产品特例移除、保留方法及能力变化；[本次验收](migration/records/decoupling/decoupling-acceptance.md)记录实际验证的新建与已有项目接入路径。

## 开发备注

无。
