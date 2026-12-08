# Repo Seed 使用手册

[English](GUIDE.md) | 中文

## 摘要

查看接入细节、配置、专项命令与开发说明。从[快速试用](README.zh.md#adopt-modules)开始。

## 目录

- [安装细节](#install-details)
- [复现实测](#reproduce)
- [按需接入](#capabilities)
- [配置](#configure-checks)
- [专项操作](#specialized-operations)
- [结果与验证](#validation)
- [开发源码检出](#start)
- [来源与许可](#source-and-limits)

<a id="install-details"></a>

## 安装细节

已有 Repo Seed 配置的项目先审阅[配置](#configure-checks)。首次接入只需要现有文档。Wiki、Notes 和双语维护可以之后再[接入](#add-capabilities)。

也可以用下面这句话请 Agent 帮你预览。

> 先预览 Repo Seed 会改哪些文件。给我看 `AGENTS.md` 的差异，等我确认后再接入。

任务方法、事实归属与实际检查命令统一保留在根 AGENTS.md。

init 输出所选检查、资源数量及根指令动作。dry-run 显示根差异，不写文件。init 创建 AGENTS.md，或在保留原字节的前提下追加有边界的入口。匹配入口保持不变，不同或不明确的入口要求先审阅。仍需确认 Agent 实际读取指令。

生成的入口包含以下段落，需结合宿主政策审阅。其他流程负责根接入时，使用 init --no-agent-entry，并手工合入这些段落：

```markdown
Follow [documentation rules](.agents/references/documentation-standard.md) when editing project documentation. Use the installed `seed-maintain-docs` skill for document maintenance.

Run `npx --no-install repo-seed lint` after documentation changes.
```

通过时输出 `passed`；发现问题时报告相对项目根的文件路径和问题。修正报告中的内容后重跑。已有 Markdown 可能需要修正链接或段落，才能符合采用的规则。让 Agent 使用 `seed-maintain-docs`，对照变更的源码维护受影响文档；CLI 检查不证明事实准确。审查采用的文件后再提交，并将 `node_modules/` 排除在宿主版本控制之外。

<a id="reproduce"></a>

## 复现实测示例

新建一个空目录，先只执行[安装命令](README.zh.md#adopt-modules)。然后用 POSIX shell 创建示例文件并预览。

```sh
mkdir -p docs
printf '# Agent instructions\n\nKeep the project setup guide in docs/setup.md.\n' > AGENTS.md
printf '# Example project\n\nSee the [setup guide](docs/install.md).\n' > README.md
printf '# Setup guide\n\nRun the project from its root directory.\n' > docs/setup.md
npx --no repo-seed init --dry-run
```

审阅预览，再初始化示例并运行 lint。检查发现坏链接时退出 `1`。

```sh
npx --no repo-seed init
npx --no repo-seed lint
```

将 `README.md` 中的 `docs/install.md` 改为 `docs/setup.md`。再次检查，命令输出 `passed` 并退出 `0`。

```sh
npx --no repo-seed lint
```

```text
Root instructions: appended (AGENTS.md)
README.md:3:1 md-links/target: docs/install.md: target does not exist
passed: 25 files checked
```

<a id="capabilities"></a>

## 按需接入

### 选择文档范围

默认 docs 范围可用于首次采用。需要定制时，审阅并编辑生成的配置。手动配置可使用下列选择，保留已有的无关字段。

```yaml
checks: [docs]
docs:
  include: ["README*.md", "AGENTS.md", "docs/**/*.md", ".agents/skills/**/*.md", ".agents/references/**/*.md", ".agents/notes/**/*.md"]
  ignore: [".agents/notes/archived/**"]
  budgets:
    AGENTS.md: 1950
    .agents/references/documentation-standard.md: 1320
```

<a id="add-capabilities"></a>

### 增加 Wiki、Notes 和双语维护

先运行 `repo-seed init --help` 查看此安装包的可选能力。以下 Wiki 和 Notes 命令及包内位置适用于包含对应模块的发行版。

新宿主采用完整组合时，检查 Notes 前必须已有可信 Git 提交。全新 Git 仓库先建立初始基线，再接入资源；已有项目可以使用现有可信历史。仅运行 `git init` 不会创建 `HEAD`。

尚无 Repo Seed 配置时，`npx --no-install repo-seed init --pack codebase-wiki` 选择 docs 和 wiki。完整组合通过 `npx --no-install repo-seed init --checks docs,wiki,notes,i18n --pack codebase-wiki` 显式选择。单语 Notes 使用 `--checks docs,notes`，双语维护使用 `--checks docs,i18n`，仅 Wiki 使用 `--checks wiki --pack codebase-wiki`。扩展已有选择时，先审查并合并[配置](#configure-checks)，用 `init --dry-run` 预览，再交付缺失资源。已有文件和配置保持不变。

init 按 content.dir 适配所选 Wiki 入口，并向根 AGENTS.md 添加所选能力指令。入口指南 (`modules/wiki/assets/pack/.belveth/entrance-snippet.md`)交付在 `<content.dir>/.belveth/entrance-snippet.md`，支持审阅及退出自动接入后的手工操作。CLI 不生成 Wiki 正文。

默认双语范围包含 README 文件和 `docs/`；需要双语维护的活动 Notes 路径应显式加入。保留宿主语言政策：未采用双语的单语文档明确留在新范围外；采用双语时，补译、审查并点名确认配对。调整范围不能丢弃已有确认或冻结历史义务。在提交采用资源前运行 `npx --no-install repo-seed lint`，采用翻译提示词时另运行 `npx --no-install repo-seed i18n check-prompt`。

### 安装行为

Repo Seed 是 BelVeth 品牌下的产品，通过 `@belveth/repo-seed` 安装，使用 `repo-seed` 命令。初始化创建缺失资源，保留已有配置、指令、正文及 Git 历史。init 仅追加首次根指令，保留已有区块并对差异要求审阅。使用 --no-agent-entry 可仅交付资源。定制资源文件及其链接仍归宿主。

共享文档方法交付到 .agents/references 和 .agents/skills 下。仅选定 Notes 时复制 Notes 参考及其归档 Skill；仅选定 i18n 时复制 i18n 参考及其手动 Skill。新宿主材料只在能力被选中时包含其专属说明及链接。选择变化时须显式审查并刷新采用副本；init 保留已有文件。使用下述 resources diff 审阅当前包的投影副本。正文的双语范围另行选择。Agent 与工具使用 i18n.terminology 和 i18n.prompt 选定的精确术语/模板路径；未指定时读取交付默认值。显式文件替代默认输入，不回退。详见 [i18n 配置](#i18n-tools)。

单独安装在工具目录时，可以通过 `--project` 执行 CLI，但交付的源码链接指向宿主 node_modules/@belveth/repo-seed。需要显式适配并检查这些链接，或按快速接入在宿主内安装。安装、init 和 lint 不注册 Git driver；需要时按[合并驱动流程](foundation/src/i18n/merge-setup.zh.md)操作。

升级使用旧布局的宿主前，先提交采用副本和锁文件。用 `git grep -n -F node_modules/@belveth/repo-seed/` 定位引用，跳过冻结记录，仅修改活动副本，用 `git config --show-origin --get merge.dsh-translation-pairing.driver` 查已登记的驱动。在同一升级改动中，将命中的包路径从 `repo-seed/src/foundation/` 改为 `repo-seed/foundation/src/`，包括显式登记的驱动。安装后打开新目标，审阅受影响副本的两种语言，点名确认宿主双语范围内的配对。范围外的包副本可用 `resources diff` 核对并采用已审阅内容及其匹配的确认记录，再运行所选检查。验收失败时一起恢复记录的包版本与宿主改动。

Wiki 的宿主契约仍在 `<content.dir>/.belveth/`。自定义链接若直接引用包源码，将旧包的 `assets/wiki/` 或 `foundation/assets/wiki/` 改为 `modules/wiki/assets/pack/`，将 `src/modules/wiki/module.ts` 改为 `modules/wiki/module.ts`，同目录下其余实现改到 `modules/wiki/src/`。

Notes 的宿主路径仍为 `.agents/notes/`、`.agents/references/notes/` 及已安装的归档 Skill。活动副本里的包源码链接将 `src/modules/notes/module.ts` 改为 `modules/notes/module.ts`，同目录其余实现改到 `modules/notes/src/`。旧包的 `assets/` 或 `foundation/assets/` 下的 Notes 专属规则和 Skill 改到 `modules/notes/assets/` 下相同相对位置。

### 升级已采用的 Skill

下表中的目录均相对宿主 `.agents/skills/`。左列是旧包已交付的名称，右列是新版唯一的发现名称。

| 旧名 | 新名 |
|---|---|
| `agent-experience` | `seed-design-agent-tools` |
| `dsh-doc` | `seed-maintain-docs` |
| `dsh-prose-standard` | `seed-write-prose` |
| `dsh-trim-cot-leakage` | `seed-trim-reasoning` |
| `dsh-code-review` | `seed-review-code` |
| `dsh-pre-push-checks` | `seed-verify-push` |
| `dsh-find-simplifications` | `seed-find-simplifications` |
| `dsh-translate-docs` | `seed-translate-docs` |
| `dsh-archive-agent-notes` | `seed-notes-archive` |

1. 升级前提交或另存待迁移的目录、包锁及根指令，并用旧包的 `repo-seed resources diff` 记录定制。按宿主所选能力迁移已采用的条目。
2. 在宿主安装新包。先检查目标目录是否已有独立内容；若有，逐项合并。其余条目用 `git mv .agents/skills/<旧名> .agents/skills/<新名>` 移动完整目录。用 `repo-seed resources diff .agents/skills/<新名>/SKILL.md` 核对差异，将新包的名称、规则和调用合入项目定制。为比较投影字节，可在临时目录用相同配置执行 init。
3. 搜索旧名，更新活动根指令、Skill 调用、脚本和引用。审阅 `repo-seed init --dry-run` 的根片段，手工更新已有托管区块中的旧指引，保留其外的项目政策。冻结记录保持原字节。冻结入口若仍写有旧名，在上级活动 Notes 指令标明现行 Skill 和 `repo-seed notes seal --base <commit>`，让维护者能找到当前流程。
4. 再次初始化及比较，核对每个所选 Skill 只有一个活动目录，翻译 Skill 的 `allow_implicit_invocation` 为 false。运行宿主检查并审阅仍保留的差异。验收失败时恢复旧包和此次迁移的文件。

<a id="root-instructions"></a>

### 根指令与重试

init 识别一个精确匹配的标记入口，或一个完整匹配的手工片段，代码示例不算。未选能力及旧 Wiki 位置的已知入口、被改动或重复的入口均要求审阅。根比较归 init --dry-run，resources diff 排除根指令。根处于活动配对范围，或保留 AGENTS.zh.md / AGENTS.i18n.yaml 时，不能自动改动。请显式退出自动接入并维护完整配对，init 不翻译或确认它。

执行时需有独占编辑窗口。项目内 .repo-seed-agent-entry.lock 串行化协作 init 进程，并在写入前复核输入，不锁住任意编辑器。根发布保留原字节及权限，留下完整旧文件或新文件，不承诺整批回滚或断电持久性。

失败退出 2，保留实际资源 entries 及 agentEntry.written。资源可能已存在，中断的资源写入也可能只有部分字节。先检查点名失败；配置不完整时，先恢复原定选择及宿主设置，再使用 resources diff。仅审阅并修复核实属于失败操作的不完整产物，保留定制。若遗留操作文件，先确认没有 init 正在运行，再删除确认已中断的锁或临时文件，随后预览并重试。不能仅凭资源存在就认定完整。--no-agent-entry 跳过根检查并保留手工指导，全部资源校验仍适用。

<a id="upgrade-copies"></a>

### 审阅并升级采用副本

通过宿主的包管理流程安装目标版本，再审阅当前投影：

```sh
npx --no-install repo-seed resources diff
npx --no-install repo-seed resources diff .agents/skills/seed-maintain-docs/SKILL.md
```

摘要列出 missing 和 different 资源；--json 包含全部状态及源、目标路径。点名静态资源时显示从宿主到包的统一差异。差异也包含宿主定制，应逐项选择要合入的变化以保留定制。比较只读，字节不同时仍退出 0；路径、配置或读取无效时退出 2，并保留已完成的结果。

missing 资源先预览 init，再创建缺失文件。different 资源由人审阅合入宿主副本，保留定制。双文及其 sidecar 一起审阅，遵循选定的配对规则。运行宿主检查并审阅 Git 变更后再提交。重跑 resources diff 验证结果；有意定制可保留 different。

扩展能力时，先审阅并编辑 checks 及必需配置分区，再于 init 前比较资源。例如启用 i18n 会改变 seed-maintain-docs 的预期指导，并增加缺失的双语参考。init 创建缺失资源，保留旧 seed-maintain-docs 副本，因此需显式合入审过的差异。

比较覆盖所选共享方法、Wiki 的 .belveth 资源及 OKF，排除宿主配置、根/Notes 指令、Wiki 正文、实际 Notes、归档和 Git 数据。默认术语及提示词文件可比较；其他位置的定制输入仅提示其配置路径。差异可能来自宿主编辑、包变化或能力投影变化。当前包无法识别旧的已删除或改名文件，也不能解释其归属；此类决定应核对实际采用历史和入站引用。命令不合并、覆盖或删除文件。

### 维护包内资源

[资源入口](foundation/assets/README.zh.md)说明 按用途划分的资源归属、宿主交付位置及维护检查。

框架契约由 [foundation/assets/references/okf.md](foundation/assets/references/okf.md) 维护。内置 Pack 是 `modules/wiki/assets/pack/` 下的普通文件树，以 `modules/wiki/assets/pack/.belveth/SCHEMA.md` 为入口。编辑其链接的流程和目录契约、`.belveth/frontmatter.yml` 中的简短说明，以及 `.belveth/templates/` 下的起始模板。Pack 相对路径映射到 `content.dir`，init 原样复制文件字节，包括隐藏目录资源，不需要内容注册表或模板引擎。重新打包 CLI 后交付修改；再次运行 init 仍保留项目已有文件。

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

项目默认目标为调用目录，祖先配置只用于诊断提示。其他路径相对项目根。`content.dir` 必须解析为项目内且位于工具资源之外的非根子目录。解析到项目根的值（包括 `.` 或 `docs/..`）会退出 2。首次 init 默认选择 docs，`--checks` 以逗号分隔选择 docs、wiki、notes 和 i18n。新 Wiki 选择需要 `--pack codebase-wiki`。已有选择归配置所有，冲突 flags 在写入前失败。lint 必须有配置，可指定项目相对的文件或目录。只运行声明的检查；未知检查、空集合或缺少必需配置均失败。局部配对检查展开完整配对，归档完整性仍全局检查。未选择 Wiki 时无须 content 或 pack。

调用目录缺配置而祖先已有配置时，init 和缺配置诊断会指出已有项目。按提示使用 --project 或回到该目录。显式 --project 目标允许有意建立独立的嵌套项目。

Wiki 检查执行 OKF、匹配的项目 Schema 与 Markdown 格式检查。项目内 `.gitignore` 和根目录 `.belvethignore` 同时约束扫描及显式目标。隐藏的契约、流程、目录说明和模板属于工具资源，不参与知识 lint。排除隐藏目录、`node_modules`、符号链接及 Skill 目录；显式符号链接被拒绝。MDX 作为 OKF 文档问题报告，空范围属于执行失败。

最近的 Markdownlint 数据配置控制文档。支持 JSON、JSONC、YAML、`.markdownlintrc` 及项目内 `extends`，拒绝 JavaScript 配置。默认格式规则与上游一致，关闭行长度检查；原生配置可以覆盖它们。

<a id="configuration-layout"></a>

### 共享运行配置

唯一的 [.agents/repo-seed-config.yml 模板](foundation/assets/repo-seed-config.yml)维护默认值。`checks` 选择聚合执行；`docs.include` 与 `docs.ignore` 选择 Markdown，`docs.budgets` 设置字数限额，`i18n` 维护配对范围与可选术语路径。只增加选定能力使用的分区，消费方会报告缺失的必需设置。省略 checks 时选择 Wiki。init 原字节保留已有完整配置；新建 Wiki 时只组合一次模板与 Wiki 设置。

共享文件归 foundation。退出或重新采用 i18n 只修改其分区与检查选择，保留 docs 和其他宿主设置。配对 sidecar、snapshot refs、实际 Notes 及封存清单继续作为独立数据。

根 AGENTS.md 维护任务方法、事实来源与实际检查命令。采用的文档与 Skills 必须指向选定资源。初始化保留资源副本，仅追加首次根指令入口，已有入口不同时须先审阅。这些设置由 Repo Seed 解释，不是所有 Agent 通用的配置标准。

运行 `repo-seed init --dry-run` 审查资源写入，再运行 `repo-seed lint`。选择 i18n 时，使用 `repo-seed i18n check <pair>` 检查点名配对。暂存形式 `repo-seed i18n check --cached <pair>` 从索引读取配置与配对；普通 clone 通过 Git 历史恢复已提交的确认正文。Git driver 注册需要显式执行，遵循[合并驱动流程](foundation/src/i18n/merge-setup.zh.md)。仅选择 Wiki 的初始化交付其配置、共享契约与 Pack，不交付 Skills、Notes 或共享文档规则。

<a id="specialized-operations"></a>

## 专项操作

| 命令 | 范围与写入 |
|---|---|
| `repo-seed change-scope --base <ref> [--head <ref>]` | 只读 JSON，报告提交 OID、唯一合并基点和四层路径。未提交改动属于当前检出。引用有歧义、多个合并基点或路径不是有效 UTF-8 时失败。 |
| `repo-seed i18n check [pairs...]` | 只读；`--cached` 要求路径并读取暂存区，`--list` 仅全量查询且不因漂移失败 |
| `repo-seed i18n confirm <pairs...>` 或 `--all` | 只在审查后写确认记录与必要 Git 快照，不翻译或证明语义正确 |
| `repo-seed i18n brief [pairs...]` | 输出双向差异和恢复基线；`--apply` 仅拼接符合约束的代码块，不确认配对 |
| `repo-seed i18n merge` | Git 四参数协议；`--probe` 检查运行时，`--resolve` 仅解决可证明安全的索引记录 |
| `repo-seed i18n check-prompt` | 检查宿主模板与包内固定示例；`--snapshot` 输出渲染请求和记录响应，不调用模型 |
| `repo-seed notes seal --base <commit>` | 显式可信变更前基线；保护旧封存，只追加准备好的新记录 |
| `repo-seed docs budgets --list` | 只读预算报告，不因超额失败 |

日常检查用 `repo-seed lint`；采用翻译提示词的项目额外运行 `repo-seed i18n check-prompt`。归档检查可用 `repo-seed lint --base <commit>` 或兼容的 `DSH_ARCHIVE_BASE_REF`，命令行优先；CI 必须提供可信基线。依赖 Git 的操作要求 `--project` 指向工作树根。撤销检查仍需遵循 Notes/i18n 退出规则，不意味着可以删除历史。

<a id="document-checks"></a>

### 文档检查

宿主可用 `docs.upgradeGuides` 登记已有迁移指南，列出 docs 范围内英文 Markdown 的确切路径。每页只声明 `kind: upgrade-guide` 与非空 description。一个一级标题后依次为 Change、Migration 两个二级标题，范围内的中文同级页对应变更、迁移。英文整份文件含元数据和标题，按空白分隔最多 500 词。目录和适用版本由宿主决定。

宿主可配置 `docs.packageReadmes`，例如 `{packages/parser/README.md: package-library}`。键使用 docs 范围内英文 README 的确切路径。按实际使用方式选择 package-group、package-reference、package-library 或 package-bundle。lint 对范围内的两种语言检查指定 kind 和非空 description。每份英文页都需要唯一的 Summary，按空白分隔，最多 100 词。叶包另需 Table of Contents 和 Dev Note；对应中文标题为概述、目录和开发备注。

docs 检查从 docs.include 与 docs.ignore 读取相对仓库根的 glob；两个列表都必需，include 不得为空。忽略的文档仍可作为入站链接目标，包括其锚点。相对目标及 Markdown 锚点必须存在，不抓取外部 URL。段落检查拒绝跨物理行拆分的正文，保留表格和代码围栏。docs.budgets 只检查列出的文件；缺失文件、无效上限及超限都会失败。

同一 docs 选择还会读取 .agents/skills 的直接子目录，将 agents/openai.yaml 与同级 SKILL.md frontmatter 对照。disable-model-invocation 与 policy.allow_implicit_invocation 必须对仅手动调用保持一致；仅手动调用的 Skill 不得将 user-invocable 设为 false。没有 agents/openai.yaml 的 Skill 不参与此元数据检查。检查报告不一致而不改写文件，也不证明 Skill 质量或实际调用支持。Skills 不是单独的检查名。新交付材料省略未选能力的说明；保留的 Skill 链接没有目标缺失豁免。

<a id="i18n-tools"></a>

### 双语输入与审查

[配对规则](foundation/assets/references/i18n/maintenance.zh.md)维护审查与恢复。i18n.include 匹配英文锚定路径，并选定配对的三个文件。ignore 允许已有三件套退出活动维护；excluded 禁止译文和 sidecar。选定的术语与提示词路径相对项目根，默认值为 .agents/references/i18n/terminology.md 与 .agents/references/i18n/translation-prompt.md。显式文件替代默认值，不回退。只读输入只允许遍历项目内的符号链接；缺失、不可读、外部、悬空及循环输入均失败。配置加载与资源写入拒绝符号链接。

任一语言都可先编辑。检查配对，审查并更新对侧，再一起确认两篇文档及其 sidecar。确认将精确的已审正文存入 Git 对象和快照 refs；缺失历史对象属于错误。显式简报要求配对不同步、完整且位于范围内；自动发现也拒绝损坏或不完整的记录。简报读取术语与确认正文，不读取提示词，也不翻译正文。可选 --apply 只写入符合条件的纯代码围栏变化，审查与确认仍是独立步骤。

提示词检查读取两项选定输入，可在无配置时验证默认文件；提供无效配置会失败。检查验证渲染、响应章节及随包样例，不调用模型。[合并设置](foundation/src/i18n/merge-setup.zh.md)维护显式 Git 注册、恢复与撤销。配对诊断标识相关源文、译文或 sidecar；语言链接问题保留原始行号，整对比较使用第 1 行。列表模式不输出文档问题，暂存模式保留文件与索引。结构检查不证明翻译忠实。

<a id="notes-archives"></a>

### Notes 与归档基线

`modules/notes/assets/references/notes/README.zh.md`维护生命周期与语义审查。Notes 检查验证生命周期/分类路径、主记录与不解释内容的同名前缀附件，以及主记录标题/章节；i18n 独立检查选定配对。问题标识项目相对文件与原始物理行，章节检查排除围栏样例。归档把主记录与全部附件作为一组封存。缺失分类无须占位目录，检查会校验每个已存在分类中的文件，不修复记录。封存前遵循`modules/notes/assets/skills/seed-notes-archive/SKILL.md`。

归档验证优先选择 --base，其次为 DSH_ARCHIVE_BASE_REF，仅在本地只读检查时默认使用已提交 HEAD。CI 与封存必须指定可信的变更前提交。空值、零值及不可读基线会失败；不含清单的有效提交代表初始空基线。若正文与清单篡改已提交进 HEAD，需使用更早的可信基线才能识别。接入保留已有归档与清单字节，仅新宿主从空清单开始。封存先校验每个已有封存，再追加新哈希，不覆盖变化的封存。

冻结路径采用历史 ignore，保留入站链接与封存校验，排除出站链接、格式与翻译维护。普通配对确认排除归档。封存新记录组前，CLI 按原 implemented 记录路径选择 i18n，检查选定配对和相关 Note 元数据，再写入封存；目标 ignore 不能绕过准备检查。已有冻结配对不重新检查，封存组不能再补附件。退出 i18n 可以保留停更附件，不承诺同步；重新启用时先检查漂移，再审阅确认。包维护者运行 pnpm run test:acceptance:notes，验证独立安装、生命周期、伪造及 clone；宿主使用自身绑定的检查。检查通过不证明语义质量或未测平台行为。

<a id="validation"></a>

## 结果与验证

源码深层路径属于内部实现细节。

包内保留运行源码、CLI 资源和来源声明。仓库测试、其清理辅助脚本与预期快照归开发检出，不随包交付。[翻译提示词样例](foundation/src/i18n/examples/translation-prompt)是安装后提示词检查的输入，继续随包保留。以下开发命令从源码工作区运行。

退出 `0` 表示完成且无问题，`1` 表示文档问题，`2` 表示配置或执行失败；init 不使用 `1`。lint 只读。`--json` 输出单个对象，包含状态、诊断、失败和实际执行范围；诊断行列从一开始。部分完成不能通过。

运行 `pnpm run lint` 做类型检查，运行 `pnpm run test:tools` 做规则与 CLI 测试；test 先构建当前源码。`pnpm run test:acceptance:package` 在临时目录打包并安装真实 tarball，再验证安装资源字节与 Markdown 链接、默认和嵌套内容根、文件保护、init 和 lint，不链接工作区依赖。这些检查不证明 Agent 阅读行为或事实质量；它们需要观察实际阅读与维护演练。它需要访问 npm registry 或已有 npm 缓存；安装失败仍报告失败。`pnpm pack --pack-destination <dir>` 生成可分发安装包。

`pnpm run test:all` 转到仓库总入口，串联构建、文档、类型检查、工具回归、整仓恢复、包安装、Notes、接入与模块裁剪验收，将日志和 JSON 结果写入 `.artifacts/`。权限测试要求非 root Linux，其他环境显式跳过相关用例。完整入口区分 `passed`、`failed` 和 `uncovered`，分别退出 0、1、2；权限用例跳过不算完整验收通过。

<a id="start"></a>

## 开发源码检出

使用 Node.js 24 及 packageManager 固定的 pnpm，从仓库根安装并检查：

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm run test:docs
```

构建后使用 node dist/cli.js 调用源码 CLI，安装宿主使用 repo-seed。

源码检出在 docs/ 维护项目架构与设计，在 .agents/notes/ 维护实际决定，在 scripts/maintenance/ 维护工具。这些仓库专用目录及根 AGENTS.md 均排除发布。根 references 和 Skills 下的各项链接到所属资产，直接编辑实际共享源。宿主实际配置和冻结 Notes 保留自身路径。

<a id="maintain-documents"></a>

维护者安装工作区依赖后，可通过 `pnpm pack --pack-destination /tmp/belveth-package` 构建安装 tarball。

验证 tarball 时，在测试宿主项目根目录安装：

```sh
npm install --save-dev /tmp/belveth-package/belveth-repo-seed-0.1.0.tgz
```

### 维护本仓库

源码文档遵循 foundation/assets/references/documentation-standard.md 及 foundation/assets/references/i18n/maintenance.md。根 .agents/repo-seed-config.yml 选择本项目实际检查和源范围，foundation/assets/repo-seed-config.yml 是宿主默认模板。确认改动配对前审查两种语言。冻结归档正文及出站链接保持不变。

<a id="checks-and-scope"></a>

### 源码检查与范围

pnpm run lint 检查全部源码、测试及维护类型，pnpm run test:tools 运行 Node 与领域回归，pnpm run test:docs 检查项目文档及交付资源。验收命令检查工作区恢复、真实包安装、Notes 和接入，pnpm run test:all 运行完整集合。CI 提供可信变更前 DSH_ARCHIVE_BASE_REF；保留归档祖先及配对快照 refs。仓库专用退出检查仍归 scripts/maintenance/。

<a id="test-ownership"></a>

### 测试归属与报告

测试、样例、权限辅助文件及 golden 输出归源码检出。Node 在 tests、foundation/tests 和 modules/*/tests 中发现 *.test.ts，Vitest 在相同目录中发现 *.spec.ts，TypeScript 同时检查源码、测试及维护工具。测试按 foundation/module 归属组织，跨领域命令测试归 tests/cli，验收归 tests/acceptance。依赖检查约束导入方向，包括没有导入的文件。i18n 清理辅助文件服务其测试消费方，移除样例前先解除别名，没有独立命令。

提示词快照测试将完整 CLI 请求/响应输出与仅留仓库的 golden JSON 比较。随包交付的八份提示词样例是另一组运行输入，由安装后的检查器读取；其路径与字节须保留。打包验收对照安装后的源码/资源，拒绝纯测试材料。整仓验收覆盖独立检出与普通 clone 恢复。

报告记录开始时间、源码提交、工作区脏状态和实际演练范围。.artifacts 下每个固定文件名以原子方式替换其上一份完整报告。验收自有临时树包含包、材料与宿主，成功时移除，失败时保留并报告位置，包括准备阶段失败。权限跳过与缺少测试汇总仍属于未覆盖。

<a id="acceptance-tests"></a>

### 独立接入验收

pnpm run test:acceptance:adoption 在新建和已有 Python 仓库中安装真实 tarball，复制选定且已适配的资源，不复制工具源码或 node_modules，创建宿主锁文件，核验交付字节、未选择能力、宿主事实、业务命令及 Git 历史。矩阵覆盖公共基础、i18n、单语/双语 Notes、完整组合及空 Notes。需要 Python 3、Git、Node、pnpm 及软件源/store 中可用的依赖，不演练已退役文档套件。

每种组合保留正常聚合与保护检查。代表性的 public/full 宿主演练链接、换行、预算及禁用检查器负例，full 宿主另测配对漂移。Notes/i18n 分支保留自身范围与生命周期检查。负对照修改并恢复安装后的 bundle，要求指定的公开诊断。窄范围 Note 格式案例仍归单元测试。生命周期分支记录保留绑定、文件身份、可信基线与 Git 配置，覆盖拒绝、替换、退役、退出、重新采用及恢复。代表性的最终状态使用普通 clone 与冻结安装；退出能力的 Python 宿主运行自身业务检查。

默认运行全部用例。SEED_ADOPTION_CASES 选择点名的定向用例，例如 new-i18n,existing-i18n；过滤后的报告不代表完整矩阵。结果覆盖 .artifacts/adoption-acceptance.json，保留 stdout、stderr、预期/实际退出码、生命周期身份及前后状态。预期失败属于有效结果。真实宿主退出前提归 scripts/maintenance/README.md。脚本化验收不证明 Agent 读取、翻译质量、任意配置合并、发布或远端 CI，语义审查仍需判断持续义务。

<a id="source-and-limits"></a>

## 来源与许可

本包基于 Inkeep OpenKnowledge 的 `d167c0252601810781c408417c65b215ccee846f` 适配，采用 GPL-3.0-or-later。参见 [NOTICE](NOTICE) 与 [LICENSE](LICENSE)。MIT 来源材料保留原许可条款，根目录收拢不重授其许可。DSH 工具和资源保留[完整 MIT 原许可及来源署名](NOTICE)。不提供通用插件 API。支持的工具链为 Node.js 24 或更新版本。
