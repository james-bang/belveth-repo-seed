---
description: "设计 foundation 基础能力、宿主配置及 Wiki/Notes 模块与保持行为的分批迁移。"
---

# Repo Seed 文档基础重构设计

[English](2026-11-11-document-foundation-refactor.md) | 中文

## 摘要

维护者通过本方案将文档格式、横向 i18n、文档/Skills 检查、配置和资源交付收拢到同包内的 foundation。Wiki 和 Notes 归 modules 并复用基础能力，宿主配置选择启用检查、政策值及双语路径。重构保持宿主文件、公开命令与检查行为，按批次验证后交付。

- 日期：2026-11-11。
- 状态：proposed；本方案尚未实施，设计检查不代表运行时重构已通过验收。
- 源码基线：`c474ff0da5b59c6c30a7f00ac8ae7ef3318440e1`。
- 决定归属：[共享文档基础提案](../../.agents/notes/proposed/architecture/2026-11-11-document-foundation-refactor.zh.md)。
- 当前实现：[架构说明](../architecture.zh.md)与[包契约](../../packages/repo-seed/README.zh.md)；产品目标沿用 [MVP 设计](2026_10_16-01-BelVeth-MVP知识维护设计.md)。

## 目录

- [范围与成功标准](#scope)
- [目标依赖与职责](#architecture)
- [i18n 范围与启用](#i18n-scope)
- [目标目录和迁移映射](#layout)
- [解析、协议和交付边界](#contracts)
- [分批实施与验证](#delivery)
- [决定关系与取舍](#decisions)

<a id="scope"></a>

## 范围与成功标准

本次调整同一个 `@belveth/repo-seed` 包的内部职责、直接调用、测试归属及活动文档。交付后，foundation 不得导入 modules 或命令入口；它维护可复用的配置化操作。Wiki 和 Notes 移入 `src/modules/` 并保留自己的领域规则，宿主配置拥有实际范围与政策值。i18n 协议归 foundation，服务多个上层能力。资源适配不再为 Git blob 哈希依赖 i18n；Notes 与 i18n 复用同一份哈希实现。

成功意味着公开命令、配置语义、诊断、持久格式和安全边界等价，且依赖方向可以由测试约束。包内源码及 launcher 路径按下文显式迁移；宿主资源位置保留，受影响的链接及配对记录同步更新。现有独立安装、整仓恢复、Notes 生命周期及完整 26 组接入和 74 个生命周期场景继续成立；数字用于核对场景身份，不能代替实际断言。

独立 npm 包、插件接口、统一服务容器、通用文档对象、解析行为统一、依赖升级和宿主数据迁移均不在本次范围。完整 Wiki 正文、维护提交索引和新的产品命令仍按原 MVP 单独验收。不得为了结构图让 Notes 或普通双语文档新增 OKF 必填字段。

<a id="architecture"></a>

## 目标依赖与职责

目标源码只设两类实现归属：foundation 提供可复用、可配置的基础能力，modules 放 Wiki 和 Notes。CLI 选择普通函数调用并呈现结果，宿主配置提供实际范围和政策值。

```text
host .agents/config/ → foundation/config → selected scopes and policies

CLI: arguments, presentation, exit codes and fixed wiring
  ├─ foundation: configured checks, Skills metadata, i18n and resources
  └─ modules/wiki, modules/notes → foundation

CLI supplies selected ordinary calls → foundation/checks/run.ts → results
assets → foundation/resources → host files
```

### Foundation

foundation 维护 Markdown 解析、Frontmatter 边界、链接、文档 ID 与 Markdownlint，YAML 读取与原文定位，Schema 编译与校验，OKF 格式规则，双语配对、审查、确认、恢复及合并，项目文档检查，Skills 调用元数据检查，配置加载，以及资源读取、适配和初始化。仓库访问与诊断提供实际共享的支撑机制。

项目文档检查归 `foundation/checks/docs/`：范围计算、链接豁免、硬换行检查、预算和违规构建都是可配置的通用行为。`foundation/skills/` 检查调用元数据，不运行 Skills，也不引入 Agent 运行时。`foundation/config/` 维护既有根配置和配置文件访问约束；专用清单由消费能力解析，config 不导入 i18n、checks 或 modules。`foundation/resources/` 读取 Pack 树、适配资源链接，并执行现有缺失文件计划。Wiki/Notes 专有的内容根映射与资源选择仍归相应模块，沿用已有文件 Map 表达。

foundation 操作入口接收显式项目根，可以通过基础层代码加载自己需要的配置。暂存检查与合并保留各自输入平面规则。独立 i18n 操作不得新增对 Wiki 设置或无关 `config.yml` 校验的依赖。纯格式解析器不读取项目配置；导入任何能力都不自动检查，也不写入文件、Git refs 或配置。CLI 选项解析及文本/JSON 呈现留在命令入口，不再单设 operations 层或 i18n 应用转发文件。

仓库访问与诊断位于格式及更高层配置能力之下。OKF 使用 Markdown/YAML、Schema 和诊断；i18n 使用 Markdown、仓库访问和诊断，不导入 OKF 或 modules。检查、Skills、配置和资源使用这些机制，不接管 Wiki 或 Note 生命周期规则。沿用规则数组和明确的普通函数，不增加插件发现、提供者注册、服务容器或通用文档对象。

### 模块与 CLI 组合

| 所属 | 职责 | 使用 foundation 的部分 |
|---|---|---|
| `modules/wiki/` | 内容根、Wiki 默认政策、Schema 映射、检查顺序、结果聚合及 Wiki 专有资源选择 | Markdown、YAML、Schema、OKF、配置、资源和诊断；配置路径可以使用 i18n |
| `modules/notes/` | 分类、状态/章节、替代关系、生命周期、可信归档基线、封存及 Notes 专有资源选择 | 仓库访问、配置、资源和诊断；配置路径可以使用 i18n，不为生命周期检查新增 Markdown/OKF 解析 |
| `foundation/` | 可复用格式、检查、双语、元数据、配置及交付行为 | 内部直接调用，不导入 modules 或 CLI |
| `cli.ts` | 参数、选定的固定调用、包路径输入、呈现和退出码 | 直接调用 foundation 与两个模块，不放内容规则 |
| 宿主 `.agents/config/` | 启用哪些检查、实际路径、豁免、限额及双语范围 | 由对应基础能力消费的数据 |

聚合 lint 时，CLI 按配置顺序组合现有有限检查，将普通操作函数交给 `foundation/checks/run.ts`。执行器独立执行并聚合结果，包含调用方提供的 Wiki、Notes 函数；它不导入、发现或注册模块。这样保留显式组合，不使 foundation 依赖 modules，也不把全部 lint 政策塞进 CLI。共享 i18n 检查对每组选定配对只执行一次。

`checks: docs` 保持现有名称和组合，仍包含链接、硬换行、预算及 Skill 元数据。`skills` 不成为新的公开检查名。仓库 glob 与 OKF `appliesTo` 保持不同语义，已配置文档范围、模块范围和双语范围分别维护。

### 配置文件

配置加载代码归 `src/foundation/config/`；宿主配置值继续放在其项目根，不复制到包源码。现有文件名与字段保持不变：

```text
.agents/config/
├─ config.yml
├─ docs/
│  ├─ markdown-scope.manifest.json
│  └─ doc-budgets.manifest.json
└─ i18n/
   └─ translation-pairing.manifest.json
```

配置树与维护交付模板的 `assets/` 分开。本次不增加第二份配置清单、按模块重复的 i18n 开关或推测性字段。模块格式规则和生命周期证据不属于配置值：实际 Notes、冻结归档及其清单保留现有宿主位置。`modules/` 归类的是可执行源码，不是宿主文档或历史数据。

<a id="i18n-scope"></a>

## i18n 范围与启用

i18n 是上层模块可独立使用的基础能力。Wiki 使用它，不要求 Notes、Skills、源码注释或每份 Markdown 都改为双语。运行时归属、CLI 命令组和可选交付资源组表达不同事项：保留 `repo-seed i18n` 和现有 i18n 接入材料，不要求它成为上层独立领域。

沿用 `.agents/config/i18n/translation-pairing.manifest.json` 作为活动双语范围的唯一归属。按模块启用，就是纳入该模块的实际文档路径；按局部启用，就是纳入子目录或文件。Wiki 改过内容根时使用实际配置路径。不增加并行的 `modules` 开关，不从 `checks` 推导内容归属，也不因安装 foundation 自动将所有文档纳入。具名模块简写在实际配置使用需要时再考虑。

下面沿用现有清单字段，为 Wiki 与指定指南启用双语，Notes 不在活动双语范围：

```json
{
  "include": ["wiki/**/*.md", "docs/guide/**/*.md"],
  "ignore": ["wiki/vendor/**", "wiki/generated/**"],
  "excluded": ["wiki/AGENTS.md"]
}
```

| 选择 | 含义 |
|---|---|
| 匹配 `include`，不匹配 `ignore` 或 `excluded` | 要求完整 `.md`、`.zh.md`、`.i18n.yaml` 三件套及现有配对规则 |
| 不在 `include`，或匹配 `ignore` | 不做活动配对检查；所属内容政策允许时可保留已有材料 |
| 在扫描范围内匹配 `excluded` | 配对格式例外，禁止译文和 sidecar；条目是精确文件或目录前缀，不是 glob |
| `config.yml` 的 `checks` 选中 `i18n` | 聚合 lint 执行已配置的双语检查；它是执行选择，不是内容范围或架构模块声明 |

基础配置与 i18n 入口把同一份已解析范围提供给 lint、显式 check/confirm/brief、跨语言链接及合并，CLI 选择操作，不再经过独立应用转发文件。保留每个操作原有的输入平面规则：暂存检查读取索引清单，合并保持既有索引/工作区选择。局部 lint 将请求路径与双语范围取交集，每组配对只检查一次。显式操作拒绝范围外的配对。关闭聚合检查不能隐式取消宿主的双语义务。

收缩范围不删除或重新确认正文，不移除快照 refs，也不注册或撤销 Git driver。既有双语 Notes 退出前遵循 [Notes/i18n 独立性决定](../../.agents/notes/implemented/process/2026-09-22-notes-i18n-decoupling.zh.md)：提交经审查配对，删除活动译文和 sidecar，修复链接并保留冻结历史。本仓库继续履行当前声明的双语义务；示例用于说明宿主配置，不改变本仓库范围。不增加新的语言配对格式或自动翻译服务。

<a id="layout"></a>

## 目标目录和迁移映射

源码区分基础能力与产品模块。foundation 保留格式/支撑七组，补入可配置检查、Skills 元数据、配置和资源；根下不再另放 checks、skills、operations 或 i18n 实现。下列文件名是迁移目标，不表示已实施。

```text
packages/repo-seed/
├─ bin/
│  └─ merge-translation-pairing-driver.sh
├─ assets/                           existing host rules and templates
└─ src/
   ├─ foundation/
   │  ├─ markdown/                   parsing, links, IDs and Markdownlint
   │  ├─ yaml/                       data reading and source positions
   │  ├─ schema/                     compilation, dialects and validation
   │  ├─ okf/                        knowledge-format rules and execution
   │  ├─ i18n/                       configured bilingual operations and examples
   │  ├─ checks/
   │  │  ├─ run.ts                  independent execution and result aggregation
   │  │  └─ docs/                   scope, links, wrapping and budgets
   │  ├─ skills/                     invocation-metadata checks
   │  ├─ config/                     host configuration loading and validation
   │  ├─ resources/                  Pack reading, adaptation and initialization
   │  ├─ repository/                 paths, discovery and Git blob hashes
   │  └─ diagnostics/                positions, diagnostics and operation results
   ├─ modules/
   │  ├─ wiki/                       Wiki scope, defaults and orchestration
   │  └─ notes/                      Note lifecycles and frozen-history checks
   ├─ cli.ts                         command boundary and fixed composition
   └─ package-path.ts                package location shared by src and dist
```

| 当前归属 | 目标与处理 |
|---|---|
| [markdown/markdown.ts](../../packages/repo-seed/src/markdown/markdown.ts) | 移至 `foundation/markdown/parse.ts`，先保留解析结果和所有原文 offsets |
| [markdown/verify-md-links.ts](../../packages/repo-seed/src/markdown/verify-md-links.ts) | 配置化检查归 `foundation/checks/docs/`；现有纯锚点、slug 和链接结构能力提取到 `foundation/markdown/links.ts`，保留原文顺序与位置 |
| `markdown/markdown-scope.ts`、`conditional-links.ts`、`verify-md-wrap.ts`、`verify-doc-budgets.ts` | 移至 `foundation/checks/docs/`；保留既有清单语义、豁免、限额及单次检查缓存 |
| [repository/repo-files.ts](../../packages/repo-seed/src/repository/repo-files.ts) | 移至 `foundation/repository/files.ts`，不替换现有 glob 语义 |
| [config.ts](../../packages/repo-seed/src/config.ts) 的纯路径函数与 `yamlData` | 分别移至 `foundation/repository/paths.ts` 和 `foundation/yaml/parse.ts`；配置 schema、兼容默认选择及旧根迁移拒绝归 `foundation/config/` |
| [result.ts](../../packages/repo-seed/src/result.ts) 及通用诊断类型 | 移至 `foundation/diagnostics/result.ts` 与 `types.ts`，同步全部调用者，保留公开结果及内部/外部位置的区别 |
| i18n 与 Notes 的 `gitBlobHash`，及 resources 的跨域哈希导入 | 合为 `foundation/repository/git-blob.ts`；Git snapshot refs 仍归 i18n 协议，归档 SHA-256 仍归 Notes |
| i18n 的配对、记录、链接、分块、术语、简报、提示词、Git 和合并实现 | 可复用行为移入 `foundation/i18n/`；严格 sidecar、快照 refs 和显式写入语义是这项能力的组成部分 |
| 现有 i18n 工具内的宿主清单读取、术语默认路径及包内提示词样例输入 | 基于显式项目根，通过基础配置/i18n 加载选定范围；CLI 解析选项并提供包路径，不再单设 operations 文件 |
| Skills 元数据检查器 | 归 `foundation/skills/`，保留 source、诊断、当前默认根及 `checks: docs` 选择方式 |
| 根 `lint.ts`、`seed.ts`、`resources.ts`、`pack.ts` | 可复用执行/聚合归 `foundation/checks/run.ts`，Pack 读取、适配与初始化归 `foundation/resources/`；CLI 提供固定调用，模块提供各自领域资源计划 |
| 现有 i18n README、合并配置说明及八份提示词样例 | 随能力归入 `foundation/i18n/`；样例正文保持字节，同步链接、包内定位及已声明语言范围 |
| 现有 shell 合并驱动 | 移至包级 `bin/merge-translation-pairing-driver.sh`；同步相对 bundle 定位、包交付范围和显式 Git 配置说明 |
| Wiki 的 `frontmatter.ts`、`frontmatter-validate.ts`、`applies-to.ts`、`doc-extensions.ts` | 边界切分归 `markdown/frontmatter.ts`，校验归 `schema/validate.ts`，文档 ID 匹配归 `markdown/document-id.ts`，扩展名归 `markdown/extensions.ts`；YAML 语法与字段定位归 `yaml/positions.ts`，保留不同解析约束 |
| Wiki 的 `markdown-config.ts`、`markdownlint-runner.ts` | 移至 `foundation/markdown/lint/config.ts` 与 `run.ts`；`modules/wiki/default-config.ts` 保留默认政策 |
| Wiki 的 `okf-*`、`okf-frontmatter/`、`okf-project/`、`rules/`、`reserved-docs.ts` | 移入 `foundation/okf/`，保持规则 ID、固定数组、作用范围和执行错误 |
| [wiki/types.ts](../../packages/repo-seed/src/wiki/types.ts) | 按实际消费者拆分诊断、Markdownlint、Schema 和 OKF 类型；不把旧展示类型升级成公共 API |
| [wiki/lint.ts](../../packages/repo-seed/src/wiki/lint.ts) 及剩余 Wiki 专有源码/说明 | 移至 `modules/wiki/`，保留范围、默认政策和编排，复用 foundation |
| 现有 Notes 源码与模块说明 | 移至 `modules/notes/`，保留协议和可信基线检查；实际 Notes、归档及封存清单不移动 |
| 测试 | 共享及政策测试归 `tests/foundation/`，Wiki/Notes 测试归 `tests/modules/wiki/` 和 `tests/modules/notes/`，外层验收保留原职责 |

仓库访问与诊断两个支撑分组只收录实际共享机制。Git blob 哈希归仓库访问，快照 refs 政策仍归 i18n。`appliesTo` 匹配去扩展名的文档 ID，因此与 Markdown 文档标识归位，供 Schema、OKF 复用，不与仓库路径 glob 合并。Markdownlint 执行与原生配置共同组成 Markdown 的一个子能力。不为填满目录增加通用 `core`、`common`、`utils`、根统一导出或新的公共接口。

所有移动都在同一批同步 imports、直接消费者、嵌入脚本 URL、活动文档和配对记录。最终源码根只保留 foundation、modules、CLI 和包定位锚点，不保留旧根 i18n、Wiki、Notes、checks、Skills 或 operations 实现。foundation 维护唯一双语实现，配置化入口直接加载所需输入。模块说明/样例随代码归属，外部进程 launcher 归包级 `bin/`。临时委托只服务原子迁移，不能将过渡状态视为完成目标。

<a id="contracts"></a>

## 解析、协议和交付边界

### 解析兼容

[通用 Markdown 解析](../../packages/repo-seed/src/markdown/markdown.ts)使用 `fromMarkdown + GFM`；[OKF 执行器](../../packages/repo-seed/src/wiki/okf-runner.ts)使用 `unified + GFM + YAML Frontmatter`。相同 Frontmatter 在两条管线中可以产生不同节点、标题和链接。此次保留两种语义入口，不建立全局文档对象，也不让所有调用方切换到其中一种解析方式。

YAML 的配置读取、Frontmatter 语法检查和字段定位保持原有错误策略与选项。特别是 [i18n sidecar](../../packages/repo-seed/src/i18n/translation-pairing-record.ts)继续使用严格的两份 Markdown 文件名与两个 40 位哈希协议，不能替换为通用 YAML 解析。Notes 状态和章节继续按自身文本格式检查。

OKF 内置字段定义继续随代码交付，Markdown 契约继续供人和 Agent 阅读。`okf-frontmatter/paths.ts` 中的 `.agents/config/okf` 当前只是内部输入标签，不代表要创建的宿主目录。重构不引入额外 Schema 生成器；无消费标签或导出的删除另做定向证明，不混入位置迁移。

### 可观察行为

保持现有参数、有限 `checks`、默认选择、局部范围和 0/1/2 退出语义。公开诊断的 `file`、`source`、`code`、`severity`、`message`、从 1 开始的行列、执行覆盖及顺序保持一致；内部范围继续从 0 开始，转换只在既有边界发生。失败的 `path/base` 保持独立。

YAML 语法错误仍阻止该文档的 OKF 与 Schema 检查，Markdownlint 仍独立运行。配置和 Schema 编译失败仍在文档检查前报告。规则抛错仍属于执行失败，聚合仍保留此前发现和其他领域结果。诊断差异不能靠刷新 golden 输出消除。

只读操作保持正文、索引、refs 和 Git 配置不变。显式 confirm、apply、merge 与 seal 保持原有写入范围；搬动代码不重新确认宿主配对、不重算旧封存，也不自动注册 Git driver。Notes 历史检查仍可在局部 lint 时全局执行。

### 安装与资源

包名、`repo-seed` 命令、`dist/cli.js`、Node 版本要求和单包交付方式保持不变。`assets/` 的 116 份现有跟踪资源保持宿主交付位置；本次只调整指向迁移后实现、说明或 launcher 的链接及对应双语记录，无关资源正文保持字节，每项变化都须列入范围核对；[通用契约](../../packages/repo-seed/assets/common/SCHEMA.md)、Wiki Pack 与 docs/.agents 的宿主映射无需跟随代码镜像重排。资源 AST 链接适配和交付版本 sidecar 计算保持原语义，不引入第二份材料清单或模板引擎。

新的合并 launcher 为 `bin/merge-translation-pairing-driver.sh`，定位 `../dist/cli.js`，保留运行时不可用时的既有冲突行为。包交付范围加入 `bin`，不新增 npm 命令。i18n 源码及说明的正式链接指向 `src/foundation/i18n/`，八份运行样例移至 `src/foundation/i18n/examples/translation-prompt/` 并保持字节；提示词预期 JSON 不变。纯测试继续不随包安装，真实 tarball 必须匹配当前对应源码和资源。

这是一项显式安装路径迁移。已有 Git 配置可能写入旧 shell 路径，已交付 Markdown 可能链接旧源码。更新随包配置说明与模板，在新安装及基线包升级中验证，并说明既有宿主如何自行迁移注册、刷新受影响的链接。保留无关 Git 配置与属性，初始化不静默改写它们；宿主完成注册迁移前保留旧安装版本。CLI 名称、driver 配置键、配对记录、快照 refs 和封存格式不变。最终设计不承诺旧深层源码路径兼容，也不无限保留 `src/i18n/`；已知注册尚未迁移时必须如实报告缺口。

[package-path.ts](../../packages/repo-seed/src/package-path.ts)同时服务源码与 bundle，保留在 src 根。CLI 将它解析出的包/资源路径传给 foundation。seed 行为归 `foundation/resources/`，把当前基于 `import.meta.url` 的资源定位改为接收这个显式输入；不得在搬动文件后调整相对父级数量，也不得让基础层导入根定位锚点。公开 CLI 入口保持兼容，上文明示的已知源码/launcher 路径需要迁移；未知内部源码深层导入不在兼容承诺内。原先指向 `src/notes/`、`src/wiki/` 且仍有效的资源链接也须承接到 `src/modules/` 新归属。

许可署名、已封存 Notes 的字节和位置、manifest、已有确认对象与 refs、历史引用的提交/原路径/锚点均保留。来源历史继续使用既有留档提交，不刷新迁移哈希或恢复旧副本。冻结 Notes 的历史源码链接保持原样，目标按对应 Git 版本读取，不恢复为当前源码副本。

<a id="delivery"></a>

## 分批实施与验证

实施前记录 HEAD、暂存与未暂存差异、保护文件哈希，并在临时位置保存基线构建包和代表性正负诊断。已有可核验报告可作为历史证据，不能据此宣称修改后的版本通过。保留用户已有工作，每批只暂存经过清单和内容核对的本批改动。

建议按下表推进，每批采用 PDCA、独立 Fresh Review 和范围明确的提交；实施仍需另行开始。源码或工具批次均运行现有 `pnpm run lint`、`pnpm run test:tools`，文档变化运行 `pnpm run test:docs`，定向用例补充而不替代这些项目要求。

| 批次 | 原子改动和结束条件 | 重点验证 |
|---|---|---|
| 1：共享机制与配置 | 建立仓库访问/诊断，现有根配置加载器归 foundation，加入依赖测试并更新消费者；YAML 入口在抽取前保持既有语义 | 路径边界、glob、默认值/旧根拒绝、Notes 哈希、配对恢复及真实依赖方向 |
| 2：格式与配置化检查 | 抽取 Markdown/YAML 及必要类型；文档政策归 `foundation/checks/docs/`，元数据归 `foundation/skills/`；提取真实结果执行器，保持顺序 | 解析差异、位置、链接、预算、Skill 元数据、选定范围及失败聚合 |
| 3：Schema、OKF 与 Wiki | 归位格式校验/规则，剩余 Wiki 源码/说明归 `modules/wiki/`；默认值和内容专有政策保留模块内 | Schema 方言、原生配置、ID、index/log、MDX、规则抛错及 Wiki 诊断等价 |
| 4：横向 i18n | 协议/说明/样例归基础层，配置化入口直接调用，launcher 归 bin，同步指定资源/记录；撤掉旧 i18n 源码，不设 operations 转发 | 局部/不启用范围、暂存/合并输入、简报、确认/合并、退出/重新采用、快照及 launcher 行为 |
| 5：Notes 模块 | Notes 源码/说明和测试归模块，同步活动链接及动态路径；实际 Note 数据与冻结历史留原处 | 单语/双语生命周期、可信基线、封存、恢复、精确诊断及冻结字节不变 |
| 6：资源与 CLI 闭合 | Pack 读取/适配/init 归基础层，显式传入包路径，CLI 组合模块资源计划与选定检查，撤掉剩余根实现并验证真实交付 | `test:acceptance:package`、src/bundle 定位、dry-run/重复初始化、字面样例、限定链接、新安装/基线升级注册、模块回调聚合及无向上导入 |
| 7：整体收尾 | 验证最终宿主恢复、Notes 和全部接入，更新现行架构与决定状态 | 一次完整 `pnpm run test:all`，保留全部既有 26 组接入和 74 个生命周期，新增范围/组合场景单独报告，并核对保护哈希 |

一次失败的负例必须能证明目标规则确实被执行：保留禁用实现和移除声明两种负对照，以及恢复后的精确诊断。CLI 用于抛错的 esbuild 路径匹配、安装后 bundle 函数注入、合并测试手工复制的源码树、Notes 范围盘点脚本中的 URL 都要随迁移核对，不能只搜索静态 imports。迁移后的 shell launcher 同时验证 bundle 可用和运行时不可用两条路径，保留冲突结果。升级验收证明旧注册路径需要迁移，且显式迁移后的注册可用，不自动修改宿主配置。

依赖约束测试从第一批建立，随各批检查运行。它读取实际源码 imports，禁止 foundation 引入本包 foundation 以外的源码或测试树，并检查其静态循环。仓库访问与诊断不得导入文档格式或 i18n 能力，OKF 与 i18n 不得相互导入。模块调用只由 CLI 组合，基础检查接收传入的普通函数，不导入模块。模块之间不相互导入，模块和基础层都不导入 CLI/包定位代码。下移函数所需的诊断和输入类型必须同批归位，不能通过临时导入 `wiki/types.ts` 过渡。该测试只保护依赖方向；动态脚本、真实安装和副作用仍由对应外层验收证明。测试只保留一份实现，不复制基础代码来让旧路径通过。

完整总报告保留 `passed`、`failed`、`uncovered`；权限跳过和缺少汇总不能计作全通过。过滤接入运行仅供开发诊断，不能作为完整矩阵验收。资源出现已声明链接/记录迁移之外的差异，或解析基准、规则 ID、可见位置、宿主数据及封存哈希出现差异时停止本批，定位后修复或还原本批工作；不得降低测试或改写冻结证据。已提交批次通过正常后续提交修复或撤销，保留无关工作与提交历史。

### 本轮设计验证边界

本方案依据源码、静态依赖、交付链接、当前测试和历史决定编写；当前 launcher 与交付链接证明需要安装路径迁移；只读试验核对解析差异与示例范围选择。设计交付只运行文档与配对检查。上述实施批次和完整验收属于未来工作，本轮不报告它们已通过。

<a id="decisions"></a>

## 决定关系与取舍

| 既有决定 | 设计通过并实施后的关系 |
|---|---|
| [Wiki 运行时归属](../../.agents/notes/implemented/architecture/2026-11-10-wiki-runtime-ownership.zh.md) | 旧根 Wiki 源码归属替换为 `modules/wiki/`，通用格式归基础层；保留编排、诊断、许可及显式消费方迁移 |
| [脚本职责](../../.agents/notes/implemented/process/2026-09-22-script-responsibility-layout.zh.md) | 部分替代通用 Markdown、repository 的源码位置；保留维护工具/测试不交付、直接调用及宿主保护 |
| [统一 CLI](../../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.zh.md) | 延续单包、有限检查选择、唯一资源源文件、显式宿主和安全退出 |
| [固定 MVP 提案](../../.agents/notes/proposed/architecture/2026-10-16-belveth-mvp-integration.zh.md) | 将 i18n 放入基础层，保留产品固定组合、五类 Wiki 实质内容与维护索引验收 |
| [Notes/i18n 独立性](../../.agents/notes/implemented/process/2026-09-22-notes-i18n-decoupling.zh.md) | 延续可选活动双语维护、两语同权、显式退出/重新采用与冻结历史保护 |
| [测试维护](../../.agents/notes/implemented/testing/2026-11-10-test-maintenance-scope.zh.md)及[源码/测试分离](../../.agents/notes/implemented/process/2026-11-10-test-source-separation.zh.md) | 更新测试位置，保留独特行为、负例、安装字节和仅仓库测试的理由 |

当前提案不将任何旧决定标为已被实现替代，也不归档或删除已有 Notes。实施时逐批更新事实；只部分替代的决定保持活动并交叉引用，冻结历史不参与改写。

保留现有位置能减少内部路径改动，但无法表达共享格式的独立归属。拆多个包或引入插件会增加当前没有消费者需要的公共协议；本方案选择同包普通函数。统一全部解析器可以减少入口，但已观察到 Frontmatter 语义差异，因此另列行为变更。i18n 协议跨范围服务上层能力，因此归 foundation；宿主范围选择仍是由基础配置加载的显式数据。将其保留为上层领域，或在每个领域分别启用，会遮蔽这种关系并可能重复检查。

## 开发备注

无。
