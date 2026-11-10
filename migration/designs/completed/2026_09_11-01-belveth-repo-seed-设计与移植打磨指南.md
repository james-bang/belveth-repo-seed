---
description: "belveth-repo-seed 的设计、DSH 文档与 Notes 基础设施依赖清单，以及先整体移植、再删减打磨的实施与验收指南。"
---

# belveth-repo-seed：设计与移植打磨指南

本文定义如何将 DeepSeek Harness（DSH）的文档与 Notes 基础设施移植为 `belveth-repo-seed`，供新仓库通过 clone 开始开发。读者包括实施移植的开发者与 agent，以及需要判断删减是否破坏原有能力的审查者。

**状态：已验收；尚未实施。** 本文用于指导独立 seed 的后续建设，不代表已创建目标仓库、完成复制或验证迁移工具。来源证据基于 2026-09-11 检查的 DSH 提交 `c291e7961a515f6d7af9304e7fd1d257929aef26`。文中的 DSH 命令是从源码确认的现有入口，目标仓库中的运行结果必须在实施时重新验证。

创建日期：2026-09-11。修订日期：2026-09-14。模块化设计来源为本任务的 brainstorming 讨论，已逐项确认职责、依赖、清单式接入和初步验收范围；本文于 2026-09-14 完成用户整体验收。修订保留原设计文件名与来源快照。

## 摘要

`belveth-repo-seed` 提供仓库内的规则、工作方法、文档组织、决策记忆与验证工具。根 `AGENTS.md` 告诉 agent 去哪里读取规则，skills 指导具体工作，文档说明当前项目，Notes 保存重要提案与决定，Postmortem 保存失败机制与教训，脚本和 CI 检查可以机械判断的一致性。

建设路径是**先整体移植，再删减打磨**：先保留原版 skills、规则、配套文件和工具，建立可追溯、可验证的基线；再逐项处理 DSH 专属命令、配置、知识与引用。首批五个 skills 保持原名和完整目录，不先合并、改名或重新设计。完成度以真实工作流程能否运行来判断，不能仅用“文件已经复制”判断。

`docs/i18n/`、`docs/subsystems/` 与 `docs/guide/` 都属于目标体系。i18n 提供多语言维护能力，subsystems 承载项目当前结构与接口知识，guide 指导使用者完成任务。DSH 的具体产品说明、术语和子系统事实不直接成为新项目的知识。

目标产物按九个模块组织：仓库静态骨架、公共文档基础、i18n、项目基础文档、Notes、Subsystems、Guide、Cookbook、Postmortem。首版采用清单式接入，由开发者或 agent 选择内容模块并带入必要依赖；公共文档基础与 i18n 共同接入，不做单语言支持，也不开发模块安装器。迁移分批进行，每批完成后单独验证；完整组合验收不替代批次验证。

## 目录

