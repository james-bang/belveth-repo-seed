---
description: "设计 foundation 基础能力、宿主配置及 Wiki/Notes 模块与保持行为的分批迁移。"
---

# Repo Seed 文档基础重构设计

[English](2026-11-11-document-foundation-refactor.md) | 中文

## 摘要

维护者通过本方案将文档格式、横向 i18n、文档/Skills 检查、配置和资源交付收拢到同包内的 foundation。Wiki 和 Notes 归 modules 并复用基础能力，宿主配置选择启用检查、政策值及双语路径。重构保留宿主正文和无关文件、公开命令与检查行为，按批次验证后交付。

- 日期：2026-11-11。
- 状态：implemented；第 0–8 批及未过滤组合验收已完成，验证及边界见[已实施决定](../../.agents/notes/implemented/architecture/2026-11-11-document-foundation-refactor.zh.md)。
- 源码基线：`c474ff0da5b59c6c30a7f00ac8ae7ef3318440e1`。
- 决定归属：[共享文档基础决定](../../.agents/notes/implemented/architecture/2026-11-11-document-foundation-refactor.zh.md)。
- 当前实现：[架构说明](../architecture.zh.md)与[包契约](../../packages/repo-seed/README.zh.md)；产品目标沿用 [MVP 设计](2026_10_16-01-BelVeth-MVP知识维护设计.md)。

后续内部归属遵循已实施的[六领域设计](2026-11-11-foundation-domain-refactor.zh.md)；本记录保留原源码基线与迁移方案。

当前交付文档遵循[文档套件退役决定](../../.agents/notes/implemented/simplification/2026-11-11-optional-document-bundles-retirement.zh.md)。本设计保留原源码基线及该次重构的验收证据。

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

成功意味着公开命令、范围/政策语义、文档诊断、配对/封存格式和安全边界等价，且依赖方向可以由测试约束。运行配置按显式格式迁移合一，配置错误改为指向统一文件及分区；包内源码及 launcher 路径也按下文显式迁移；旧独立配置文件以外的宿主资源位置保留，受影响的链接及配对记录同步更新。现有独立安装、整仓恢复、Notes 生命周期及完整 26 组接入和 74 个生命周期场景继续成立；数字用于核对场景身份，不能代替实际断言。

独立 npm 包、插件接口、统一服务容器、通用文档对象、解析行为统一、依赖升级和正文/确认/封存数据迁移均不在本次范围。完整 Wiki 正文、维护提交索引和新的产品命令仍按原 MVP 单独验收。不得为了结构图让 Notes 或普通双语文档新增 OKF 必填字段。

<a id="architecture"></a>

## 目标依赖与职责

目标源码只设两类实现归属：foundation 提供可复用、可配置的基础能力，modules 放 Wiki 和 Notes。CLI 选择普通函数调用并呈现结果，宿主配置提供实际范围和政策值。

```text
host .agents/repo-seed-config.yml → foundation/config → selected scopes and policies

CLI: arguments, presentation, exit codes and fixed wiring
  ├─ foundation: configured checks, Skills metadata, i18n and resources
  └─ modules/wiki, modules/notes → foundation

CLI supplies selected ordinary calls → foundation/checks/run.ts → results
assets → foundation/resources → host files
```

### Foundation

foundation 维护 Markdown 解析、Frontmatter 边界、链接、文档 ID 与 Markdownlint，YAML 读取与原文定位，Schema 编译与校验，OKF 格式规则，双语配对、审查、确认、恢复及合并，项目文档检查，Skills 调用元数据检查，配置加载，以及资源读取、适配和初始化。仓库访问与诊断提供实际共享的支撑机制。

项目文档检查归 `foundation/checks/docs/`：范围计算、链接豁免、硬换行检查、预算和违规构建都是可配置的通用行为。`foundation/skills/` 检查调用元数据，不运行 Skills，也不引入 Agent 运行时。`foundation/config/` 维护既有根配置和配置文件访问约束；专用配置分区由消费能力校验，config 不导入 i18n、checks 或 modules。`foundation/resources/` 读取 Pack 树、适配资源链接，并执行现有缺失文件计划。Wiki/Notes 专有的内容根映射与资源选择仍归相应模块，沿用已有文件 Map 表达。

