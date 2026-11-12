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

### 安装与迁移边界

Repo Seed 是 BelVeth 品牌下的产品，通过 `@belveth/repo-seed` 安装，使用 `repo-seed` 命令。已有 `@belveth/cli` 宿主需要更新依赖和源码链接，将 `bv seed` 改为 `repo-seed init`，其他 `bv` 调用改为 `repo-seed`。已注册的 Git driver 按[合并驱动流程](src/foundation/i18n/merge-setup.zh.md)更新。审查并合并已采用的指令与 Skills，保留宿主定制；init 保留已有文件，不修复其中的链接。新命令、源码链接和宿主检查可用后，再移除旧依赖。现有配置、配对记录、Notes 封存和 Git 历史保留原归属。旧命令与旧子命令不提供转发别名。

共享文档标准交付到 .agents/references/documentation-standard.md。共享 i18n 规则、术语及模板从 assets/references/i18n 交付到宿主 .agents/references/i18n，与共享 Skills 并列，不因双语范围选择而删减。已有配置缺少 checks 时仍只选择 Wiki；重复 init 保留已有文件，不合并范围、术语或定制模板。

从 docs/AGENTS 三件套升级时，保留宿主已有指令、译文和配对历史。先运行 `repo-seed init --dry-run`，再运行 `repo-seed init` 交付缺失的参考文件。对照旧副本审阅新标准，把项目专属规则留在 docs/AGENTS.md，让根 AGENTS.md、已采用的 Skills、Notes 和其他可编辑链接指向共享标准。迁移适用的 docs.budgets 条目，并核对保留和移动的配对是否处于预期 i18n 范围。运行 `repo-seed lint` 并检查选定配对后，再退役已被承接的副本。

安装包不再提供 Reference、Guide、Testing 和 Postmortem 套件。使用这些套件的宿主升级前，须保留自身文档，并将仍需依赖的包内契约保存为宿主自有文件。保留内容仍依赖某份本地契约时继续保留，或在公共文档规则下建立宿主自有替代约定。更新宿主入口和可编辑的入站链接，再运行其文档及业务检查，包含拒绝和恢复路径。init 保留已有文件，不会迁移这些绑定。

独立工具目录安装可以通过 `--project` 执行 CLI，但交付的源码链接指向宿主 `node_modules/@belveth/repo-seed`。这种布局需要显式适配链接并检查宿主链接；完整快速接入使用宿主本地安装。安装、init 和 lint 不注册 Git driver，也不删除已有 Skills。