- [1. 目标与范围](#goals)
- [2. 系统组成与协作](#system)
- [3. 文档、Notes 与设计材料的职责](#knowledge)
- [4. 目标目录、模块划分与接入约定](#layout)
- [5. 原版 skills 移植范围](#skills)
- [6. 文件、工具和运行依赖](#dependencies)
- [7. 整体移植与删减阶段](#migration)
- [8. 逐项打磨方法](#refinement)
- [9. 验收场景与验证证据](#acceptance)
- [10. 典型工作流程](#workflows)
- [11. 取舍、风险与待定事项](#tradeoffs)
- [12. 交付物与来源](#sources)

<a id="goals"></a>

## 1. 目标与范围

### 1.1 目标

新仓库应能在不访问原 DSH 工作区的前提下，让一个没有前次会话上下文的 agent 找到项目入口、读取适用规则、维护文档与 Notes、执行相关检查，并留下可供后续任务使用的知识。

| 目标 | 可观察的结果 |
|---|---|
| 项目易于进入 | 根指令链接到实际存在的项目说明、开发命令和专项规则 |
| 文档职责清楚 | 使用指南、子系统参考、开发流程和决策记录有明确归属 |
| 经验跨任务保留 | 重要决定及失败教训能通过文件和引用重新找到 |
| 工作方法可复用 | 五个原版 skill 的适用流程及依赖在目标仓库有明确处理结果 |
| 结果可验证 | 链接、格式、双语配对与归档检查能够发现真实违规 |
| 初始负担可控 | 新项目填写自己的事实，不必维护 DSH 产品知识或空洞的完整文档树 |

### 1.2 范围

核心范围包括 Agent 指令骨架、文档规范、Notes 生命周期、Postmortem 规范、五个 docs / notes 相关 skills、双语维护、专项验证脚本及测试、命令入口，以及必要的 CI 与 Git 接入。必要依赖可以暂时超出这些目录；它们应被记录和处理，不能因为不在 `docs/` 或 `notes/` 下就预先排除。

本文不要求迁移 DSH 的 agent 产品运行时，不要求所有新仓库使用 Cordis、TypeScript 或同一套发布流程，也不承诺仅凭 Notes 能还原完整实施设计。网站发布、源码 API 生成和其他开发 skills 是否成为最终交付能力，在依赖审计与打磨阶段决定。

### 1.3 三种完成状态

| 状态 | 含义 | 不能据此宣称什么 |
|---|---|---|
| 原样复制完成 | 选定文件与源提交对应，目录结构和内容有记录 | 不能宣称依赖完整或命令可用 |
| 移植基线可运行 | 承诺保留的工作流程在目标环境真实通过 | 不能宣称已去除 DSH 假设、适合任意项目 |
| seed 可复用 | 身份、入口、数据和命令已适配，新仓库验证通过 | 不代表所有可选产品能力都已启用 |

<a id="system"></a>

## 2. 系统组成与协作

```mermaid
flowchart TD
    A[根 AGENTS.md：项目入口与任务规则] --> B[文档与 Notes 局部规则]
    A --> C[Skills：任务方法]
    C --> B
    C --> D[当前源码、测试与项目文档]
    C --> E[文档和记忆更新]
    E --> F[guide 与 subsystems：使用和当前事实]
    E --> G[Notes 与 Postmortem：决定和经验]
    E --> H[专项检查命令]
    I[CI 与可信 Git 基线] --> H
    H --> J[可审查的结果与证据]
    F --> D
    G --> D
    J --> K[经审查纳入仓库]
    K --> D
```

图中的箭头表示信息或执行关系，不表示 skills 自动串行运行。Markdown 链接提供阅读入口，agent 根据任务与指令读取相关内容；脚本通过显式命令或 CI 运行。该体系没有因为文件存在就自动执行的后台调度器。

| 组成 | 职责 | 主要使用者 |
|---|---|---|
| 根与子目录 `AGENTS.md` | 说明工作约束、适用范围和规则入口 | agent |
| README 与规范 | 定义文档、Notes、双语和复盘的结构与维护要求 | agent、维护者 |
| Skills 与参考材料 | 提供判断方法、操作顺序、示例和完成条件 | 执行当前任务的 agent |
| 项目文档 | 说明当前系统、使用方法和贡献方式 | 用户、开发者、agent |
| Notes 与 Postmortem | 保存提案、决定、替代方案、失败证据与教训 | 后续任务与审查者 |
| 脚本、测试、命令与 CI | 执行确定性的检查，保护检查器自身 | 开发者、agent、自动化 |

静态规则与动态方法相互配合，但不应互相复制完整内容。规则定义什么必须成立，skill 说明如何判断和维护，脚本检查其中可机械判断的部分，审查者评估内容是否真实、合理且足够。

<a id="knowledge"></a>

## 3. 文档、Notes 与设计材料的职责

### 3.1 文档有明确的事实归属

保留 DSH 的 `one home per fact` 原则：详细事实由一个明确位置维护，其他位置概述并链接。该原则允许必要的局部说明，不要求读者为了理解每个句子都跳转；它要避免的是多处独立维护同一套详细信息。

| 材料 | 回答的问题 | 维护要求 |
|---|---|---|
| 根 `AGENTS.md` | agent 应遵循什么、去哪找详细规则 | 保留跨任务要求，链接专项规则 |
| `architecture.md` | 项目整体如何组成 | 说明组件关系，链接子系统 |
| `subsystems/` | 各子系统如何工作、有哪些接口和限制 | 随实际实现更新，详细信息放在所属模块 |
| `guide/` | 用户如何安装、配置、使用或扩展项目 | 按任务组织，给出前提和可观察结果 |
| `development.md` 与 `testing.md` | 贡献者如何修改、运行和验证仓库 | 命令与当前工具保持一致 |
| Notes | 为什么作出这个决定、放弃过什么 | 保存可供后续判断的依据，维护生命周期 |
| Postmortem | 什么失败了、为什么逃过已有检查 | 保存证据和因果关系，链接实际改进 |
| 完整设计文档 | 复杂工作准备怎样实现、有哪些未决问题 | 按任务需要编写，不把短 Note 当作充分设计的证明 |
| 生成参考 | 当前源码暴露了哪些完整字段、类型或配置 | 由生成器维护，检查是否过期 |

### 3.2 Notes 是保存决定的仓库记忆

DSH 的 Notes 规范将其定位为提案与决定记录。短 `proposed` 可以保留一个尚待研究的问题、方向和完成条件；`implemented` 可以随代码一起提交，记录实际决定。它不强制所有工作先完成一份详尽的 Note 再开始实现。

例如 DSH 的 API 报告提案还允许在 `api-extractor` 与自行整理声明输出之间选择，说明该记录保存了需求与取舍，但尚未完成技术选型。移除 Notes 集中索引的记录则说明索引重复信息、增加冲突和维护成本，后续 agent 能据此判断是否值得重新引入，却不能据此获得任意新索引的实现方案。

因此，seed 保留 Notes 的决策记忆职责，不把它包装成完整的规格驱动开发系统。实现仍需要结合当前源码、文档、测试和本次任务继续分析。如果关键设计信息在这些位置都不存在，就是需要补足的信息缺口，skill 的存在本身不会补齐它。

### 3.3 Notes 生命周期

| 状态 | 原版含义 | 关键规则 |
|---|---|---|
| `proposed` | 尚未实现或只完成一部分的提案 | 明确问题、建议、替代方案、完成条件与风险；过时提案应拒绝，不归档 |
| `implemented` | 已实现的决定 | 更新路径、名称与机制；反转决定需要新记录，不能把旧理由改成相反结论 |
| `rejected` | 已考虑但未采用的提案 | 拒绝理由仍能避免有意义的错误时保留 |
| `archived` | 已实现且未来决策价值较低的历史记录 | 完整封存，之后不修改、不迁移、不删除，不作为当前事实依据 |

原样移植阶段保留 DSH 的六类主题：`feature`、`bug-fix`、`simplification`、`architecture`、`process`、`testing`，以及原版非琐碎修改写入政策。分类、写入阈值或归档策略的调整应作为后续明确变更，连同规则、脚本、测试一起处理，不在复制阶段悄悄缩减。

### 3.4 Postmortem 与双语规则

Postmortem 用于机制隐蔽、暴露系统性缺口或重新发现成本高的失败。复盘应说明影响、证据、根因、检查为何失效，以及已落地的测试、工具或规则改进。DSH 的事故正文是来源样例，不是新项目自己的事故史。

i18n 是完整设计的一部分。原版使用 `foo.md`、`foo.zh.md`、`foo.i18n.yaml` 三件套，两种语言均可先编辑，记录保存最后确认一致时的内容哈希。检查器保护文件完整性、结构与确认状态，语义审查负责忠实性和表达质量。首个原版可运行基线与首版可复用 seed 均保留这套机制，首版不做单语言支持。i18n 有独立维护归属，但作为内容模块的必要依赖共同接入；模块独立不等于依赖可省略。

<a id="layout"></a>

## 4. 目标目录、模块划分与接入约定

### 4.1 物理目录与初始化内容

下面展示打磨后的职责布局。移植第一阶段保留来源路径，不立即将 DSH 的 `docs/user/` 改名，也不为不存在的指南制造空内容。

```text
belveth-repo-seed/
├── README.md                         # 用途、接入和维护方式
├── AGENTS.md                         # 项目入口、全局要求、规则导航
├── .agents/
│   ├── skills/
│   │   ├── dsh-doc/
│   │   ├── dsh-prose-standard/
│   │   ├── dsh-trim-cot-leakage/
│   │   ├── dsh-archive-agent-notes/
│   │   └── dsh-translate-docs/
│   └── notes/
│       ├── AGENTS.md
│       ├── README.md
│       ├── proposed/
│       ├── implemented/AGENTS.md
│       ├── rejected/
│       └── archived/
│           ├── AGENTS.md
│           └── manifest.json
├── docs/
│   ├── AGENTS.md
│   ├── architecture.md              # 项目填写后的整体架构
│   ├── development.md
│   ├── testing.md
│   ├── guide/                       # 项目使用与按需扩展开发指南
│   ├── subsystems/                  # 项目自己的子系统参考
│   ├── i18n/                        # 配对、翻译、术语和风格规范
│   ├── postmortem/                  # 复盘规则与项目记录
│   └── cookbook/                    # 维护这套基础设施的操作指南
├── scripts/                         # 验证器、辅助模块和测试
├── package.json                     # 文档工具运行依赖和命令
└── .github/workflows/               # GitHub 项目的 CI 接入
```

该目录图不是最终文件清单：双语副本、sidecar、参考材料、运行配置和暂存的额外依赖未逐一展开。项目源码目录由宿主项目决定。文档工具使用 Node.js 不等于业务代码必须使用 Node.js。

| 目录 | seed 带入什么 | 新项目产生什么 |
|---|---|---|
| `i18n/` | 规范、配对工具、术语与样例的组织方式 | 自己的术语和审定表达 |
| `subsystems/` | 职责说明、模板和维护约定 | 真实组件、接口、关系和限制 |
| `guide/` | 使用指南的组织方式与模板 | 安装、配置、使用和扩展步骤 |
| `postmortem/` | 触发条件和正文模板 | 自己的事故证据与教训 |
| Notes | 静态骨架、格式、生命周期和工具 | 自己的提案、决定与取舍 |

DSH 的 `docs/user/guide/` 面向产品使用者，`docs/user/develop/` 面向基于 DSH 开发扩展的人。seed 不要求每个仓库都存在这两种受众；小项目可以只使用 README 和 `docs/guide/`，有扩展能力时再增加相应指南。`development.md` 则面向修改仓库代码的贡献者。

### 4.2 模块按职责与目标产物划分

模块是可按需接入、连同必要依赖一起使用的交付与维护单元。物理目录说明文件放在哪里，模块归属说明谁维护它、提供什么能力。一个模块可以跨越规则目录、`.agents/skills/` 和 `scripts/`；初始移植保持原路径，不为了模块划分立即移动文件。

| 层次 | 模块 | 自己维护的内容 | 首版依赖与边界 |
|---|---|---|---|
| 仓库入口 | 仓库静态骨架 | 根 `AGENTS.md`、仓库入口说明、项目识别、目录导航、基础工作约定和常用命令入口 | 仅包含 Markdown；导航与实际接入的模块一致 |
| 共享维护能力 | 公共文档基础 | `docs/AGENTS.md`、通用文档规则、共享写作与审查 skills、Markdown 检查与运行基础 | 需要文档工具环境；首版与 i18n 共同接入 |
| 共享维护能力 | i18n | 双语规则、翻译 skill、配对、briefing、Git 恢复与配套测试 | 使用公共文档基础；首版保留原双语机制 |
| 内容领域 | 项目基础文档 | `architecture.md`、`development.md`、`testing.md` 的组织规则、模板与项目正文 | 公共文档基础、i18n；项目填写真实架构、命令与测试政策 |
| 内容领域 | Notes | 局部规则、提案与决定、归档 skill、分类/格式/归档工具及测试 | 公共文档基础、i18n；三件套归档与冻结保护保留 |
| 内容领域 | Subsystems | 子系统参考的局部规则、模板与正文；按需适配专项文档归属检查 | 公共文档基础、i18n；实现事实由项目提供 |
| 内容领域 | Guide | 使用与扩展指南的局部规则、组织方式和操作验证要求 | 公共文档基础、i18n；按真实受众形成内容 |
| 内容领域 | Cookbook | 可重复实践的局部规则、适用前提、步骤与结果要求 | 公共文档基础、i18n；实践步骤需要验证 |
| 内容领域 | Postmortem | 复盘触发条件、证据、根因与改进记录要求 | 公共文档基础、i18n；项目产生自己的事故记录 |

项目基础文档说明整体组成、贡献方式和测试政策；静态骨架只保留必要入口与速查信息。例如 `architecture.md` 链接 Subsystems 的详细参考，根 `AGENTS.md` 链接架构说明，不在三处维护同一份详细机制。

Notes 保存取舍，Subsystems 保存当前实现事实，Postmortem 保存失败机制，即使描述同一个系统也有不同职责。完整设计材料与 Notes 的区别已在第 3 节说明，但首版没有新增独立的设计材料管理模块。网站、生成参考和额外开发 skills 的最终范围仍按第 11 节处理。

按物理目录划分便于初次复制盘点，但仅复制 `.agents/notes/` 无法带入归档 skill 与脚本。本设计选择按产物领域划分，并单独维护共享能力，以便判断每个模块是否完整；目录仍可沿用现有布局。

### 4.3 仓库静态骨架与局部骨架

仓库静态骨架负责告诉 agent 项目是什么、有哪些基础要求、去哪里读取专项规则。它向下链接模块入口，不接管模块内部规则。Markdown 文件也有不同的维护归属，不能因为它是静态文档就全部收进仓库静态骨架。

```text
根 AGENTS.md                         ← 仓库静态骨架
    ├── docs/AGENTS.md               ← 公共文档基础
    │       ├── docs/i18n/           ← i18n 模块
    │       ├── docs/subsystems/     ← Subsystems 模块
    │       └── docs/guide/          ← Guide 模块
    └── .agents/notes/AGENTS.md      ← Notes 模块
            ├── README.md
            ├── implemented/AGENTS.md
            └── archived/AGENTS.md
```

此图表示目标规则导航，不声称这些链接在 DSH 原版中已全部按此接线。Notes 内的 README、implemented 与 archived 规则均属于 Notes；其他内容模块同样拥有自己的局部入口与规则。未接入某模块时，静态骨架不能留下必须读取该模块的指令。

### 4.4 公共能力与专项能力的归属

公共文档基础提供跨领域方法，但不吸收所有被多处引用的内容。i18n 拥有完整的翻译规则、数据和流程，单独维护；Notes 归档 skill 由 Notes 携带。共享表示多个领域使用，不代表原版内容已经脱离 DSH 或支持独立安装。

| 归属 | 文件或能力 | 适配关注点 |
|---|---|---|
| 公共文档基础 | `dsh-doc`、`dsh-prose-standard`、`dsh-trim-cot-leakage` 完整目录 | 先保留原版，再处理对未选模块的无条件要求 |
| 公共文档基础 | `verify-md-links.ts`、`verify-md-wrap.ts` | 文件发现范围覆盖实际接入对象 |
| 公共文档基础 | `verify-doc-budgets.ts` 与配置机制 | DSH 的指定文件和预算需要适配，不自动约束整个目录 |
| 公共文档基础 | `markdown.ts`、`repo-files.ts` 等实际共享依赖 | 一份共享文件只有一个维护归属，不按模块复制多份 |
| 公共文档基础 | `verify-skill-invocation-metadata.ts` | 保留其实际适用条件，不扩大为全部 skill 元数据的通用保证 |
| 公共文档基础 | 必要运行依赖、基础检查入口、相关测试与 CI 接入方式 | 原版整个 `doc-sync` 不等于公共模块 |
| i18n | `dsh-translate-docs`、双语规范、配对与 briefing 工具及依赖 | 保留手动调用限制和真实运行要求 |
| Notes | `dsh-archive-agent-notes`、分类/格式/归档工具与局部骨架 | 保留生命周期和冻结历史约束 |
| 待定候选 | Mermaid 检查、网站与生成参考等额外工具 | Mermaid 可作为公共检查候选；网站和生成参考不自动纳入公共基础 |

每个模块不必同时具有专用 skill 和专用脚本。Guide、Cookbook、Postmortem 主要由领域规则与共享工具支撑；内容是否真实、步骤是否有效由实际操作和审查判断，无需为模块对称而新增检查器。工具能力及局限见第 6 节。

### 4.5 清单式接入与模块交付约定

首版由开发者或 agent 按清单选择模块、补齐依赖、调整入口并运行验证。清单式接入需要明确步骤，但不引入安装器、自动配置合并与冲突处理实现。自动装配不是首版交付要求；现阶段优先证明来源完整与组合可用。

| 每个模块需要说明的项目 | 内容 |
|---|---|
| 职责与产物 | 解决什么问题、提供哪些规则或模板、新项目产生什么内容 |
| 文件归属 | 本模块维护哪些文件，接入后放到哪里 |
| 必要依赖 | 必须同时接入哪些模块，需要什么运行环境 |
| 接入调整 | 哪些文件直接复制，哪些入口、配置和项目事实需要填写或合并 |
| 验收条件 | 如何证明文件被检查覆盖、流程可执行、违规能被发现 |

这五项可以放在一份模块说明里，无需创建五份文件。以下 Notes 示例展示交付说明需要达到的具体程度，不替代后续逐文件清单。

```text
职责与产物：保存提案、决定及其理由，管理生命周期与冻结归档
文件归属：Notes 局部骨架、归档 skill、专用检查器及测试
必要依赖：公共文档基础、i18n
接入调整：根规则导航、检查命令、归档初始状态
验收条件：新增记录、状态变更、双语配对与归档可用；
          非法格式、双语缺件、冻结内容被改写时检查失败
```

共享文件只维护一份。例如 `markdown.ts` 归公共文档基础，Notes 与 i18n 使用同一份实现；归档 skill 即使安装在统一的 `.agents/skills/`，仍属于 Notes 模块。

共同接入的文件需要区分文件归属和模块提供的接入内容。根 `AGENTS.md` 归静态骨架，Notes 提供导航或必要约定，接入时合并，不能用模块自带的根文件覆盖整个仓库。`package.json` 中的命令与依赖同样按所选模块合并，不互相覆盖。

原版规则和 skills 中对未选模块的要求必须在打磨阶段处理。例如仅接入 Guide 的组合不应无条件执行 Notes 归档检查。清单式接入省去安装器，但不省去规则、命令和依赖的适配。

<a id="skills"></a>

## 5. 原版 skills 移植范围

### 5.1 首批五个 skill

原样复制完整目录，包括 `SKILL.md`、references、templates 和已有元数据。不在初始移植中改成 `repo-*`，不合并文字规范和讨论残留清理，也不新增一套平行方法。

| Skill | 职责 | 目录内配套内容 |
|---|---|---|
| `dsh-doc` | 文档编写、归属、事实核对、双语与验证 | 五份 references、四份包 README 模板 |
| `dsh-prose-standard` | 信息完整性、文字质量与局部约定 | 审查和改写示例 |
| `dsh-trim-cot-leakage` | 清理依赖某次会话的残留文字 | 校准示例、检索方法 |
| `dsh-archive-agent-notes` | 新增时替代检查，以及保留、合并、归档和删除 | 主文件中的规则与示例 |
| `dsh-translate-docs` | 整篇与增量翻译的扩展流程 | 引用 i18n 规则、briefing 工具与配对工具 |

`dsh-translate-docs` 原版声明 `disable-model-invocation: true`，并要求用户明确调用。保留这个限制；日常双语更新遵循文档规则，由当前 agent 执行。复制 skill 不会自动提供子 agent 能力，扩展流程中的委派需要执行环境支持。

### 5.2 额外 skill 引用

| 被引用 skill | 引用原因 | 初始处理 |
|---|---|---|
| `dsh-find-simplifications` | 文档精简触及行为变化时，需要先研究并论证 | 作为原版依赖保留，记录其 DSH 架构依赖 |
| `dsh-pre-push-checks` | 归档、翻译与网站流程需要选择相关检查 | 保留入口，随后对照目标命令适配 |
| `dsh-code-review` | 翻译流程引用审查意见处理方法 | 保留必要引用，记录完整 skill 带入的额外规则 |

继续沿这些文件发现的依赖不能假定已经闭合。初始包可以带入额外文件作为迁移材料，但这不意味着它们全部成为 seed 对用户承诺的能力。每条引用在打磨时应明确是保留完整流程、保留参考材料，还是调整调用关系。

测试可靠性、性能优化、PR 栈合并和浏览器 GIF 录制没有被选为首批独立功能。若递归引用触及这些技能，先登记来源和场景，不为了“只保留五个”而留下死链接，也不因此默认扩展首版产品范围。

<a id="dependencies"></a>

## 6. 文件、工具和运行依赖

### 6.1 依赖不是同一种东西

| 类型 | 例子 | 迁移判断 |
|---|---|---|
| 工作规则 | 文档 AGENTS、Notes README | 对应流程需要可读取的权威内容 |
| 操作方法 | 归档和翻译 skill | 保留引用关系和适用条件 |
| 执行依赖 | 入口脚本、本地 import、命令配置 | 必须能在目标环境运行 |
| 程序数据 | 配对记录、预算清单、归档 manifest | 按目标仓库语义初始化或调整 |
| 校准与理由 | 历史 Note、示例 README | 不一定执行，但原文引用需有有效目标 |
| 被处理对象 | 当前源码、目标指南、已有 Notes | 由目标项目提供，不等于复制 DSH 全部业务实现 |

例如，文档 skill 引用一个包 README 作为样例，并不要求运行这个包；原版 `lint` 先构建 Host 库，则确实会引入相关源码与构建依赖。必须按使用方式判断，不能把所有链接都当执行依赖，也不能只扫描 import 而漏掉命令和文件读取。

### 6.2 规则与参考文件

原版流程直接或通过规则入口依赖根 `AGENTS.md`、`docs/AGENTS.md`、Notes README 与各生命周期 AGENTS、`docs/i18n/` 的配对规范、翻译规则、术语表、风格样例和提示词。此外，`docs/cookbook/adding-a-package.md` 提供包 README 要求，`packages/session/session-persistence-jsonl/README.md` 及中文版作为参考样例。

Notes 骨架本身还链接了“为何取消集中索引”“为何采用统一格式”“为何冻结归档”等具体记录。保留原文阶段应保留这些链接目标；打磨阶段若将其必要理由收拢到规则旁边，应明确记录该适配，不把来源历史伪装为新项目发生过的事情。

### 6.3 专项脚本清单

下列路径均相对源仓库根目录。清单涵盖已核对的主要入口及其 TypeScript 本地模块，不等于 `doc-sync` 和网站构建的全仓递归依赖清单。

| 能力 | 入口 | 辅助模块或配置 |
|---|---|---|
| Notes 分类 | `scripts/verify-agent-note-classification.ts` | `scripts/agent-note-tree.ts` |
| Notes 格式 | `scripts/verify-agent-note-format.ts` | `scripts/agent-note-tree.ts` |
| 归档检查与封存 | `scripts/verify-archived-agent-notes.ts` | `scripts/archived-agent-notes.ts`、目录规则、归档清单、Git 基线 |
| 双语配对 | `scripts/verify-translation-pairing.ts` | `translation-pairing.ts`、`translation-pairing-git.ts`、`translation-pairing-record.ts`、`translation-links.ts`、`markdown.ts` |
| 增量翻译 briefing | `scripts/gen-translation-brief.ts` | `translation-brief.ts`、双语解析模块、术语表、旧内容 |
| Markdown 链接 | `scripts/verify-md-links.ts` | `scripts/markdown.ts`、`scripts/repo-files.ts` |
| Markdown 段落格式 | `scripts/verify-md-wrap.ts` | 同一组 Markdown 与文件遍历模块 |
| 字数预算 | `scripts/verify-doc-budgets.ts` | `scripts/doc-budgets.manifest.json` |
| Skill 元数据 | `scripts/verify-skill-invocation-metadata.ts` | YAML 解析库、提供了对应产品元数据的 skill |

表中未写目录前缀的辅助 TypeScript 文件也位于 `scripts/`。双语工具还读取 `scripts/translation-pairing.manifest.json`；briefing 读取 `docs/i18n/terminology.md`。实际复制时同时检查静态 import、动态进程启动、文件读取、Git 配置和测试 fixtures。

配套测试至少包括 `archived-agent-notes.spec.ts`、`translation-pairing.spec.ts`、`translation-brief.spec.ts`、`translation-links.spec.ts`、`verify-skill-invocation-metadata.spec.ts` 及对应 fixtures。保留自动配对合并时，还需要 `translation-pairing-merge.ts`、合并入口、Git merge driver、安装配置和相关测试。保留提示词渲染流程时，还需要其渲染器、检查器及样例测试。

### 6.4 命令入口与范围扩张

| 原版入口 | 源码中的连接 | 打磨关注点 |
|---|---|---|
| `pnpm run test:docs` | `tsx scripts/run-gates.ts doc-quick` | 除 Notes 外还包含包 README、类型一致性等快速检查 |
| `pnpm run doc-sync` | `tsx scripts/run-gates.ts doc-sync` | 包括生成目录、类型文档和网站等 |
| `pnpm run lint` | Host 构建后执行 lint | 不应让最终文档工具依赖 DSH 产品构建 |
| `pnpm run verify-translation-pairing` | 双语配对入口 | 校验范围、排除项和确认记录必须适配 |
| `pnpm run gen-translation-brief` | briefing 入口 | 需要最后确认内容、术语与配对规则 |
| `pnpm run verify-archived-agent-notes` | 归档入口 | 需要完整目录、清单和历史基线 |
| `pnpm docs:dev`、`pnpm docs:check` | 网站开发、测试与构建 | 若保留网站，则带上对应运行与配置依赖 |

原版网站直接依赖 `website/docs.ts`、`scripts/project-doc-site.ts`、`website/.vitepress/config.ts` 和网站包。生成目录依赖 DSH 类型与能力注册信息。整体移植可以暂存这些内容，但最终仅承诺文档与 Notes 能力时，应修改对应聚合命令和适用说明，不能留下一个永远无法完成的必跑步骤。

### 6.5 运行环境、Git 与清单

源仓库当前声明 Node.js `^22.19.0 || >=24.0.0`、`pnpm@11.7.0`。脚本使用 `tsx`、Markdown AST 解析库，部分工具使用 `js-yaml`，测试使用 Vitest。首次基线沿用已声明环境有助于隔离迁移问题；之后是否降低版本要求，要由真实兼容验证决定。

Git 既用于版本管理，也参与双语恢复与归档校验。双语 sidecar 记录已确认内容的 blob hash，配套写入流程保留可恢复的 Git 对象。复制 YAML 而不保留其引用的内容，可能无法生成增量 briefing。目标仓库的初始确认状态应在内容审查后建立，不把上游状态当作本项目已完成确认的证据。

归档检查比较工作区文件与清单，同时比较清单与可信的改动前提交。源实现使用 `DSH_ARCHIVE_BASE_REF`，本地缺省为 `HEAD`，PR CI 提供基线提交。必须保留“旧清单只能扩展、不能改写”的约束；仅校验当前文件与当前清单相符，挡不住二者一起被改写。

字数预算清单包含具体路径，双语排除规则包含 DSH 页面，原版流程还使用 `origin/master`。这些都属于真实配置依赖，不能用全局替换名称或盲目删除条目的方式处理。

### 6.6 工具覆盖范围与原版耦合

第 6.3 节的九个主要入口中，三个专用于 Notes，两个用于共享双语维护，两个用于共享 Markdown 检查，一个检查指定文档预算，一个检查 skill 元数据。Notes 的专用工具较集中，不代表其他内容模块没有工具支持。

链接与段落检查的模式包含 `docs/**/*.md`；双语范围判断也包含 `docs/`，并按清单排除特殊文件。因此 Subsystems、DSH 当前的 `docs/user/`、Cookbook、Postmortem 都能共用这些能力。归档 Notes 则通过专门冻结机制保护，不按普通活动文档处理。字数预算只检查 manifest 指定文件，当前八项并不逐篇覆盖子目录，也不主要用于 Notes。

| 工具 | 能检查或执行什么 | 无法据此证明什么 |
|---|---|---|
| 链接与段落检查 | 相对链接和锚点有效、正文物理行符合要求；不自动改写 | 机制描述正确、指南步骤有效 |
| 双语配对 | 文件和结构完整、确认记录匹配；可写入经审定的状态 | 译文语义忠实 |
| 翻译 briefing | 基于最后确认版本生成更新上下文；`--apply` 仅机械应用支持的纯代码围栏变化 | 自动完成全部正文翻译 |
| Notes 归档 | 完整性、封存、冻结文件与旧清单保护 | 某条决定是否仍有未来价值、是否应该归档 |
| 内容规则与审查 | 对照源码、操作和证据判断事实、理由与适用条件 | 不能由工具绿色结果替代 |

DSH 另有 [子系统页面检查](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fscripts%2Fverify-subsystem-pages.ts.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/scripts/verify-subsystem-pages.ts.txt")，要求包分组英文 README 链接存在的子系统页面，或者提供附理由的明确豁免。它检查归属与入口，不验证整篇描述正确；它依赖 `packages/*/README.md`、包结构和 DSH 豁免，属于按需适配的专项工具，不是已通用化的模块能力。

完整 `doc-sync` 还覆盖 Mermaid、代码示例与类型、生成目录、网站投影和文档标准测试。部分测试混合了包模板、Session 与产品约束。第 6.3 节不是这些工具的完整递归清单，不能把未拆解的聚合入口全部归入公共文档基础。

原版已经部分分离职责：普通 Markdown 检查不要求先调用双语工具；活动 Notes 的分类和格式检查将中文版一致性交给配对检查。但归档实现直接要求 `foo.md`、`foo.zh.md`、`foo.i18n.yaml` 齐全，并校验语言切换、相同归档日期和两侧 blob hash。只停用配对检查，单语言记录仍不能归档。冻结 manifest 的路径与内容哈希保护相对独立，但这不等于归档整体已与 i18n 解耦。

首版保留原双语依赖，避免为模块化额外改变归档格式、规则、skill 和测试。单语言支持不在本轮范围；若以后重新讨论，需要单独确定语言模式及格式标记要求，不以删除副本或跳过检查实现。

<a id="migration"></a>

## 7. 整体移植与删减阶段

以下保留原设计的总体移植阶段，用于解释从来源到可复用 seed 的完成状态。本轮模块化设计不新增具体实施计划；实际迁移分批进行，每批完成后独立验证。批次与模块不强制一一对应，批次范围、依赖和具体检查在后续细化，不能等全部模块迁完才开始验证。

### 阶段 A：冻结来源与建立清单

固定源提交，记录来源文件、角色、调用方、执行条件和目标去向。保留源仓库已有版权与许可文件，第三方材料按其来源一并记录。使用独立目标仓库或隔离检出，不在 DSH 源目录内删除产品代码来制造 seed。

| 清单字段 | 示例含义 |
|---|---|
| 来源提交与路径 | 可以定位原文、复查差异 |
| 依赖角色 | 规则、执行、配置、示例、历史依据或目标项目输入 |
| 调用者与条件 | 哪个 skill 或命令在什么情况下使用 |
| 当前状态 | 原样保留、待适配、已替换、已移除 |
| 验证依据 | 文件比对、命令结果、测试或人工审查 |

清单可以先用一份 Markdown 表维护，无需先实现插件管理器、配置语言或自动依赖平台。出口条件是五个 skills 的直接引用和主要执行依赖都已登记，未知依赖明确可见。

### 阶段 B：原样复制完整材料

按原相对路径复制选定 skills、规则、参考文件、模板、工具、测试和配置。额外依赖先保留，五个核心 skills 先不改写。若聚合命令的依赖范围暂时无法确定，可用隔离的完整 DSH 检出作为迁移对照环境；它是工作材料，不是准备交付的新仓库。

文件复制后比对源提交，区分普通文件、符号链接和生成内容。`CLAUDE.md` 等链接不能在迁移时意外指向原工作区。不要复制个人配置、凭据、会话数据或本地构建缓存作为基础设施。

出口条件是原样移植材料可追溯、引用缺口已列出。此阶段允许未完成命令适配，不允许把它标成“完整可运行”。

### 阶段 C：建立可执行基线

先验证文件发现范围和专项命令，再检查聚合入口。记录每个命令对应的提交、环境、范围、退出状态和产物。分别处理文件缺失、运行依赖缺失、源仓库配置假设、与 DSH 产品耦合、检查器真实缺陷，避免为得到绿色结果而一次性关闭检查。

至少真实走通一次 Notes 写入和状态变更、双语更新与确认、链接修复、归档封存与只读校验。需要修正运行环境的地方先调整环境；必须适配代码或命令时，另行记录变更，并保留原样对照。出口条件是保留能力有真实证据，尚不支持的分支明确列出。

### 阶段 D：逐项删减与适配

以能力为单位删减，每次先找调用方、再处理规则与命令、最后移除无用文件。推荐先切断全仓构建和生成目录依赖，再整理产品文档与示例，最后调整项目身份、默认分支、政策和术语。每项改变应能单独复查或回退。

保留工作方法不等于保留所有 DSH 判断。Cordis 包分类、Session 格式规则、固定路径和网站发布目标都需要按目标用途处理；通用文字标准、事实归属、Notes 状态和归档完整性则优先保留。

### 阶段 E：形成 seed 并验证新项目

整理 README 与初始化指南，声明保留能力、环境要求、项目填写项和限制。在一个与源工作区隔离的新仓库中接入，确保链接、脚本、Git 状态和命令都不依赖原 DSH 目录。完成验收矩阵后才把这一版称为可复用 seed。

<a id="refinement"></a>

## 8. 逐项打磨方法

### 8.1 删减的基本单元

每项删减同时检查五个位置：规则如何要求、skill 如何调用、命令如何编排、脚本如何实现、测试如何证明。只删除实现却留下“必须执行”的指令，会使 agent 无法完成工作；只删除检查而保留成功声明，会产生错误的完成证据。

| 候选内容 | 推荐处理 | 保留的能力 |
|---|---|---|
| DSH 产品子系统正文 | 移出初始项目知识，保留必要模板或带来源的样例 | 子系统参考的组织与维护 |
| DSH 用户指南 | 在对照材料中保留，目标项目形成自己的 `guide/` | 面向使用者的任务指南 |
| Cordis 与 Session 专属检查 | 从 seed 的命令编排和适用规则中一致移除 | 文档与 Notes 的独立检查 |
| 网站发布 | 保留完整能力，或明确不纳入并处理全部调用点 | 不留下失效的发布必做步骤 |
| Host 构建前置 lint | 为文档工具确定独立验证入口 | 仍检查迁移的脚本代码 |
| DSH 术语与预算 | 保留规范与机制，依据目标文档调整条目 | 术语一致性和有意义的预算 |
| 额外开发 skills | 按实际调用场景保留或改接引用 | 首批五个 skills 的相关步骤可完成 |
| 历史 Notes | 区分来源理由和项目记忆 | 必要依据可追溯，新项目没有虚构历史 |

### 8.2 原文保留与后续适配的边界

“原封不动”是初始移植策略：先保留既有方法，避免凭概括重写而丢失条件和例外。它不意味着最终交付必须永远保留 `deepseek-harness` 名称、不存在的路径和无法运行的命令。后续仅针对确认的耦合点修改，记录理由并验证相关分支；没有证据表明需要改变的方法不主动重构。

目录移动时同时处理相对链接、模板示例、文件发现模式、配置清单、测试和网站路由。代码围栏中的 `<pkg>`、`<path>` 是模板输入，不能误当成真实断链；真实引用则不能以“只是示例”为由全部跳过。

### 8.3 冻结历史的特殊处理

在 DSH 的原样镜像里，不更改已有归档及清单。目标 seed 若只保留其中一部分来源材料，应在自己的初始历史中明确建立来源快照和新的初始状态，不把上游整份 manifest 与一个裁剪后的归档目录拼接使用。

来源材料不是新项目的活动决定。初始化目标 Git 基线后，归档冻结约束继续生效；以后不能以“模板整理”为由改写已封存内容。涉及双语确认时，先确认所保留内容，再建立目标可恢复对象和 sidecar。

### 8.4 保持足够的设计信息

文档清理按用途进行。当前参考说明描述实际行为，提案保留未决选项与风险，完整设计保留推导和实施方案，复盘保留必要时间线。不能把所有过去时、未来时、PR 引用或详细解释一概删除，也不能为了字数预算删掉验收条件与限制。

<a id="acceptance"></a>

## 9. 验收场景与验证证据

### 9.1 可执行验收矩阵

| 场景 | 操作 | 预期结果 |
|---|---|---|
| 独立接入 | 在不含 DSH 源目录的新仓库初始化 | 入口、依赖和命令都能解析到目标仓库 |
| Notes 新增 | 添加格式完整的 proposed，并完成必要配对 | 结构、格式与双语检查通过 |
| 非法状态 | 故意让文件状态与目录不一致 | 相关检查失败并定位文件 |
| 实现完成 | 更新提案为当前决定，移动并修复引用 | 不保留过期计划，链接与记录一致 |
| 文档移动 | 移动一篇文档但暂不修改引用 | 链接检查失败；修复后通过 |
| 双语变化 | 仅修改一侧，随后翻译并重新确认 | 首次检查失败，确认正确配对后通过 |
| briefing 恢复 | 使用最后确认版本生成最小翻译上下文 | 无须原 DSH 工作区即可恢复旧内容 |
| 归档封存 | 封存完整记录，运行正常校验 | 新记录入清单，旧记录保持原样 |
| 篡改归档 | 同时更改冻结正文与当前清单 | 相对可信 Git 基线仍然失败 |
| 删除归档 | 删除已封存文件 | 检查失败 |
| 子系统文档 | 用一个真实小模块填写参考文档 | 职责、接口与代码对应，引用可用 |
| 使用指南 | 在干净环境按项目 guide 操作 | 真实达到指南描述的结果 |
| 内容空泛 | 提交章节齐全但理由不足的 Note | 机器检查可能通过，语义审查明确指出缺口 |
| 范围收缩 | 删除一个 DSH 专属能力 | 对应要求和调用点一起移除，其余有效与违规样例仍按预期判定 |

负例在临时测试仓库或 fixtures 中运行，不对真实冻结历史做破坏性试验。测试基线应包含实际已提交的旧清单，否则无法证明跨提交的冻结保护。

### 9.2 检查范围必须证明

DSH 的 Markdown、配对和其他检查器有各自的文件发现范围。新增目录不一定自动被扫描。迁移时必须确认目标文件被发现，并用一个位于新目录的真实违规样例证明检查能够拒绝；只运行一个未扫描新文件的命令，绿色结果没有覆盖意义。

本设计文档位于 `.agents/belveth/docs/designs/`，不属于当前 DSH 常规 `docs/**` 和 `.agents/notes/**` 的配对范围。它按用户要求作为独立中文设计记录维护；不能把常规 `test:docs` 的成功当作已经覆盖此文件，也不应为了保存本设计而改动 DSH 的全仓治理政策。

### 9.3 证据与完成报告

每项验证记录实际运行的命令、工作目录、目标提交、工具版本、检查范围和结果。区分源仓库已通过、目标迁移包已通过、新项目已通过。记录未运行或因外部条件无法运行的分支，不沿用旧提交或原仓库的绿色状态。

最终完成要求是：核心流程可运行；被移除功能的规则和调用点已清理；违规样例能被拒绝；保留文档足以让新维护者理解接入与恢复；没有原工作区绝对路径或隐含 DSH 构建依赖。

### 9.4 模块组合与分批验证

本节定义初步验收范围，不是已执行的结果或固定批次计划。每批迁移完成后单独验证该批实际交付能力和必要依赖，记录尚未纳入的部分；第 9.1 节的完整矩阵与最终组合验证不替代批次验证。后续按真实批次细化操作和证据，不要求每批重复全部检查。

| 验收层次 | 验证内容 | 通过意味着什么 |
|---|---|---|
| 文件与依赖完整 | 文件归属明确、必要依赖齐全、规则/skill/命令没有缺失引用 | 模块或批次材料可以完整接入 |
| 模块流程可用 | 按实际职责完成维护操作，验证相关检查及适用负例 | 承诺的能力可用，不只是复制了文件 |
| 组合接入可用 | 独立新仓库中的共享文件、导航、命令与规则共同工作 | 内容模块可以带依赖按需使用 |

初步组合覆盖如下，不穷举全部排列；是否在哪一批运行由后续迁移范围决定。

| 组合 | 验证重点 |
|---|---|
| 静态骨架 + 公共文档基础 + i18n + Notes | 不安装其他内容模块，也能完成写入、双语维护和归档 |
| 静态骨架 + 公共文档基础 + i18n + Guide | 不安装 Notes，也能维护指南，不执行 Notes 专用检查 |
| 静态骨架 + 公共文档基础 + i18n + 全部内容模块 | 共享依赖只有一份，入口、命令和局部规则可共同工作 |

项目基础文档和 Subsystems 用真实小项目核对架构、命令和实现。Guide 与 Cookbook 实际执行所写步骤。Postmortem 可以使用明确标注的演练材料检查记录要求，不虚构项目事故史。公共检查、i18n 与 Notes 工具既验证正常样例，也验证断链、配对缺件、非法格式和冻结内容改写等相关错误能被发现。

接入或验证失败时明确报告缺失文件、失效命令和未覆盖范围，修正当前批次的相关问题。不得通过跳过必要检查宣称可用，也不得将某批的局部通过写成全部 seed 已完成。

<a id="workflows"></a>

## 10. 典型工作流程

### 10.1 修改一个子系统

agent 从根指令进入架构和子系统参考，读取当前源码与测试；确定行为变化后修改实现及相应文档。若涉及未来可能重新讨论的重要决定，按项目 Notes 政策更新记录。文档 skill 处理归属和配对，文字 skill 检查完整性，专项命令验证格式与链接，项目测试验证行为。完成后留下当前事实和必要决定，不把整段会话转录放进参考文档。

### 10.2 新增一个使用指南

先确定读者是使用者还是贡献者，以及需要完成的任务。使用者指南进入 `guide/`，维护仓库的流程进入开发指南或 Cookbook。按真实前提和步骤撰写，实际验证可观察结果，再维护语言配对与引用。平台有扩展能力时再加入扩展开发指南，不默认复制 DSH 的整个 `user/develop/`。

### 10.3 维护一个已失去价值的决定

读取当前实现、相关记录和入链，判断该决定是否仍约束未来修改。若仅实现细节变化，更新活动记录；若决定被反转，新增并交叉链接；若完全被吸收，按合并规则保留独有理由；若完成且未来价值低，按归档流程封存。不能因为文件短、旧或数量多就直接删除。

### 10.4 将失败经验变成改进

先修复实际问题并验证，再判断是否值得复盘。复盘记录为什么已有措施没有发现它，并链接新增测试或规则。只有经验具有可重复使用的依据时才修改 skill；一次事件不能自动变成所有任务的永久限制。DSH 关于定期维护 code-review skill 的 Cookbook 可以提供方法参考，但其中私有工具和调度器不在仓库中，不能承诺一并迁移。

<a id="tradeoffs"></a>

## 11. 取舍、风险与待定事项

### 11.1 已选路径与替代方案

| 方案 | 收益 | 代价 | 本设计选择 |
|---|---|---|---|
| 先整体移植，再逐项删减 | 保留细节、例外与依赖，能对照真实来源 | 初期材料较多，需要建立基线和清单 | 采用 |
| 从头重写通用规则和 skills | 初始文件少、名称统一 | 容易丢失实际方法，尚未运行就重新设计 | 不作为起点 |
| 只复制五份 SKILL.md | 复制简单 | 参考材料、命令和规则缺失 | 不满足可运行目标 |
| 按产物模块划分并共享基础能力 | 职责完整，内容模块可带依赖接入 | 需要跨目录记录文件归属与调用关系 | 采用，不以目录代替模块完整性 |
| 清单式接入 | 可人工或由 agent 完成，不引入安装器 | 需要明确文件合并和验证要求 | 首版采用 |
| 自动装配 | 可自动选择与合并模块 | 需要安装器、配置与冲突处理设计 | 首版不做 |
| i18n 独立归属且首版必需 | 保留原版协作与三件套归档 | 内容模块仍承担双语维护 | 采用，首版不做单语言支持 |
| 原 DSH 永久完整保留 | 来源能力最齐全 | 新仓库长期背负产品代码与政策 | 可作临时对照，不作为最终 seed |

### 11.2 主要风险

| 风险 | 表现 | 处理方式 |
|---|---|---|
| 依赖继续扩大 | 三个额外 skills 和聚合命令带入产品机制 | 按执行场景登记，逐项保留或适配 |
| 规则引用存在但不适用 | skill 要求不存在的 package、网站或分支 | 不只检查文件存在，还审查适用条件 |
| 假绿色 | 新目录未被扫描、禁用检查后全部通过 | 验证发现范围并运行针对性的违规样例 |
| 双语恢复丢失 | 只有 sidecar，没有相应 Git 内容 | 建立目标确认状态并测试 briefing 恢复 |
| 归档保护被弱化 | 仅比较当前哈希、清单可一起改写 | 使用可信的改动前 Git 基线 |
| 新仓库背负上游历史 | DSH 事故和决定被当作本项目事实 | 区分来源样例、规则依据和项目活动记忆 |
| 清理过度 | 只追求少文件、少字数，丢掉必要理由 | 按事实完整性和验收能力评价删减 |
| 适用环境受限 | 扩展翻译需要子 agent，脚本要求特定运行时 | 明确环境要求与未支持分支，不静默降级 |

### 11.3 实施前或打磨中需要确定的事项

- 独立目标仓库的实际位置，以及来源历史采用完整检出还是文件导入；本设计不假定目标目录已存在。
- 首版是否向使用者提供文档网站。i18n、subsystems 和 guide 已纳入体系，网站发布是单独能力。
- 各批次迁移的实际范围、模块文件清单、接入调整与具体验证；当前只定义初步验收范围，逐批迁移完成后独立验证。
- 非琐碎修改写入 Notes 的政策是否最终完整保留 DSH 范围；初始阶段保留，调整时给出明确理由。
- 三个额外开发 skills 在最终版本保留多少内容；先依据实际调用关系决定，不预先合并或改名。
- 目标宿主项目的测试、构建、发布命令如何接入；文档工具独立运行，业务检查由项目自己提供。

这些事项不阻止形成来源清单和复制对照材料，但不能在缺少决定时替它们宣称最终能力已完成。

<a id="sources"></a>

## 12. 交付物与来源

### 12.1 后续移植交付物

| 交付物 | 内容 |
|---|---|
| 可追溯的原版材料 | 来源提交、选定文件、完整 skill 目录、必要许可与参考 |
| 依赖及删减清单 | 每项依赖的用途、处理决定和对应验证 |
| 可运行的文档与 Notes 工具 | 独立专项入口、必要辅助模块、测试与配置 |
| seed 模块与接入说明 | 九个模块的职责、文件归属、必要依赖、接入调整和验收条件；首版清单式接入 |
| 初始化与维护指南 | 项目填写项、启用能力、验证和恢复方法 |
| 实际验收记录 | 每批独立验证、正例、负例、模块组合与新仓库接入结果和未覆盖分支 |

本次交付仅为这份设计与移植指南。后续实施应沿上述阶段继续，不把本文中的目标目录和验收场景当作已经创建或运行的事实。

### 12.2 来源索引

以下链接相对当前 DSH 工作区解析，用于审查本设计的依据。移植到独立仓库后，需要保留可追溯来源或重建有效引用，不能复制这些相对链接却省略目标文件。

- [根 AGENTS.md](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2FAGENTS.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/AGENTS.md.txt")：文档入口、Notes 要求与验证原则。
- [文档规则](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fdocs%2FAGENTS.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/docs/AGENTS.md.txt")：职责划分、写作、预算与引用。
- [Notes 规则](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2F.agents%2Fnotes%2FREADME.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/.agents/notes/README.md.txt")、[已实现记录规则](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2F.agents%2Fnotes%2Fimplemented%2FAGENTS.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/.agents/notes/implemented/AGENTS.md.txt")、[归档规则](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2F.agents%2Fnotes%2Farchived%2FAGENTS.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/.agents/notes/archived/AGENTS.md.txt")：状态与维护约束。
- [API 报告提案](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2F.agents%2Fnotes%2Fproposed%2Fprocess%2F2026-06-11-api-extractor-reports.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/.agents/notes/proposed/process/2026-06-11-api-extractor-reports.md.txt")、[移除 Notes 索引的决定](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2F.agents%2Fnotes%2Fimplemented%2Fprocess%2F2026-07-19-remove-generated-agent-note-index.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/.agents/notes/implemented/process/2026-07-19-remove-generated-agent-note-index.md.txt")：短 Notes 的实际用途。
- [dsh-doc](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2F.agents%2Fskills%2Fdsh-doc%2FSKILL.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/.agents/skills/dsh-doc/SKILL.md.txt")、[dsh-prose-standard](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2F.agents%2Fskills%2Fdsh-prose-standard%2FSKILL.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/.agents/skills/dsh-prose-standard/SKILL.md.txt")、[dsh-trim-cot-leakage](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2F.agents%2Fskills%2Fdsh-trim-cot-leakage%2FSKILL.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/.agents/skills/dsh-trim-cot-leakage/SKILL.md.txt")、[dsh-archive-agent-notes](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2F.agents%2Fskills%2Fdsh-archive-agent-notes%2FSKILL.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/.agents/skills/dsh-archive-agent-notes/SKILL.md.txt")、[dsh-translate-docs](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2F.agents%2Fskills%2Fdsh-translate-docs%2FSKILL.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/.agents/skills/dsh-translate-docs/SKILL.md.txt")：首批五个方法入口。
- [双语规范](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fdocs%2Fi18n%2FREADME.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/docs/i18n/README.md.txt")、[翻译规则](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fdocs%2Fi18n%2Ftranslation-rules.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/docs/i18n/translation-rules.md.txt")、[术语](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fdocs%2Fi18n%2Fterminology.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/docs/i18n/terminology.md.txt")、[风格样例](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fdocs%2Fi18n%2Fstyle-samples.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/docs/i18n/style-samples.md.txt")：配对与语义审查分工。
- [Postmortem 规范](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fdocs%2Fpostmortem%2FREADME.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/docs/postmortem/README.md.txt")、[子系统入口](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fdocs%2Fsubsystems%2FREADME.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/docs/subsystems/README.md.txt")、[用户文档入口](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fdocs%2Fuser%2Findex.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/docs/user/index.md.txt")：不同材料的职责。
- [代码审查 skill 维护指南](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fdocs%2Fcookbook%2Fmaintaining-dsh-code-review.md.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/docs/cookbook/maintaining-dsh-code-review.md.txt")：反馈如何进入规则，以及私有实现的限制。
- [命令定义](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fpackage.json.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/package.json.txt")、[检查编排](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fscripts%2Frun-gates.ts.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/scripts/run-gates.ts.txt")：现有命令与产品耦合。
- [Notes 结构](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fscripts%2Fagent-note-tree.ts.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/scripts/agent-note-tree.ts.txt")、[格式检查](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fscripts%2Fverify-agent-note-format.ts.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/scripts/verify-agent-note-format.ts.txt")、[归档入口](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fscripts%2Fverify-archived-agent-notes.ts.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/scripts/verify-archived-agent-notes.ts.txt")、[归档逻辑](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fscripts%2Farchived-agent-notes.ts.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/scripts/archived-agent-notes.ts.txt")：专项检查机制。
- [双语检查](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fscripts%2Fverify-translation-pairing.ts.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/scripts/verify-translation-pairing.ts.txt")、[briefing 入口](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fscripts%2Fgen-translation-brief.ts.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/scripts/gen-translation-brief.ts.txt")、[配对逻辑](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fscripts%2Ftranslation-pairing.ts.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/scripts/translation-pairing.ts.txt")：配对数据与 Git 内容恢复依赖。
- [链接检查](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fscripts%2Fverify-md-links.ts.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/scripts/verify-md-links.ts.txt")、[预算检查](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fscripts%2Fverify-doc-budgets.ts.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/scripts/verify-doc-budgets.ts.txt")、[skill 元数据检查](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2Fscripts%2Fverify-skill-invocation-metadata.ts.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/scripts/verify-skill-invocation-metadata.ts.txt")：扫描范围与检查能力。
- [PR CI](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2F.github%2Fworkflows%2Fci.yml.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/.github/workflows/ci.yml.txt")、[主分支 CI](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2F.github%2Fworkflows%2Fci-master.yml.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/.github/workflows/ci-master.yml.txt")：可信归档比较基线的接入。
- [来源许可](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream%2FLICENSE.txt#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream/LICENSE.txt")：原始版权与许可文本。

## Dev Note

本文规定目标与实施路径，未执行目标仓库创建、工具迁移、历史裁剪或发布。后续发现源规则与脚本行为不一致时，以当前可验证行为和明确的目标政策共同决定适配，不把这份来源快照当成永久事实。
