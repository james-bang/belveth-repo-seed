---
description: "开发 BelVeth Repo Seed，为仓库接入协作规则并维护项目知识。"
---

# BelVeth Repo Seed

[English](README.md) | 中文

## 摘要

通过 `repo-seed` 初始化 Wiki、检查文档、维护 Notes 和双语配对。需要 Node.js 24 或更新版本。工具执行可确定的检查与机械写入；内容生成、翻译审查和归档判断由人或 Agent 负责。

## 目录

- [从现有文档开始](#adopt-modules)
- [配置](#configure-checks)
- [专项操作](#specialized-operations)
- [结果与验证](#validation)
- [开发源码检出](#start)
- [来源与许可](#source-and-limits)

<a id="adopt-modules"></a>

## 先维护现有文档

把工具安装到宿主项目，让交付的 Skills 和源码链接一起可用。以下路径增加文档检查，无须先建设 Wiki、翻译业务文档或建立 Git 历史。它适用于尚未接入 Repo Seed 的宿主；已有配置应保留并审查，不要覆盖。

在本源码工作区安装依赖后，构建本地安装包：

```sh
mkdir -p /tmp/belveth-package
pnpm pack --pack-destination /tmp/belveth-package
```

在宿主项目根目录安装该包，并创建配置目录：

```sh
npm install --save-dev /tmp/belveth-package/belveth-repo-seed-0.1.0.tgz
mkdir -p .agents
```

创建 `.agents/repo-seed-config.yml`，选择文档检查：

```yaml
checks: [docs]
docs:
  include: ["README*.md", "AGENTS.md", "docs/**/*.md", ".agents/skills/**/*.md", ".agents/references/**/*.md", ".agents/notes/**/*.md"]
  ignore: [".agents/notes/archived/**"]
  budgets:
    AGENTS.md: 1950
    .agents/references/documentation-standard.md: 1320
```

预览并创建缺失的规则和共享 Skills：

```sh
npx --no-install repo-seed init --dry-run
npx --no-install repo-seed init
```

任务方法、事实归属与实际检查命令统一保留在根 AGENTS.md。

将以下段落合入宿主 AGENTS.md；不存在时创建，已有指令保留。这一步把安装的方法接入 Agent 的实际工作：

```markdown
Follow [documentation rules](.agents/references/documentation-standard.md) when editing project documentation. Use the installed `dsh-doc` skill for document maintenance.

Run `npx --no-install repo-seed lint` after documentation changes.
```

然后运行首次检查：

```sh
npx --no-install repo-seed lint
```

通过时输出 `passed`；发现问题时报告相对项目根的文件路径和问题。修正报告中的内容后重跑。已有 Markdown 可能需要修正链接或段落，才能符合采用的规则。让 Agent 使用 `dsh-doc`，对照变更的源码维护受影响文档；CLI 检查不证明事实准确。审查采用的文件后再提交，并将 `node_modules/` 排除在宿主版本控制之外。

### 增加 Wiki、Notes 和双语维护

新宿主采用完整组合时，检查 Notes 前必须已有可信 Git 提交。全新 Git 仓库先建立初始基线，再接入资源；已有项目可以使用现有可信历史。仅运行 `git init` 不会创建 `HEAD`。

尚无 Repo Seed 配置时，`npx --no-install repo-seed init --pack codebase-wiki` 选择 `docs`、`wiki`、`notes` 和 `i18n`。扩展已有选择时，先审查并合并[配置](#configure-checks)，用 `init --dry-run` 预览，再交付缺失资源。已有文件和配置保持不变。

按所选 Pack 的[入口片段](assets/wiki/.belveth/entrance-snippet.md)，将 Wiki 和其他已选规则合入根 AGENTS.md。片段交付在 `<content.dir>/.belveth/entrance-snippet.md`；CLI 不合并根指令，也不生成 Wiki 正文。

默认双语范围包含 README 文件和 `docs/`。保留宿主语言政策：未采用双语的单语文档明确留在新范围外；采用双语时，补译、审查并点名确认配对。调整范围不能丢弃已有确认或冻结历史义务。在提交采用资源前运行 `npx --no-install repo-seed lint`，采用翻译提示词时另运行 `npx --no-install repo-seed i18n check-prompt`。

### 安装行为

Repo Seed 是 BelVeth 品牌下的产品，通过 `@belveth/repo-seed` 安装，使用 `repo-seed` 命令。初始化创建缺失资源，保留已有配置、指令、正文及 Git 历史。宿主指令需要显式审查合并；init 不覆盖定制文件，也不修复其中的链接。

共享文档规则、i18n 参考材料及 Skills 交付到 .agents/references 和 .agents/skills 下，正文的双语范围另行选择。Agent 与工具使用 i18n.terminology 和 i18n.prompt 选定的精确术语/模板路径；未指定时读取交付默认值。显式文件替代默认输入，不回退。详见 [i18n 配置](src/foundation/i18n/README.zh.md#internals)。

单独安装在工具目录时，可以通过 `--project` 执行 CLI，但交付的源码链接指向宿主 node_modules/@belveth/repo-seed。需要显式适配并检查这些链接，或按快速接入在宿主内安装。安装、init 和 lint 不注册 Git driver；需要时按[合并驱动流程](src/foundation/i18n/merge-setup.zh.md)操作。

### 维护包内资源

[资源入口](assets/README.zh.md)说明 按用途划分的资源归属、宿主交付位置及维护检查。

框架契约由 [assets/references/okf.md](assets/references/okf.md) 维护。内置 Pack 是 `assets/wiki/` 下的普通文件树，以 [.belveth/SCHEMA.md](assets/wiki/.belveth/SCHEMA.md) 为入口。编辑其链接的流程和目录契约、`.belveth/frontmatter.yml` 中的简短说明，以及 `.belveth/templates/` 下的起始模板。Pack 相对路径映射到 `content.dir`，init 原样复制文件字节，包括隐藏目录资源，不需要内容注册表或模板引擎。重新打包 CLI 后交付修改；再次运行 init 仍保留项目已有文件。

<a id="configure-checks"></a>

## 配置

```yaml
checks: [wiki]
content:
  dir: wiki
pack: codebase-wiki
schemas:
  - appliesTo: "modules/**"
    file: ".agents/config/schemas/module.schema.json"
```

保存到 `.agents/repo-seed-config.yml`。没有领域约束时省略 `schemas`。匹配模式针对内容相对路径，不含扩展名；Schema 文件相对项目根。多个匹配 Schema 共同生效。支持单文件内引用，不加载网络或跨文件引用。

项目默认使用调用目录，不向上查找。其他路径相对项目根。`content.dir` 必须解析为项目内且位于工具资源之外的非根子目录。解析到项目根的值（包括 `.` 或 `docs/..`）会退出 2。新项目 init 必须指定 `--pack codebase-wiki`；Pack 与配置冲突时报错。lint 必须有配置，可指定项目相对的文件或目录。只运行声明的检查；未知检查、空集合或缺少必需配置均失败。局部配对检查展开完整配对，归档完整性仍全局检查。未选择 Wiki 时无须 content 或 pack。

Wiki 检查执行 OKF、匹配的项目 Schema 与 Markdown 格式检查。项目内 `.gitignore` 和根目录 `.belvethignore` 同时约束扫描及显式目标。隐藏的契约、流程、目录说明和模板属于工具资源，不参与知识 lint。排除隐藏目录、`node_modules`、符号链接及 Skill 目录；显式符号链接被拒绝。MDX 作为 OKF 文档问题报告，空范围属于执行失败。

最近的 Markdownlint 数据配置控制文档。支持 JSON、JSONC、YAML、`.markdownlintrc` 及项目内 `extends`，拒绝 JavaScript 配置。默认格式规则与上游一致，关闭行长度检查；原生配置可以覆盖它们。

<a id="configuration-layout"></a>

### 共享运行配置

唯一的 [.agents/repo-seed-config.yml 模板](assets/repo-seed-config.yml)维护默认值。`checks` 选择聚合执行；`docs.include` 与 `docs.ignore` 选择 Markdown，`docs.budgets` 设置字数限额，`i18n` 维护配对范围与可选术语路径。只增加选定能力使用的分区，消费方会报告缺失的必需设置。省略 checks 时选择 Wiki。init 原字节保留已有完整配置；新建 Wiki 时只组合一次模板与 Wiki 设置。

共享文件归 foundation。退出或重新采用 i18n 只修改其分区与检查选择，保留 docs 和其他宿主设置。配对 sidecar、snapshot refs、实际 Notes 及封存清单继续作为独立数据。

根 AGENTS.md 维护任务方法、事实来源与实际检查命令。采用的文档与 Skills 必须指向选定资源。初始化保留已有文件，不合并根指令，也不修复链接。这些设置由 Repo Seed 解释，不是所有 Agent 通用的配置标准。

运行 `repo-seed init --dry-run` 审查资源写入，再运行 `repo-seed lint`。选择 i18n 时，使用 `repo-seed i18n check <pair>` 检查点名配对。暂存形式 `repo-seed i18n check --cached <pair>` 从索引读取配置与配对；普通 clone 通过 Git 历史恢复已提交的确认正文。Git driver 注册需要显式执行，遵循[合并驱动流程](src/foundation/i18n/merge-setup.zh.md)。仅选择 Wiki 的初始化交付其配置、共享契约与 Pack，不交付 Skills、Notes 或共享文档规则。

<a id="specialized-operations"></a>

## 专项操作

| 命令 | 范围与写入 |
|---|---|
| `repo-seed i18n check [pairs...]` | 只读；`--cached` 要求路径并读取暂存区，`--list` 仅全量查询且不因漂移失败 |
| `repo-seed i18n confirm <pairs...>` 或 `--all` | 只在审查后写确认记录与必要 Git 快照，不翻译或证明语义正确 |
| `repo-seed i18n brief [pairs...]` | 输出双向差异和恢复基线；`--apply` 仅拼接符合约束的代码块，不确认配对 |
| `repo-seed i18n merge` | Git 四参数协议；`--probe` 检查运行时，`--resolve` 仅解决可证明安全的索引记录 |
| `repo-seed i18n check-prompt` | 检查宿主模板与包内固定示例；`--snapshot` 输出渲染请求和记录响应，不调用模型 |
| `repo-seed notes seal --base <commit>` | 显式可信变更前基线；保护旧封存，只追加准备好的新记录 |
| `repo-seed docs budgets --list` | 只读预算报告，不因超额失败 |

日常检查用 `repo-seed lint`；采用翻译提示词的项目额外运行 `repo-seed i18n check-prompt`。归档检查可用 `repo-seed lint --base <commit>` 或兼容的 `DSH_ARCHIVE_BASE_REF`，命令行优先；CI 必须提供可信基线。依赖 Git 的操作要求 `--project` 指向工作树根。撤销检查仍需遵循 Notes/i18n 退出规则，不意味着可以删除历史。

<a id="validation"></a>

## 结果与验证

源码深层路径属于内部实现细节。

包内保留运行源码、CLI 资源和来源声明。仓库测试、其清理辅助脚本与预期快照归开发检出，不随包交付。[翻译提示词样例](src/foundation/i18n/examples/translation-prompt)是安装后提示词检查的输入，继续随包保留。以下开发命令从源码工作区运行。

退出 `0` 表示完成且无问题，`1` 表示文档问题，`2` 表示配置或执行失败；init 不使用 `1`。lint 只读。`--json` 输出单个对象，包含状态、诊断、失败和实际执行范围；诊断行列从一开始。部分完成不能通过。

运行 `pnpm run lint` 做类型检查，运行 `pnpm run test:tools` 做规则与 CLI 测试；test 先构建当前源码。`pnpm run test:acceptance:package` 在临时目录打包并安装真实 tarball，再验证安装资源字节与 Markdown 链接、默认和嵌套内容根、文件保护、init 和 lint，不链接工作区依赖。这些检查不证明 Agent 阅读行为或事实质量；它们需要观察实际阅读与维护演练。它需要访问 npm registry 或已有 npm 缓存；安装失败仍报告失败。`pnpm pack --pack-destination <dir>` 生成可分发安装包。

`pnpm run test:all` 转到仓库总入口，串联构建、文档、类型检查、工具回归、整仓恢复、包安装、Notes 与接入验收，将日志和 JSON 结果写入 `.artifacts/`。权限测试要求非 root Linux，其他环境显式跳过相关用例。完整入口区分 `passed`、`failed` 和 `uncovered`，分别退出 0、1、2；权限用例跳过不算完整验收通过。

<a id="start"></a>

## 开发源码检出

使用 Node.js 24 及 packageManager 固定的 pnpm，从仓库根安装并检查：

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm run test:docs
```

构建后使用 node dist/cli.js 调用源码 CLI，安装宿主使用 repo-seed。

源码检出在 docs/ 维护项目架构与设计，在 .agents/notes/ 维护实际决定，在 scripts/maintenance/ 维护工具。这些仓库专用目录及根 AGENTS.md 均排除发布。根 references 和 Skills 是指向 assets 的相对别名，直接编辑实际共享源。宿主实际配置和冻结 Notes 保留自身路径。

<a id="maintain-documents"></a>

### 维护本仓库

源码文档遵循 assets/references/documentation-standard.md 及 assets/references/i18n/maintenance.md。根 .agents/repo-seed-config.yml 选择本项目实际检查和源范围，assets/repo-seed-config.yml 是宿主默认模板。确认改动配对前审查两种语言。冻结归档正文及出站链接保持不变。

<a id="checks-and-scope"></a>

### 源码检查与范围

pnpm run lint 检查全部源码、测试及维护类型，pnpm run test:tools 运行 Node 与领域回归，pnpm run test:docs 检查项目文档及交付资源。验收命令检查工作区恢复、真实包安装、Notes 和接入，pnpm run test:all 运行完整集合。CI 提供可信变更前 DSH_ARCHIVE_BASE_REF；保留归档祖先及配对快照 refs。仓库专用退出检查仍归 scripts/maintenance/。

<a id="source-and-limits"></a>

## 来源与许可

本包基于 Inkeep OpenKnowledge 的 `d167c0252601810781c408417c65b215ccee846f` 适配，采用 GPL-3.0-or-later。参见 [NOTICE](NOTICE) 与 [LICENSE](LICENSE)。MIT 来源材料保留原许可条款，根目录收拢不重授其许可。DSH 工具和资源保留[完整 MIT 原许可及来源署名](NOTICE)。不提供通用插件 API。支持的工具链为 Node.js 24 或更新版本。