旧 `bv-legacy verify-*` 检查由 `repo-seed lint` 聚合承接；配对写入改为 `repo-seed i18n confirm`，简报改为 `repo-seed i18n brief`，归档写入改为 `repo-seed notes seal --base <commit>`。sidecar、恢复历史和归档格式保留。已有宿主按[配置流程](#configuration-layout)移动清单。Git driver 已注册的宿主按[合并驱动说明](src/foundation/i18n/merge-setup.zh.md)更新路径并验证；不能把修改脚本路径当成自动完成迁移。

Agent 与工具通过统一配置的 i18n.terminology 选择术语，通过可选 i18n.prompt 选择模板；路径缺省时使用交付默认值，显式文件替换默认值且不回退。调整已有输入前先读 [i18n 配置](src/foundation/i18n/README.zh.md#internals)。

<a id="i18n-materials"></a>

### 迁移共享 i18n 材料

从 docs/i18n 交付升级的宿主，先审查旧包的精确材料再改路径。默认输入为 .agents/references/i18n/terminology.md 与 .agents/references/i18n/translation-prompt.md；Agent 读者、brief 与 check-prompt 使用相同配置文件。

1. 保留宿主修改及未知文件。旧 README 三件套改名 maintenance，translation-rules 连同两个伴随文件，以及三个单文件参考归 .agents/references/i18n；已有目标先审查合并，不能覆盖。
2. 定制术语/模板可以原位保留并显式配置 i18n.terminology/i18n.prompt，也可移至宿主选定路径后更新字段；选定文件缺失失败，不回退旧路径或包默认值。
3. 更新采用的 Skill 和根入口链接，保留仅显式调用开关及宿主选择的内容范围，将 .agents/references/**/*.md 加入 docs.include 以检查共享链接，i18n.include 保持宿主选定内容范围；共享材料不增加宿主翻译义务。
4. 运行宿主文档聚合、点名配对检查、已编辑活动配对的简报及 i18n check-prompt；只确认已审查配对，对比定制输入效果。这些命令不调用模型，也不证明翻译忠实度。
5. 只移除消费方已经承接的精确旧交付文件，保留 docs/i18n 下其他内容、业务正文、冻结 Notes、Git 注册及快照 refs；迁移未完成时，只恢复本次改动或保留原可用版本。

<a id="notes-guidance-migration"></a>

### 更新采用的 Notes 规则

从 .agents/notes/README.md 升级的既有宿主须审查 .agents/references/notes/README.md 及其 implemented.md、archiving.md 配套规则。接入共享文件，更新活动入口和 Skill 链接，重映射搬迁的 docs/i18n 路径并保留宿主正文范围及单语规则排除，再将项目专属指令合入宿主入口，再移除旧 README 三件套。保留实际记录、配置选择、既有 archived/AGENTS.md 以及全部归档文件和清单字节。禁止修复冻结历史的出站链接。初始化保留既有文件，不能代替宿主完成此审查；已有 Notes 树缺失清单时，必须先恢复状态再执行 init。迁移后运行宿主文档、Notes 及选定双语检查。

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

项目默认使用调用目录，不向上查找。其他路径相对项目根。`content.dir` 必须解析为项目内且位于工具资源之外的非根子目录。解析到项目根的值（包括 `.` 或 `docs/..`）会退出 2。已有根目录配置需要显式将知识移到选定子目录，并修改配置和链接；init 不搬迁内容。新项目 init 必须指定 `--pack codebase-wiki`；Pack 与配置冲突时报错。lint 必须有配置，可指定项目相对的文件或目录。只运行声明的检查；未知检查、空集合或缺少必需配置均失败。局部配对检查展开完整配对，归档完整性仍全局检查。未选择 Wiki 时无须 content 或 pack。

Wiki 检查执行 OKF、匹配的项目 Schema 与 Markdown 格式检查。项目内 `.gitignore` 和根目录 `.belvethignore` 同时约束扫描及显式目标。隐藏的契约、流程、目录说明和模板属于工具资源，不参与知识 lint。排除隐藏目录、`node_modules`、符号链接及 Skill 目录；显式符号链接被拒绝。MDX 作为 OKF 文档问题报告，空范围属于执行失败。

最近的 Markdownlint 数据配置控制文档。支持 JSON、JSONC、YAML、`.markdownlintrc` 及项目内 `extends`，拒绝 JavaScript 配置。默认格式规则与上游一致，关闭行长度检查；原生配置可以覆盖它们。

<a id="configuration-layout"></a>

### 共享运行配置

唯一的 [.agents/repo-seed-config.yml 模板](assets/repo-seed-config.yml)维护默认值。`checks` 选择聚合执行；`docs.include` 与 `docs.ignore` 选择 Markdown，`docs.budgets` 设置字数限额，`i18n` 维护配对范围与可选术语路径。只增加选定能力使用的分区，消费方会报告缺失的必需设置。init 原字节保留已有完整配置；新建 Wiki 时只组合一次模板与 Wiki 设置。

迁移时，将 `.agents/config/config.yml` 根字段、旧 Markdown 范围的 include/ignore 与预算表合入 `docs`，旧配对清单合入 `i18n`。保留全部列表、路径、限额、例外、术语及 Schema 映射。先预览 YAML 转换，在隔离宿主用新 CLI 验证，再同批建立新文件并移除四份旧输入。旧 YAML 或 JSON 输入会触发明确迁移错误，没有回退或第二来源。保留本地 Schema 文件。已有 Wiki 将 `.agents/config/SCHEMA.md` 与旧版安装包比对。先用 `repo-seed init --dry-run` 预览，再运行 `repo-seed init` 并打开完整的 `.agents/references/okf.md`。合入定制规则，更新已采用的 Pack 契约、入口片段及宿主链接。核对这些入口并运行 `repo-seed lint` 后再退役旧副本。旧目录仅在变空后移除。根 `.belveth/` 宿主将同样的值归入新文件，公共契约归 `.agents/references/okf.md`，先审查目标冲突。Wiki 内部 `.belveth/` 资源及根 `.belvethignore` 保持位置。

共享文件归 foundation。退出或重新采用 i18n 只修改其分区与检查选择，保留 `docs` 和其他宿主设置。配对 sidecar、snapshot refs、实际 Notes 及封存清单继续作为独立数据。

同步更新采用的文档、Skills 与根指令。根 AGENTS.md 统一维护任务方法、事实归属与实际检查命令。init 保留已有文件，不修复旧链接，也不合并根指令；它不创建单独的 .agents/README。已采用该导航的宿主先迁移有效的自定义指引并修复入站链接，再整体移除英文、中文与配对记录。只移除其专属扫描与配对条目，保留其他范围、确认记录与冻结历史。这些设置由 CLI 解释，放入该目录不代表所有 Agent 通用的配置标准。

保留文档 sidecar、Git 历史、确认对象与冻结 Notes。仅移动配置无需重新确认配对；编辑过的双语文档须审查后才确认。配置移动与已审查链接一起暂存，`repo-seed i18n check --cached <pair>` 从索引读取统一配置。普通 clone 通过既有历史恢复已提交的确认正文。Git driver 注册仍须显式执行；更新采用的路径引用，并按[合并驱动流程](src/foundation/i18n/merge-setup.zh.md)验证。

运行 `repo-seed lint`；选定 i18n 时再运行 `repo-seed i18n check <pair>`。初始化前审查 `repo-seed init --dry-run`。init 与 lint 拒绝仍存在根 `.belveth/` 的项目，包括新旧位置并存与仅选择 Wiki 的情况；初始化不会在此情况下写入。检查只读取新位置，不回退旧文件。仅选择 Wiki 的宿主会获得其配置、公共契约与 Pack，不交付 Skills、Notes 或共享文档规则。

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

源码深层路径属于内部实现；升级时审查已采用的源码链接，更新到实际安装树，再运行宿主检查。init 保留已有文件，不能修复这些链接。

包内保留运行源码、CLI 资源和来源声明。仓库测试、其清理辅助脚本与预期快照归开发检出，不随包交付。[翻译提示词样例](src/foundation/i18n/examples/translation-prompt)是安装后提示词检查的输入，继续随包保留。以下开发命令从源码工作区运行。

退出 `0` 表示完成且无问题，`1` 表示文档问题，`2` 表示配置或执行失败；init 不使用 `1`。lint 只读。`--json` 输出单个对象，包含状态、诊断、失败和实际执行范围；诊断行列从一开始。部分完成不能通过。

运行 `pnpm run lint` 做类型检查，运行 `pnpm run test:tools` 做规则与 CLI 测试；test 先构建当前源码。`pnpm run test:acceptance:package` 在临时目录打包并安装真实 tarball，再验证安装资源字节与 Markdown 链接、默认和嵌套内容根、文件保护、init 和 lint，不链接工作区依赖。这些检查不证明 Agent 阅读行为或事实质量；它们需要观察实际阅读与维护演练。它需要访问 npm registry 或已有 npm 缓存；安装失败仍报告失败。`pnpm pack --pack-destination <dir>` 生成可分发安装包。

`pnpm run test:all` 转到仓库总入口，串联构建、文档、类型检查、工具回归、整仓恢复、包安装、Notes 与接入验收，将日志和 JSON 结果写入 `.artifacts/`。权限测试要求非 root Linux，其他环境显式跳过相关用例。完整入口区分 `passed`、`failed` 和 `uncovered`，分别退出 0、1、2；权限用例跳过不算完整验收通过。

<a id="start"></a>

## 开发源码检出

使用 Node.js 24 及 packageManager 固定的 pnpm，从仓库根安装并检查：

```sh
pnpm install --frozen-lockfile
pnpm run build:cli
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

替换嵌套 packages/repo-seed 检出的源码开发者，改用根 src/、assets/、tests/ 和 .artifacts/，并从根锁文件重新安装。包名、命令、安装后的 node_modules 源码链接和宿主目标不变。安装宿主保留自己的采用配置、资源和记录；本仓库布局变化不会迁移或覆盖它们。

<a id="source-and-limits"></a>

## 来源与许可

本包基于 Inkeep OpenKnowledge 的 `d167c0252601810781c408417c65b215ccee846f` 适配，采用 GPL-3.0-or-later。参见 [NOTICE](NOTICE) 与 [LICENSE](LICENSE)。MIT 来源材料保留 licenses 中的原许可条款，根目录收拢不重授其许可。DSH 工具和资源保留 [MIT 来源声明](licenses/DSH-NOTICE.txt)及[原许可](licenses/DSH-MIT.txt)。不提供通用插件 API。旧 Node.js 22/MIT 包可从记录的整合前源版本复现，本分支维护 Node.js 24 CLI；本地留存产物和支持边界见仓库迁移记录。