foundation 操作入口接收显式项目根，可以通过基础层代码加载自己需要的配置。暂存检查与合并保留各自输入平面规则。统一 YAML 语法必须合法，独立 i18n 操作校验自身分区，不要求无关 Wiki 设置完整。纯格式解析器不读取项目配置；导入任何能力都不自动检查，也不写入文件、Git refs 或配置。CLI 选项解析及文本/JSON 呈现留在命令入口，不再单设 operations 层或 i18n 应用转发文件。

仓库访问与诊断位于格式及更高层配置能力之下。OKF 使用 Markdown/YAML、Schema 和诊断；i18n 使用 Markdown、仓库访问和诊断，不导入 OKF 或 modules。检查、Skills、配置和资源使用这些机制，不接管 Wiki 或 Note 生命周期规则。沿用规则数组和明确的普通函数，不增加插件发现、提供者注册、服务容器或通用文档对象。

### 模块与 CLI 组合

| 所属 | 职责 | 使用 foundation 的部分 |
|---|---|---|
| `modules/wiki/` | 内容根、Wiki 默认政策、Schema 映射、检查顺序、结果聚合及 Wiki 专有资源选择 | Markdown、YAML、Schema、OKF、配置、资源和诊断；配置路径可以使用 i18n |
| `modules/notes/` | 分类、状态/章节、替代关系、生命周期、可信归档基线、封存及 Notes 专有资源选择 | 仓库访问、配置、资源和诊断；配置路径可以使用 i18n，不为生命周期检查新增 Markdown/OKF 解析 |
| `foundation/` | 可复用格式、检查、双语、元数据、配置及交付行为 | 内部直接调用，不导入 modules 或 CLI |
| `cli.ts` | 参数、选定的固定调用、包路径输入、呈现和退出码 | 直接调用 foundation 与两个模块，不放内容规则 |
| 宿主 `.agents/repo-seed-config.yml` | 启用哪些检查、实际路径、豁免、限额及双语范围 | 由对应基础能力消费的数据 |

聚合 lint 时，CLI 按配置顺序组合现有有限检查，将普通操作函数交给 `foundation/checks/run.ts`。执行器独立执行并聚合结果，包含调用方提供的 Wiki、Notes 函数；它不导入、发现或注册模块。这样保留显式组合，不使 foundation 依赖 modules，也不把全部 lint 政策塞进 CLI。共享 i18n 检查对每组选定配对只执行一次。

`checks: docs` 保持现有名称和组合，仍包含链接、硬换行、预算及 Skill 元数据。`skills` 不成为新的公开检查名。仓库 glob 与 OKF `appliesTo` 保持不同语义，已配置文档范围、模块范围和双语范围分别维护。

### 配置文件

以 `.agents/repo-seed-config.yml` 作为唯一运行配置文件。将旧入口 `.agents/config/config.yml` 与三份 JSON 清单合入其中，保留根 `checks`、`content`、`pack`、`schemas` 的含义，增加 `docs`、`i18n` 分区。配置加载代码归 `src/foundation/config/`，宿主配置值仍留在其项目根。

| 基线输入 | 统一后位置 |
|---|---|
| 现有 `.agents/config/config.yml` 字段 | 在新文件保留根字段 |
| `docs/markdown-scope.manifest.json` | `docs.include`、`docs.ignore` |
| `docs/doc-budgets.manifest.json` | `docs.budgets`，保留每个路径及限额 |
| `i18n/translation-pairing.manifest.json` | `i18n.include`、`ignore`、`excluded` 及可选 `terminology` |

下方格式用于说明范围选择，不替换本仓库实际范围：

```yaml
checks: [docs, notes, i18n]

docs:
  include: ["README*.md", "AGENTS.md", "docs/**/*.md", "wiki/**/*.md", ".agents/notes/**/*.md"]
  ignore: [".agents/notes/archived/**"]
  budgets:
    AGENTS.md: 1950

i18n:
  include: ["wiki/**/*.md", "docs/guide/**/*.md"]
  ignore: ["wiki/vendor/**", "wiki/generated/**"]
  excluded: ["wiki/AGENTS.md"]
```

合并文件，不合并范围。`docs.include` 决定文档检查，`i18n.include` 按英文基准路径选择活动配对。各自 glob、排除规则、预算和术语路径保持语义。不再增加按模块重复的启用开关、文件继承、第二覆盖来源或新的配置命令。集中后，语法错误或合并冲突会影响更多读取者；沿用普通 Git 合并及显式校验，不新增配置专用合并驱动。

基础配置按显式选择的工作区/索引输入读取 YAML 并提供分区数据，消费能力校验自身分区；config 不反向导入所有校验器或模块。共享 YAML 语法必须合法，但独立 i18n 操作不要求无关 Wiki 设置完整。不消费运行配置的命令也不新增文件前置要求。

