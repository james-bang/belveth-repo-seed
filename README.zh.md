---
description: "使用和维护仓库的文档规则、写作 skills 与双语检查。"
---

# belveth-repo-seed

[English](README.md) | 中文

## 摘要

为 AI agent 协作提供基础，沉淀共享实践与长期项目知识。提供双语内容模板、Notes 生命周期、写作与开发 skills、配对合并和提示词工具。按项目需要选择模块，业务代码可以使用其他语言。

可独立安装的 [BelVeth CLI](packages/cli/README.zh.md) 提供代码 Wiki 与 OKF 的 `bv seed`、`bv lint`。它需要 Node.js 24，完整工作区检查已纳入该包；已有接入文档工具仍保持各自要求。CLI 包单独采用 GPL-3.0-or-later 许可。

## 目录

- [开始使用](#start)
- [维护文档](#maintain-documents)
- [检查及其范围](#checks-and-scope)
- [来源与限制](#source-and-limits)
- [接入模块](#adopt-modules)
- [合并宿主配置](#host-configuration)
- [配置宿主检查](#host-checks)
- [验证接入](#host-validation)
- [开发备注](#dev-note)

<a id="start"></a>

## 开始使用

使用 Node.js `^22.19.0 || >=24.0.0`、pnpm `11.7.0`，以及采用 SHA-1 对象数据库的 Git。业务代码无需使用 Node.js。在本仓库的克隆中安装锁定的工具依赖：

```sh
pnpm install --frozen-lockfile
pnpm run test:docs
```

编辑文档前，阅读 [AGENTS.md](AGENTS.md) 了解任务入口，并阅读[文档规范](docs/AGENTS.md)。安装过程只允许 esbuild 执行必要的原生转换器构建脚本。要在其他项目使用选定材料，按[接入模块](#adopt-modules)操作。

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

网站、TypeScript 业务文档检查器、DSH 产品生成器和模块安装器不属于本版范围。采用的规则与方法可独立理解，目标项目无需携带上游快照。语言切换使用相对链接。[去耦记录](migration/records/decoupling/decoupling-distillation.md)说明产品特例移除、保留方法及能力变化；其[验收记录](migration/records/decoupling/decoupling-acceptance.md)记录实际验证的新建与已有项目接入路径。

<a id="adopt-modules"></a>

## 接入模块

在项目根 AGENTS 中只要求遵循所需模块入口：[Reference](docs/reference/README.zh.md)、[Guide](docs/guide/README.zh.md)、[Testing](docs/testing/README.zh.md)、[Notes](.agents/notes/README.zh.md)、[Postmortem](docs/postmortem/README.zh.md) 或 [i18n](docs/i18n/README.zh.md)。各入口按任务引导至所属规则和模板。例如：

```markdown
## 文档能力

- 编写使用指南，遵循 [Guide](docs/guide/README.md)。
- 本项目指南维护中英文，遵循 [i18n](docs/i18n/README.md)。
- 项目决定记录遵循 [Notes](.agents/notes/README.md)，并按上述 i18n 规则维护。
```

单语 Guide 只需第一项要求。其他内容模块与 Notes 也无需 i18n；双语 Notes 必须显式采用 i18n 并选择活动范围。公共基础提供全部现有 skills，但可用性和背景链接不代表采用模块或执行其方法。扩展翻译仍只允许显式调用。未使用的模块材料可以留在磁盘上。Markdown 声明不会执行接入操作，agent 按下文完成实际配置。

首次迁入时，原样复制公共基础和选定模块材料，包括其参考译文与 sidecar。材料自带的语言版本不要求宿主内容也维护双语。[模块清单](modules.json)为 seed 维护者声明交付、归属、依赖和检查，用户无需编辑它来启用模块。工具源码测试及其 fixtures 一起保留。

新项目复制 LICENSE 和 NOTICE。已有项目保留自身许可，并纳入完整 seed LICENSE 与 NOTICE，包括署名和上游许可正文。只复制 Notes 规则与工具，不复制 seed 决定记录或冻结历史。仅在尚无归档清单时初始化空清单，逐字节保留已有记录与封印。

<a id="host-configuration"></a>

### 合并宿主配置

新仓库建立 README、AGENTS、包身份、业务命令和 Git 基线。已有项目先检查并保留其入口、包身份、脚本、CI、业务测试和决定记录，在现有归属中合并导航与要求。

从 seed package.json 合并文档依赖时保留版本范围，保留宿主依赖并明确解决冲突。新的纯工具包复制 seed 锁文件；已有包重新生成并审查合并后的锁文件。tsconfig 与 Vitest 配置仅在缺失时复制；已有配置则为选定工具扩展，或使用独立命名的工具配置。保留业务 `test` 与 `lint` 命令，必要时使用 `docs:lint` 和 `docs:test:tools` 别名，并通过项目入口绑定调用方，不改写模块正文。

在 AGENTS 中将行为绑定到真实源码与接口，操作绑定到实际命令与测试，决定绑定到已有归属。链接开发方法使用的架构、贡献说明和适用检查；项目文档导航留在 README。既有位置继续有效。模板只是可选起点：生成页面时记录模板来源及核实的事实，不能用未填写模板覆盖已有归属。缺少事实时明确报告。保留已有 ADR/RFC 历史，不补造旧替代方案，也不转换其记录。

<a id="host-checks"></a>

### 配置宿主检查

在 [Markdown 清单](scripts/markdown/markdown-scope.manifest.json)中配置 `include` 与 `ignore`，覆盖采用的参考材料及实际宿主文档。链接与段落检查共享此范围；[预算清单](scripts/markdown/doc-budgets.manifest.json)另行选择常驻文档。不能缩小覆盖范围来隐藏已采用材料的错误。

采用 i18n 时，配置[配对清单](scripts/i18n/translation-pairing.manifest.json)，并从 AGENTS 链接其范围。遵循[配对约定](docs/i18n/README.zh.md)：`include` 选择英文路径及其伴随文件，`ignore` 允许在活动扫描外保留文件，`excluded` 禁止伴随文件。配对、确认、简报、合并及链接语言检查共享此范围。纳入选定双语维护的 Notes，纯英文 Notes 无需配对。既有 Notes 按其[语言流程](.agents/notes/README.zh.md#language-maintenance)转换。冻结 Notes 使用历史 `ignore`，继续运行入站链接与归档检查；不能用 `excluded` 替代。

按选定模块声明的检查组成 `test:docs`：公共基础提供链接、段落、预算和 skill 调用元数据检查，i18n 增加配对与提示词检查，Notes 增加分类、格式与归档检查。在宿主包中声明命令，并独立保留业务检查。宿主检查不纳入 `verify-migration`、`verify-capabilities` 或迁移验收。能力工具、来源、设计、报告、补丁、总账和迁移样例留在 seed。选定材料必须能脱离这些材料使用；删除必需的来源链接不是修复。

<a id="host-validation"></a>

### 验证接入

审查锁文件后运行 `pnpm install --frozen-lockfile`。依据核实的源码、命令与操作填写项目文档，并执行每项记录的流程。将交付的稳定材料与 seed 比较，确认契约未被改写。为每个新增文档目录注入断链验证覆盖，恢复后分别运行文档检查与业务测试。报告结果和证据缺口。

采用 i18n 时，遵循[维护流程](scripts/i18n/README.zh.md#workflow)和[配对合并配置](scripts/i18n/merge-setup.zh.md)。确认经过审查的内容并提交，使新克隆可以恢复。声明范围外的内容不要求双语配对。配对检查不能证明翻译忠实。

采用 Notes 时，建立真实 Git 基线，遵循[生命周期流程](scripts/notes/README.zh.md#validation)。配置 `DSH_ARCHIVE_BASE_REF`，使 CI 对照[可信变更前基线](scripts/notes/README.zh.md#baseline)检查冻结历史。接入成功不能证明能力移除后仍有保护。

完成适用的[宿主验证演练](tests/adoption/README.zh.md#host-validation)。撤销能力前遵循[退出流程](scripts/module-checks/README.zh.md#exit)，移交职责前遵循[替换流程](scripts/module-checks/README.zh.md#replace)。Seed 验收命令及其覆盖范围归[独立接入验收](tests/adoption/README.zh.md#adoption)，Python 3 仅用于这些 seed 演练。运行 `pnpm run test:all` 完成 seed 自检。[早期最小组合证据](migration/records/minimal-capabilities/acceptance.md)继续只对应其记录版本。

<a id="dev-note"></a>

## 开发备注

无。
