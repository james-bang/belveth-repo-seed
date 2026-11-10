# OpenKnowledge 独立 CLI 抽取设计

- 日期：2026-09-23。
- 状态：已验收。设计验收时尚未实施；当前第一阶段已完成，实际范围与结果见[验收记录](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-acceptance-20260923%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-acceptance-20260923/acceptance.md")。
- 来源：brainstorming 关于先抽取上游能力、后整合现有能力的设计讨论。
- 关联：[总体设计](../2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md)、[对应提案](../../../.agents/notes/proposed/process/2026-09-22-open-knowledge-headless-reuse.zh.md)、[源码与依赖分析](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-source-map.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-source-map.md")。

## 1 目标与范围

第一阶段从 OpenKnowledge 抽取可独立安装、一次性运行的 `bv seed` 和 `bv lint`，建立可验证的基础版本。以 `codebase-wiki` 完成“安装 → 初始化骨架与方法 → Agent 编写 → lint 检查 → 修正 → Git 保存”的完整流程，无需 MCP、HTTP 项目服务、编辑器或后台进程。

本文明确第一阶段交付范围。总体设计中的现有能力整合、归属调整、通用插件注册及生命周期机制均后置；总体设计的 `plugins` 配置和插件验收不适用于本阶段。后续按真实接入需求设计扩展接口，可能调整内部组织，不预先承诺插件 API 兼容性。

| 第一阶段纳入 | 留到后续 |
|---|---|
| seed 的创建计划、文件写入与已有内容保护 | Reference、Guide 方法与 Wiki 的融合 |
| codebase-wiki 骨架、模板、Wiki 与 OKF Skills | Notes、Postmortem 的归属调整 |
| lint 的 Markdown、Frontmatter、OKF 规则与 Schema 加载 | i18n、链接检查等既有工具接入 |
| 独立安装、资源定位、命令输出、来源追溯 | 通用插件注册、生命周期与扩展接口 |

既有 belveth 工具、文档与历史保持现状，不删除原解析器，不宣称新 CLI 已替代旧能力。知识文档遵循 OKF；配置、Schema、模板、目录说明与 Skill 资源保持各自格式。内容真实性由 Agent 调查和核对，Schema 与格式检查不能证明事实正确。

## 2 架构与取舍

采用单包 CLI 组织，保留上游解析和规则实现，适配外围配置、文件操作、资源交付与命令结果。项目保持 `belveth-repo-seed`，可执行名为 `bv`，实现位于 `packages/cli/`，使用 TypeScript、Node.js 24 和 ESM。

| 方案 | 收益 | 代价与选择 |
|---|---|---|
| 按独立 CLI 组织，保留上游规则 | 职责直接对应交付能力，减少跨包构建关系 | 采用；逐项记录源文件迁移与适配关系 |
| 保留上游 cli/core/server 分层，裁掉无关部分 | 源码目录更容易与上游对照 | 不采用；小型工具仍需维护跨包引用与构建 |

不改写 Markdown 解析器。Ajv 执行 JSON Schema，`yaml` 解析 Frontmatter，remark/unified 执行 OKF 正文规则，markdownlint 执行格式检查。保留这些实现有利于对照上游行为，避免重新验证 Frontmatter、语法树与错误位置；减少直接依赖声明并不一定减少传递依赖。

### 2.1 五个组成部分

| 部分 | 输入与职责 | 输出及边界 |
|---|---|---|
| 命令入口 | 参数解析，调用 seed 或 lint | 文本或单个 JSON 结果、退出码 |
| 配置与文件范围 | 项目根、`.belveth/config.yml`、忽略规则、Schema 映射 | 有效配置和适用路径，不加载服务设置 |
| seed | Pack 数据、有效配置、资源路径 | 创建计划及路径级创建、保留或失败结果 |
| lint | 文件内容、相对路径、有效规则与 Schema | 文档诊断、实际执行范围和执行失败；只读 |
| 内置资源 | codebase-wiki 定义、模板、OKF Schema、适配后的 Skills | 随包交付，从安装位置读取 |

Pack 是普通数据，规则是普通函数。外层读取文件和准备配置，规则接收已读取的文本、路径与数据，不自行打印、退出进程或改写内容。内部不拆独立 core/server 包，不引入依赖注入容器、文件系统抽象或第三方插件 SDK。

```mermaid
flowchart TD
    Config[项目配置] --> Seed[bv seed]
    Config --> Lint[bv lint]
    Pack[内置 codebase-wiki 与 Skills] --> Seed
    Seed --> Files[骨架与方法文件]
    Files --> Agent[Agent 调查、编写和刷新]
    Agent --> Docs[知识文档]
    Docs --> Lint
    Rules[OKF、项目 Schema、Markdown 规则] --> Lint
    Lint --> Result[诊断与执行状态]
    Result --> Agent
```

### 2.2 上游来源与依赖边界

固定来源为 `inkeep/open-knowledge` 主仓库提交 `d167c0252601810781c408417c65b215ccee846f`，不以 Skills 分发镜像作为实现来源。

| 抽取对象 | 上游位置 | 必要适配 |
|---|---|---|
| seed 计划与写入 | `packages/server/src/seed/plan.ts`、`apply.ts` | 去除已有服务项目前提，适配配置和独立文件操作 |
| Pack、目录说明和模板 | `packages/server/src/seed/starter.ts` | `.ok/` 改为 `.belveth/`，路径相对内容根，补充首页类型 |
| lint 外层 | `packages/cli/src/content/lint-runner.ts` 及其配置、扫描辅助 | 只读项目配置，统一范围、执行失败和结果输出 |
| 文档校验 | `packages/core/src/markdown/lint/` | 保留 Schema 与正文规则，修正失败被吞掉等外围行为 |
| MDX 项目规则 | `packages/core/src/markdown/lint/okf-project/rules.ts` | 接入 `project-no-mdx`，上游 CLI 尚未调用此规则 |
| Wiki 与 OKF 方法 | `packages/server/assets/skills/packs/codebase-wiki/`、`okf/` | 连同参考文件移除服务前提，采用原生文件工具和主动 lint |

[源码与依赖分析](../../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-source-map.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-source-map.md")列出调用链、规则文件和直接第三方包；其中 19 个源码文件、14 个直接包只代表注明的规则静态 import 范围，不是完整 CLI 或安装依赖总数。外围还涉及参数、ignore 和 JSONC 处理；最终依赖以独立打包、安装和运行验证为准。

MCP、HTTP、编辑器、CRDT、数据库、监听、遥测、安装上报及服务锁不进入运行链。不通过引入完整 server 包复用少量函数，也不凭 dependencies 列表或打包器裁剪推断交付物已独立。内置 Schema 是运行真源，不依赖服务导出的 `.ok/okf/` 副本。

## 3 配置与文件组织

两个命令共同读取项目内 `.belveth/config.yml`，不加载用户全局配置或项目本地覆盖层。最小配置为：

```yaml
content:
  dir: wiki
pack: codebase-wiki
```

`content.dir` 决定知识内容根；`pack` 只决定 seed 的初始化资源，不决定 lint 是否检查文档。第一阶段交付 codebase-wiki，不保留未实现的 `plugins` 协议。lint 可以检查手写或其他工具生成的知识文档，不从模板标题或 Skill 自然语言推导规则。

### 3.1 可选领域 Schema

OKF 是受管理知识的基础检查，不依赖可选开关。需要确定性的领域约束时，在同一配置增加映射：

```yaml
schemas:
  - appliesTo: "modules/**"
    file: ".belveth/schemas/module.schema.json"
```

`appliesTo` 匹配相对内容根、去掉扩展名的文档路径；`file` 相对项目根。多个匹配 Schema 共同约束文档，不互相覆盖。不配置 `schemas` 时不增加领域约束，不自动扫描 Schema 目录。

只加载明确指定的本地文件，不联网下载，不增加跨文件 `$ref` 解析器；同一 Schema 内的引用交由 Ajv 处理，不能解析或编译时报告执行失败。项目 Schema 由维护者确定约束，Agent 可按明确要求起草。类型词汇开放，不要求每个领域自定义 Schema，不将 Markdown 写作契约批量转成 Schema。

### 3.2 初始化后的结构

```text
project/
├── .belveth/
│   ├── config.yml
│   └── schemas/                 # 仅在项目需要领域约束时添加
├── .agents/
│   └── skills/                  # Wiki 与 OKF 方法及参考文件
└── wiki/
    ├── OVERVIEW.md
    ├── log.md
    ├── architecture/
    ├── modules/
    │   └── .belveth/
    │       ├── frontmatter.yml
    │       └── templates/
    │           └── module-page.md
    ├── flows/
    ├── concepts/
    └── guides/
```

五类内容目录分别携带目录说明与模板。目录说明解释内容归属，不向文档隐式注入属性；模板提供 Frontmatter 和正文起点，实例化时去掉 `template:` 身份标记。首页补充有效 `type`，例如 `Overview`，不以关闭 OKF 规则解决上游占位内容的缺项。

Pack 的目标路径相对 `content.dir`，适配上游数据中的 `wiki/` 前缀，避免生成 `wiki/wiki/`。`.belveth/` 替代工具命名空间，不改变 OKF 协议；Skills 默认在 `.agents/skills/`，供 Agent 发现和读取。

## 4 命令行为

CLI 只处理本次调用，结束后不保留监听、后台任务或持久化缓存。解析与 Schema 编译缓存仅存在于单次执行中。

| 命令 | 接口 |
|---|---|
| 初始化 | `bv seed [--pack codebase-wiki] [--dry-run] [--json] [--skills-dir <path>]` |
| 检查 | `bv lint [path] [--json]` |

两个命令共用 `--project <dir>`，默认调用目录，不向上寻找项目。该参数相对调用目录解析，其余用户路径相对确定后的项目根。内容根、Schema 和 Skill 输出位置位于项目内；符号链接不能使目标越界。lint 显式目标必须位于内容范围内。

### 4.1 seed：计划与写入

| 配置与参数 | 行为 |
|---|---|
| 无配置，指定 `--pack codebase-wiki` | 计划创建最小配置、骨架和 Skills，内容根默认 `wiki` |
| 无配置，未指定 Pack | 报告缺少初始化选择，不默选其他 Pack |
| 已有配置，未指定 Pack，或参数与配置一致 | 按配置补齐缺失资源，保留配置原文 |
| 参数与已有配置的 Pack 冲突 | 报错，不覆盖配置 |

seed 先读取配置与包内资源，计算全部目标，检查路径、文件类型冲突和资源缺失，再创建缺失文件。`--dry-run` 执行相同的计划检查，不创建文件或目录。文件采用 `wx` 排他创建，已有正文、模板和配置保留。

已有同名 Skill 目录整体保留并报告，不混入新版参考文件，也不宣称版本已更新。新 Skill 完整写入项目内临时目录后，再移入确认不存在的目标；若发布时目标已存在，保留该目标并报告。仅清理本次临时目录。

写入失败时停止后续操作，报告已经完成的部分，修正原因后可重跑补齐；不删除已成功创建的内容来模拟整目录事务。seed 不生成知识正文，不执行模型，不升级模板或 Skill，不迁移旧项目，也不探测编辑器或修改全局 Agent 配置。

### 4.2 lint：范围与规则

| 检查 | 负责的内容 |
|---|---|
| OKF | 通用元数据、保留文件名、日志与索引等正文结构，以及 MDX 限制 |
| 项目 JSON Schema | 对匹配文档增加显式字段约束 |
| Markdown 格式 | 标题、列表、空行等，沿用上游实现及原生数据配置 |

默认检查 `content.dir`，也可以指定其中一个文件或目录。扫描排除隐藏目录、工具资源和 `node_modules`，不跟随目录符号链接；遵循项目内 `.gitignore`，额外排除使用 `.belvethignore`，不兼容 `.okignore`，不读取用户全局 Git ignore。显式文件也遵守相同范围与排除规则。

`.md` 执行文档校验；范围内 `.mdx` 通过上游 `project-no-mdx` 报告不符合 OKF，不静默忽略。该规则处理路径集合，不要求通用多文档插件机制。链接有效性、双语配对及内容真实性不属于本阶段的自动检查。

lint 先验证配置、准备匹配规则、加载并编译 Schema，再按内容相对路径排序检查文件，汇总实际调用类别、完成范围和诊断。整库检查报告完全未命中文档的已配置映射，子集检查不误判其他目录的映射。范围为空不得显示为通过。

Markdown 配置保留项目内原生数据查找与继承，支持 JSON、JSONC、YAML 和相应数据格式的 `.markdownlintrc`，不执行 JavaScript 配置。配置、Schema 或规则执行失败必须显式报告，不能吞掉异常或当作未启用。文档 YAML 语法错误属于文档问题，不能当作空 Frontmatter；工具配置 YAML 错误属于执行失败。

lint 始终只读，不提供 `--fix` 或 `--errors-only`。Agent 根据诊断修正文件，再重新检查。

### 4.3 结果与退出码

文本与 JSON 由同一结果生成。`--json` 的 stdout 只输出一个 JSON 对象，不混入进度文字；错误也进入结构化结果。命令入口统一处理未捕获异常，内部不通过宽泛捕获返回空结果。

| 退出码 | seed | lint |
|---|---|---|
| `0` | 计划或写入完成，已有内容明确保留 | 检查已实际完成，无文档或执行问题 |
| `1` | 不使用 | 检查完成，有文档告警或错误 |
| `2` | 参数、配置、资源或文件操作失败 | 范围、配置、读取或规则执行失败，包括没有实际检查 |

seed 区分预览和实际执行，报告路径级创建、保留与失败。lint 结果包含 `status`（`passed`、`findings`、`failed`）、`fileCount`（完成文档校验的文件数）、`ran`（实际调用类别）、`diagnostics` 和 `failures`。路径级 MDX 诊断不等于完成该文件的 Markdown 文档校验，不以文档计数代替项目规则执行状态。

文档诊断包含内容相对路径、从 1 开始的行列、来源、规则标识、严重程度与说明。执行失败涉及路径时注明相对项目根还是内容根。有执行失败时退出码 `2` 优先于 `1`，部分结果不能显示为通过。

## 5 Skills 与 Agent 工作流

随包交付适配后的 codebase-wiki 与 OKF Skills，连同参考文件一起检查间接服务依赖。seed 安装方法不等于 Agent 已执行方法。

| 保留的方法 | 无服务执行方式 |
|---|---|
| 源码调查与范围确认 | Agent 读取真实源码、已有文档、目录说明和模板，确认覆盖范围及页面清单 |
| 模板与来源引用 | 原生文件工具编写页面，保留有效 Frontmatter 和来源证据，复用已有事实所有者 |
| 写入后检查 | 主动运行 `bv lint`，阅读诊断、修正并重跑 |
| 页面导航与引用核对 | Agent 检查首页覆盖和引用，不声称具有服务链接索引的完整审计能力 |
| 增量刷新与日志 | 通过 Git 差异更新相关页面，记录本轮修改和调查基线 |

保留 `internal`／`public` 读者选择，以及 `tour`／`standard`／`exhaustive` 深度，保存到首页 `profile`；这些属于 Agent 内容方法，不增加 CLI 工作流调度参数。内部引用与公开 GitHub 来源按对应读者要求组织，公开内容仍需审查。

首次生成先调查、确认范围和页面清单，再编写。刷新读取首页 `source_commit` 和已有 profile，以真实源码仓库的 `source_commit..HEAD` 判断变化；该区间不包含未提交内容，是否纳入工作区修改必须说明。缺少 Git 基线时可以完整调查并记录原因，不伪造提交值。

完成内容与检查后才更新调查基线、profile 和日志；中途源码变化先复核影响，未完成时不能标为已刷新。`log.md` 新日期条目置顶，旧条目保持原文。最后查看 Git diff，按宿主规则保存。

移除 MCP 写入、服务历史、服务预览和服务链接索引操作及其启动前提。原生文件或必需工具不可用时报告真实缺口。第一阶段不引入原 belveth 写作方法与专项检查；宿主已有工具可以按其现行规则使用，但不计作新 CLI 已交付的能力。

## 6 验收与来源记录

验收以实际结果为依据，分三层证明独立抽取完成。现有上游发布版实验不替代目标 CLI 的验证。

| 层次 | 必须观察到的结果 |
|---|---|
| 独立交付 | 仓库外安装打包产物，内置资源可定位；无相邻上游源码、完整服务包或后台进程依赖 |
| 命令行为 | seed 预览前后文件树字节不变，首次创建成功，重跑保留编辑内容；配置冲突、路径冲突和部分失败可判断 |
| 命令行为 | lint 的 OKF、领域 Schema、格式正反例及 MDX 诊断正确；显式文件与目录范围一致；缺失 Schema、规则失败、空范围和退出码符合约定 |
| 实际工作流 | Agent 对真实代码仓库完成一次 Wiki 生成，再针对一次已知代码变化完成刷新，实际读取方法、处理诊断并保留可信基线与日志 |

规则使用有意义的正反例，文件夹样例验证配置与读写，安装包验证依赖和资源，Agent 演练验证方法可执行性。格式通过、Skill 文件存在或 CLI 可启动，都不能单独证明整套工作流完成；页面导航与事实依据另行核对并说明限度。

记录固定上游版本、源文件与目标对应关系、原要求、必要改动、理由、能力影响与验证结果。完整性针对本阶段选定能力，不代表复制整个上游仓库；先保留所选材料与来源，再适配并裁去无消费者内容。历史原始 JSON、日志和冻结内容不改写。

文档检查使用 `pnpm run test:docs`；工具实施还按[项目入口](../../../AGENTS.md)执行类型检查、工具测试与相关宿主验收。正式运行记录按[迁移规则](../../AGENTS.md)放入专题目录，注明源码版本、构建产物、环境、实际范围及未覆盖部分。

## 7 开放事项与后续边界

核心范围、代码组织、配置、命令行为和三层验收已明确。以下交付事项仍需在对应动作前确定，不能以设计验收冒充已经完成：

- npm 包名、最终锁定的依赖版本及构建产物的资源交付方式。
- 首个真实验收宿主、调查源码范围和用于增量刷新的已知变更。
- 复制源码前的许可、声明与交付处理。上游声明 `GPL-3.0-or-later`，本仓库为 MIT；不把移植内容直接归入原有许可，也不在本文变更仓库许可。

现有能力的整合归属、专项插件集合、辅助数据加载和通用插件协议属于后续设计，不作为第一阶段未完成项。总体设计保留这些方向；接入时再依据实际消费者明确接口和替代验证，第一阶段不删除旧工具或改写已有历史。