### 配置迁移与归属

合并属于显式配置格式变更，与源码归位分批处理。先预览四份旧输入的无损组合，保留宿主改动，有冲突则报告，不覆盖。在隔离宿主副本中用新工具验证转换配置，再于同批建立新宿主入口，退役旧 YAML 入口及三份 JSON 清单。完成后只有一份权威文件；发现旧 YAML 入口或 JSON 清单时给出明确迁移错误，不静默回退、合并或继续分散维护。不增加永久兼容读取器或通用迁移框架。

共享文件归 foundation。退出 i18n 时，先处理双语义务，再调整其分区与相应检查选择，不得删除整个文件或其他能力设置。接入清单、条件链接及实际退出/重新采用验收按分区归属维护，不再用文件存在推断已采用 i18n。暂存检查读取索引中的统一配置；合并保持现有索引/工作区选择，选中配置未解决或无效时失败，不借用另一输入平面。

交付默认值由 `assets/foundation/repo-seed-config.yml` 一份模板维护，替代三份 JSON 模板。初始化只组合一次该模板与选定宿主/模块值，不先生成根配置再被普通材料复制覆盖。重复初始化保留既有宿主配置，局部接入/退出只调整相关分区。不新增第二份材料清单或模板引擎。

配置值与格式契约、生命周期证据分开。文档配对 sidecar、快照 refs、实际 Notes、冻结归档及封存清单保留既有位置和格式；它们是数据，不内联到此文件。旧 `.agents/config/` 目录仅在变空后删除；保留 Wiki 格式契约等无关材料。示例不改变本仓库当前声明的双语义务。

<a id="i18n-scope"></a>

## i18n 范围与启用

i18n 是上层模块可独立使用的基础能力。Wiki 使用它，不要求 Notes、Skills、源码注释或每份 Markdown 都改为双语。运行时归属、CLI 命令组和可选交付资源组表达不同事项：保留 `repo-seed i18n` 和现有 i18n 接入材料，不要求它成为上层独立领域。

以 `.agents/repo-seed-config.yml` 的 `i18n` 分区作为活动双语范围的唯一归属。按模块启用，就是纳入该模块的实际文档路径；按局部启用，就是纳入子目录或文件。Wiki 改过内容根时使用实际配置路径。不增加并行的 `modules` 开关，不从 `checks` 推导内容归属，也不因安装 foundation 自动将所有文档纳入。具名模块简写在实际配置使用需要时再考虑。

上面的统一配置示例为 Wiki 与指定指南启用双语，Notes 不在活动双语范围；按模块选择仍落实为模块实际文档路径。

| 选择 | 含义 |
|---|---|
| 匹配 `include`，不匹配 `ignore` 或 `excluded` | 要求完整 `.md`、`.zh.md`、`.i18n.yaml` 三件套及现有配对规则 |
| 不在 `include`，或匹配 `ignore` | 不做活动配对检查；所属内容政策允许时可保留已有材料 |
| 在扫描范围内匹配 `excluded` | 配对格式例外，禁止译文和 sidecar；条目是精确文件或目录前缀，不是 glob |
| `repo-seed-config.yml` 的 `checks` 选中 `i18n` | 聚合 lint 执行已配置的双语检查；它是执行选择，不是内容范围或架构模块声明 |

基础配置与 i18n 入口把同一份已解析范围提供给 lint、显式 check/confirm/brief、跨语言链接及合并，CLI 选择操作，不再经过独立应用转发文件。保留每个操作原有的输入平面规则：暂存检查读取索引配置，合并保持既有索引/工作区选择。局部 lint 将请求路径与双语范围取交集，每组配对只检查一次。显式操作拒绝范围外的配对。关闭聚合检查不能隐式取消宿主的双语义务。

收缩范围不删除或重新确认正文，不移除快照 refs，也不注册或撤销 Git driver。既有双语 Notes 退出前遵循 [Notes/i18n 独立性决定](../../.agents/notes/implemented/process/2026-09-22-notes-i18n-decoupling.zh.md)：提交经审查配对，删除活动译文和 sidecar，修复链接并保留冻结历史。本仓库继续履行当前声明的双语义务；示例用于说明宿主配置，不改变本仓库范围。不增加新的语言配对格式或自动翻译服务。

<a id="layout"></a>

## 目标目录和迁移映射

源码区分基础能力与产品模块。foundation 保留格式/支撑七组，补入可配置检查、Skills 元数据、配置和资源；根下不再另放 checks、skills、operations 或 i18n 实现。下列文件名是迁移目标，不表示已实施。

```text
packages/repo-seed/
├─ assets/                           existing host rules and templates
└─ src/
   ├─ foundation/
   │  ├─ markdown/                   parsing, links, IDs and Markdownlint
   │  ├─ yaml/                       data reading and source positions
   │  ├─ schema/                     compilation, dialects and validation
   │  ├─ okf/                        knowledge-format rules and execution
   │  ├─ i18n/                       configured bilingual operations and examples
   │  │  └─ merge-translation-pairing-driver.sh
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
| [markdown/markdown.ts](../../packages/repo-seed/src/foundation/formats/markdown.ts) | 移至 `foundation/markdown/parse.ts`，先保留解析结果和所有原文 offsets |
| [markdown/verify-md-links.ts](../../packages/repo-seed/src/foundation/checks/docs/verify-md-links.ts) | 配置化检查归 `foundation/checks/docs/`；现有纯锚点、slug 和链接结构能力提取到 `foundation/markdown/links.ts`，保留原文顺序与位置 |
| `markdown/markdown-scope.ts`、`conditional-links.ts`、`verify-md-wrap.ts`、`verify-doc-budgets.ts` | 移至 `foundation/checks/docs/`；保留既有清单语义、豁免、限额及单次检查缓存 |
| [repository/repo-files.ts](../../packages/repo-seed/src/foundation/workspace/files.ts) | 移至 `foundation/repository/files.ts`，不替换现有 glob 语义 |
| 当前四份运行配置 | 在独立格式迁移批次合入 `.agents/repo-seed-config.yml` 的根字段及 `docs`、`i18n` 分区，同步所有读取器、模板、接入清单、条件链接和活动指令 |
| [config.ts](../../packages/repo-seed/src/modules/wiki/config.ts) 的纯路径函数与 `yamlData` | 分别移至 `foundation/repository/paths.ts` 和 `foundation/yaml/parse.ts`；配置 schema、兼容默认选择及旧根迁移拒绝归 `foundation/config/` |
| [result.ts](../../packages/repo-seed/src/foundation/result.ts) 及通用诊断类型 | 移至 `foundation/diagnostics/result.ts` 与 `types.ts`，同步全部调用者，保留公开结果及内部/外部位置的区别 |
| i18n 与 Notes 的 `gitBlobHash`，及 resources 的跨域哈希导入 | 合为 `foundation/repository/git-blob.ts`；Git snapshot refs 仍归 i18n 协议，归档 SHA-256 仍归 Notes |
| i18n 的配对、记录、链接、分块、术语、简报、提示词、Git 和合并实现 | 可复用行为移入 `foundation/i18n/`；严格 sidecar、快照 refs 和显式写入语义是这项能力的组成部分 |
| 现有 i18n 工具内的宿主清单读取、术语默认路径及包内提示词样例输入 | 基于显式项目根，通过基础配置/i18n 加载选定范围；CLI 解析选项并提供包路径，不再单设 operations 文件 |
| Skills 元数据检查器 | 归 `foundation/skills/`，保留 source、诊断、当前默认根及 `checks: docs` 选择方式 |
| 根 `lint.ts`、`seed.ts`、`resources.ts`、`pack.ts` | 可复用执行/聚合归 `foundation/checks/run.ts`，Pack 读取、适配与初始化归 `foundation/resources/`；CLI 提供固定调用，模块提供各自领域资源计划 |
| 现有 i18n README、合并配置说明及八份提示词样例 | 随能力归入 `foundation/i18n/`；样例正文保持字节，同步链接、包内定位及已声明语言范围 |
| 现有 shell 合并驱动 | 随能力归 `src/foundation/i18n/merge-translation-pairing-driver.sh`，同步 bundle 定位及显式 Git 配置说明；现有包 `src` 交付范围已经包含它 |
| Wiki 的 `frontmatter.ts`、`frontmatter-validate.ts`、`applies-to.ts`、`doc-extensions.ts` | 边界切分归 `markdown/frontmatter.ts`，校验归 `schema/validate.ts`，文档 ID 匹配归 `markdown/document-id.ts`，扩展名归 `markdown/extensions.ts`；YAML 语法与字段定位归 `yaml/positions.ts`，保留不同解析约束 |
| Wiki 的 `markdown-config.ts`、`markdownlint-runner.ts` | 移至 `foundation/markdown/lint/config.ts` 与 `run.ts`；`modules/wiki/default-config.ts` 保留默认政策 |
| Wiki 的 `okf-*`、`okf-frontmatter/`、`okf-project/`、`rules/`、`reserved-docs.ts` | 移入 `foundation/okf/`，保持规则 ID、固定数组、作用范围和执行错误 |
| [wiki/types.ts](../../packages/repo-seed/src/foundation/formats/diagnostics.ts) | 按实际消费者拆分诊断、Markdownlint、Schema 和 OKF 类型；不把旧展示类型升级成公共 API |
| [wiki/lint.ts](../../packages/repo-seed/src/modules/wiki/lint.ts) 及剩余 Wiki 专有源码/说明 | 移至 `modules/wiki/`，保留范围、默认政策和编排，复用 foundation |
| 现有 Notes 源码与模块说明 | 移至 `modules/notes/`，保留协议和可信基线检查；实际 Notes、归档及封存清单不移动 |
| 测试 | 共享及政策测试归 `tests/foundation/`，Wiki/Notes 测试归 `tests/modules/wiki/` 和 `tests/modules/notes/`，外层验收保留原职责 |

仓库访问与诊断两个支撑分组只收录实际共享机制。Git blob 哈希归仓库访问，快照 refs 政策仍归 i18n。`appliesTo` 匹配去扩展名的文档 ID，因此与 Markdown 文档标识归位，供 Schema、OKF 复用，不与仓库路径 glob 合并。Markdownlint 执行与原生配置共同组成 Markdown 的一个子能力。不为填满目录增加通用 `core`、`common`、`utils`、根统一导出或新的公共接口。

所有移动都在同一批同步 imports、直接消费者、嵌入脚本 URL、活动文档和配对记录。最终源码根只保留 foundation、modules、CLI 和包定位锚点，不保留旧根 i18n、Wiki、Notes、checks、Skills 或 operations 实现。foundation 维护唯一双语实现，配置化入口直接加载所需输入。模块说明/样例及 i18n Git launcher 随能力归属，不为一个适配脚本另设包级 `bin/` 目录。临时委托只服务原子迁移，不能将过渡状态视为完成目标。

<a id="contracts"></a>

## 解析、协议和交付边界

### 解析兼容

[通用 Markdown 解析](../../packages/repo-seed/src/foundation/formats/markdown.ts)使用 `fromMarkdown + GFM`；[OKF 执行器](../../packages/repo-seed/src/foundation/okf/run.ts)使用 `unified + GFM + YAML Frontmatter`。相同 Frontmatter 在两条管线中可以产生不同节点、标题和链接。此次保留两种语义入口，不建立全局文档对象，也不让所有调用方切换到其中一种解析方式。

YAML 的配置读取、Frontmatter 语法检查和字段定位保持原有错误策略与选项。特别是 [i18n sidecar](../../packages/repo-seed/src/foundation/i18n/translation-pairing-record.ts)继续使用严格的两份 Markdown 文件名与两个 40 位哈希协议，不能替换为通用 YAML 解析。Notes 状态和章节继续按自身文本格式检查。

OKF 内置字段定义继续随代码交付，Markdown 契约继续供人和 Agent 阅读。`okf-frontmatter/paths.ts` 中的 `.agents/config/okf` 当前只是内部输入标签，不代表要创建的宿主目录。重构不引入额外 Schema 生成器；无消费标签或导出的删除另做定向证明，不混入位置迁移。

### 可观察行为

保持现有参数、有限 `checks`、默认选择、局部范围和 0/1/2 退出语义。公开诊断的 `file`、`source`、`code`、`severity`、`message`、从 1 开始的行列、执行覆盖及顺序保持一致；内部范围继续从 0 开始，转换只在既有边界发生。失败的 `path/base` 保持独立。

YAML 语法错误仍阻止该文档的 OKF 与 Schema 检查，Markdownlint 仍独立运行。配置和 Schema 编译失败仍在文档检查前报告。规则抛错仍属于执行失败，聚合仍保留此前发现和其他领域结果。诊断差异不能靠刷新 golden 输出消除。

只读操作保持正文、索引、refs 和 Git 配置不变。显式 confirm、apply、merge 与 seal 保持原有写入范围；搬动代码不重新确认宿主配对、不重算旧封存，也不自动注册 Git driver。Notes 历史检查仍可在局部 lint 时全局执行。

### 安装与资源

包名、`repo-seed` 命令、`dist/cli.js`、Node 版本要求和单包交付方式保持不变。以基线 `assets/` 的 116 份资源核对范围，三份旧配置模板由一份统一模板承接，新的 `.agents/repo-seed-config.yml` 成为其唯一生成目标。其他宿主交付位置保持稳定，只调整明确列入范围的配置、迁移链接及对应双语记录，无关资源正文保持字节；[通用契约](../../packages/repo-seed/assets/foundation/references/okf.md)、Wiki Pack 与 docs/.agents 的宿主映射无需跟随代码镜像重排。资源 AST 链接适配和交付版本 sidecar 计算保持原语义，不引入第二份材料清单或模板引擎。

合并 launcher 归 `src/foundation/i18n/merge-translation-pairing-driver.sh`，通过稳定安装位置定位 `../../../dist/cli.js`，保留运行时不可用时的既有冲突行为。Git 注册可以直接指定该文件，因此不需要包级 bin 目录、新增交付分组或 npm 命令。这个 shell 进程入口可以启动 bundle CLI；TypeScript 实现仍遵循源码导入方向，并接收显式包路径。i18n 源码及说明的正式链接指向 `src/foundation/i18n/`，八份运行样例移至 `src/foundation/i18n/examples/translation-prompt/` 并保持字节；提示词预期 JSON 不变。纯测试继续不随包安装，真实 tarball 必须匹配当前对应源码和资源。

这是一项显式安装路径迁移。已有 Git 配置可能写入旧 shell 路径，已交付 Markdown 可能链接旧源码。更新随包配置说明与模板，在新安装及基线包升级中验证，并说明既有宿主如何自行迁移注册、刷新受影响的链接。保留无关 Git 配置与属性，初始化不静默改写它们；宿主完成注册迁移前保留旧安装版本。CLI 名称、driver 配置键、配对记录、快照 refs 和封存格式不变。最终设计不承诺旧深层源码路径兼容，也不无限保留 `src/i18n/`；已知注册尚未迁移时必须如实报告缺口。

[package-path.ts](../../packages/repo-seed/src/package-path.ts)同时服务源码与 bundle，保留在 src 根。CLI 将它解析出的包/资源路径传给 foundation。seed 行为归 `foundation/resources/`，把当前基于 `import.meta.url` 的资源定位改为接收这个显式输入；不得在搬动文件后调整相对父级数量，也不得让基础层导入根定位锚点。公开 CLI 入口保持兼容，上文明示的已知源码/launcher 路径需要迁移；未知内部源码深层导入不在兼容承诺内。原先指向 `src/notes/`、`src/wiki/` 且仍有效的资源链接也须承接到 `src/modules/` 新归属。

许可署名、已封存 Notes 的字节和位置、manifest、已有确认对象与 refs、历史引用的提交/原路径/锚点均保留。来源历史继续使用既有留档提交，不刷新迁移哈希或恢复旧副本。冻结 Notes 的历史源码链接保持原样，目标按对应 Git 版本读取，不恢复为当前源码副本。

<a id="delivery"></a>

## 分批实施与验证

采用准备阶段 0，加八批实施。每批结束时，当前工作树必须可构建、可验证，真实消费者、文档和安装路径均可用；通过条件由本批证据证明，不依赖下一批修复。实施遵循本执行方案，已完成批次由决定记录维护。

### 0：固定实施基线

记录当前 HEAD、设计内容哈希、暂存/未暂存/未跟踪内容及保留用户改动的范围，不要求清空工作树，也不通过 reset 或 stash 隐藏已有改动。记录实际环境，保存基线 tarball、安装源码/资源清单、代表性正负 CLI 诊断及四份现有配置输入。保护署名、冻结 Notes/清单和运行样例正文的哈希，以及确认对象、快照 refs 和可信归档基线。

既有报告只在源码、配置与环境匹配时作为基线证据，不能验证后续代码。缺少基线证据时补最小相关检查，不机械重跑全套。记录保留编辑是否参与该次运行。例行证据归 `packages/repo-seed/.artifacts/`，选定历史结果归[工程记录](../records/local-validation/acceptance.zh.md#history)；准备阶段不创建空接口、空目录或纯流程提交。

### 每批的 PDCA 闭环

| 步骤 | 必须产出 |
|---|---|
| Plan | 改动前列明文件、消费者、允许的可见变化、保护数据、定向场景和结束条件，将保留的工作树改动纳入运行上下文。 |
| Do | 实现与必需类型同批归位，同步直接导入、嵌入 URL、手工复制运行时、故障注入路径、活动文档和配对记录；首个下移消费者需要包路径时，当批改为显式传入。 |
| Check | 运行必需检查和下表的外层验收；由未参与本批实施的新审查上下文进行 Fresh Review，核对最终 diff、真实日志、依赖方向、范围、兼容及持久数据保证，记录问题与覆盖缺口。 |
| Act | 关闭阻断问题；有改动则回到实施/验证并更新对修改后 diff 的审查结论。记录本批结果，按清单核对暂存路径及内容后提交，保留无关改动及其暂存状态，包括同文件内的编辑。 |

本批正例、有效负例、必需外层检查及 Fresh Review 均闭环，且无未解释差异或必需覆盖缺口后才算完成；提交该状态后再进入下一批。未使用的抽象、复制实现、占位和永久转发树都不算可提交的中间成果。

### 批次边界与附加检查

第 1–5 批保留现有四文件配置协议，第 6 批将读取器、模板/写入点、宿主与接入流程一次切换到 `.agents/repo-seed-config.yml`，第 7 批完成剩余源码归属及 CLI 接线。路径或包输入前置条件随首个消费者归位，不等第 7 批。源码批次均执行下述通用检查，表中只列额外外层检查及本批重点断言。

| 批次 | 必须同批完成的改动及结束条件 | 通用检查之外的证据 |
|---|---|---|
| 1：共享机制与配置代码归位 | 诊断/结果、路径/发现和唯一 blob 哈希实现归基础层，现有配置加载器只改源码位置、保留旧输入协议；同步全部消费者并建立导入/循环测试 | `test:acceptance:workspace`；路径边界、glob、默认值/旧根拒绝、只读行为及 Notes/配对哈希不变 |
| 2：Markdown/YAML 与配置化检查 | 归位现有解析/定位及必需类型，文档政策归 `foundation/checks/docs/`，元数据归 `foundation/skills/`；保留旧清单读取、豁免与解析差异 | 链接/锚点/转义、原文位置、预算、元数据选择及局部范围；实际 diff 改到安装路径或资源链接时，同批加包安装验收 |
| 3：Schema、OKF 与 Wiki | 通用校验/原生 Markdownlint/规则及类型归基础层，剩余 Wiki 源码/说明/测试归模块；默认政策与内容专有范围留 Wiki | `test:acceptance:package`；四种 Schema 方言、约束叠加、原生继承/边界、文档 ID、index/log、MDX、规则抛错与精确诊断 |
| 4：i18n 与 Git 入口 | 协议/说明/八份样例及 shell 驱动归 `foundation/i18n/`，范围输入仍用旧协议直到第 6 批；下移提示词代码需要包路径时，CLI 当批显式提供；同步交付链接、动态运行时复制及驱动说明 | `test:acceptance:package` 加 Guide/i18n、双语 Notes 定向接入；提示词输出、范围/去重、暂存读取、确认/恢复、真实合并、运行时不可用冲突及基线宿主显式驱动迁移 |
| 5：Notes 模块 | 执行源码/说明/测试归 `modules/notes/`，同步活动链接及动态路径；实际 Note 数据、归档、清单与封存留原处 | `test:acceptance:notes` 覆盖两种支持语言模式，并运行 `test:acceptance:package`；发现、生命周期、可信基线、局部 lint 全局历史保护、恢复及冻结字节一致 |
| 6：唯一运行配置 | 所有读取器/分区校验器、唯一 assets 模板、初始化配置写入点、宿主输入、指令/skill 副本、条件链接及接入清单同时切换；建立新入口并退役四份旧文件，保留值及共享分区归属 | `test:acceptance:package`、`test:acceptance:workspace`、`test:acceptance:notes`，加新建/已有宿主的公共基础、单语 Notes、双语 Notes、完整接入定向场景；无损值、错误/缺失分区、真实索引/工作区选择、新建/重复初始化、退出/重新采用、双来源拒绝及确认/封存不变 |
| 7：剩余资源与 CLI 接线 | 剩余 Pack/读取/适配/init 实现归基础层，并提取真实结果执行器；CLI 提供固定模块调用与资源计划，保留配置顺序、聚合及包根输入；撤掉旧执行源码根，不设 operations 转发或包级 bin | `test:acceptance:package`；源码/bundle 定位、dry-run/重复初始化、真实 tarball 源码/资源、字面样例、选定调用失败聚合，以及无向上导入/重复实现 |
| 8：全量验收与决定收尾 | 验证最终源码/配置/交付组合，保留既有场景身份，按实际结果完成现行架构及决定记录 | 一次不带过滤的 `test:all`；保留全部既有 26 组接入和 74 个生命周期，新增场景单独报告，核对聚合覆盖及保护哈希，之后验证仅文档状态/链接更新 |

第 6 批是配置格式变更，不能把初始化、共享文件归属或宿主接入步骤留给第 7 批补救。先用 `build:cli` 构建新 CLI，在隔离宿主验证转换，再切换本仓库，并用新构建运行检查。转换覆盖根字段、分区值及原顺序、局部接入和新默认模板；切换后旧文件才触发迁移错误，前面批次仍走旧协议，不增加双来源回退。

### 验证选择与放行条件

每个源码/工具批次运行仓库要求的类型及工具检查，文档变化运行聚合检查。当前命令为：

```sh
pnpm run lint
pnpm run test:tools
pnpm run test:docs
```

`test:tools` 会构建 CLI，并包含 Node 和 Vitest 场景。定向用例补充而不替代这些要求；表中命令均在根目录通过 `pnpm run` 执行。修改安装源码位置、包相对路径、资源链接或 launcher 的批次，当批运行真实包验收，不能推迟到最后。实际 diff 超出计划消费者范围时，补受影响消费者检查。

定向接入沿用 `SEED_ADOPTION_CASES`。第 4 批可选 `new-guide-i18n`、`existing-guide-i18n`、`new-notes`、`existing-notes`；第 6 批再纳入 `new-public`、`existing-public`、`new-notes-mono`、`existing-notes-mono`、`new-full`、`existing-full`。报告必须列出实际命中，空选择不能作为证据；过滤报告不能证明完整矩阵。最终运行 `pnpm run test:all` 前移除该过滤。

保留禁用实现和移除声明两种负对照，并核对恢复后的精确规则/source 诊断。逐批检查已有隐含消费者：esbuild 抛错注入、安装后 bundle 函数替换、合并测试复制的运行时、Notes 盘点 URL 和源码/样例资源链接。shell 驱动同时验证 bundle 可用与运行时不可用。配置迁移不批量确认配对、不改旧快照 refs，也不自动注册宿主 Git driver；显式 merge/confirm 保留约定写入范围。

依赖测试从第 1 批建立并随各批运行，检查运行时/类型导入及循环，禁止 foundation 引入基础层之外的包源码或测试，保持仓库访问/诊断位于格式之下，OKF 与 i18n 相互独立。模块不导入彼此或 CLI/包定位代码，必需类型随下移消费者原子归位。通用执行器接收普通函数，不导入模块；动态 shell/进程与安装路径由外层验收证明，不由导入测试代替。

最终 `test:all` 通过已有聚合入口覆盖文档、类型/工具、整仓、Notes、接入及包验收，不为重复陈述同一通过证据另跑其组成命令。全量通过后，仅决定状态移动、入站链接及配对记录变化运行文档检查；源码、配置或交付资源再变更时，相应证据失效，重选并补跑检查。提交前 Fresh Review 核对最终 diff 与这些真实结果。文档和生命周期通过不证明翻译语义、其他平台或远端 CI。

### 证据、停止条件与回退

每批记录输入/内容哈希、文件清单、允许行为差异、命令结果、命中场景、跳过/未覆盖、保护哈希前后对比、Fresh Review 结论及 commit ID。例行日志与回执留在忽略的批次目录。汇总保留 `passed`、`failed`、`uncovered`，报告缺失、意外跳过或零命中不能算通过。既有配对/封存格式与文档诊断保持等价，第 6 批已声明的配置路径/分区错误有意改变。

解析/资源出现未设计差异，规则 ID/位置改变，宿主数据被改写，可信基线无效，封存不匹配或审查阻断未解决时，停止本批。定位并修复，或只还原本批改动；不得刷新 golden、放宽断言、改冻结记录、reset 无关工作，或提交半可用状态后继续。已提交批次用正常后续提交修复或撤销。已移动源码不得依赖后续批次恢复导入、样例、资源链接或安装入口。

### 原设计阶段验证边界

本计划依据当前源码、配置脚本、外层运行器及接入过滤方式编写。已有只读试验验证解析差异和配置无损转换，配置支持由实施阶段另行验证。原设计修订只验证双语方案及仓库文档，该证据不代表实施检查或最终验收。当前分批实施另行记录各批实际证据。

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
