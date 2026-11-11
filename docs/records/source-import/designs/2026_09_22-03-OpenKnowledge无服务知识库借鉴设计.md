# 基于 OpenKnowledge 的 BelVeth 无服务知识框架设计

- 日期：2026-09-22。
- 状态：已验收。架构方向已经确认；基础 CLI 已完成第一阶段抽取，后续插件尚未实现，待定细节见[开放事项](#10-开放事项)。
- 来源：brainstorming 设计讨论、OpenKnowledge 源码核对及无服务实验；版本与依据见[来源记录](#11-来源与依据)。
- 关联：[对应提案](../../../../.agents/notes/proposed/process/2026-09-22-open-knowledge-headless-reuse.zh.md)、[源码与依赖分析](../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-source-map.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-source-map.md")。

## 1 目标与核心选择

本文件保留总体架构与后续整合方向。第一阶段交付范围由[独立 CLI 抽取设计](../README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_23-01-OpenKnowledge%E7%8B%AC%E7%AB%8BCLI%E6%8A%BD%E5%8F%96%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_23-01-OpenKnowledge独立CLI抽取设计.md")单独定义：先抽取 seed、lint、codebase-wiki 与必要的无服务适配，再整合现有能力。本文件中的通用插件机制、`plugins` 配置、能力归属调整与插件验收均属于后续阶段，不作为第一阶段交付要求；第一阶段配置和扫描行为以该专项设计为准。

让 Agent 在普通代码仓库中建立和维护有源码依据的知识库。Agent 使用原生文件工具调查、编写和刷新 Markdown，用 Git 保留版本；BelVeth CLI 提供两个一次性命令：`bv seed` 初始化骨架与方法，`bv lint` 检查文档并报告问题。整个过程无需启动 MCP、HTTP 项目服务、桌面应用或浏览器编辑器。

架构采用三个相互配合的选择：

- **以 OpenKnowledge 的相关实现为基础。** 保留成熟的解析与校验能力，重整配置、文件操作和命令输出，避免重新实现一套规则。
- **以插件接入现有 seed 能力。** 选择有价值的方法和检查，共用基础框架，减少重复配置与解析。
- **以 codebase-wiki 组织代码知识。** 增强它已有的页面体系，保留独立决策、故障记录和专项检查的职责，避免复制同一事实。

纳入框架管理的知识文档遵循 OKF；配置、Skill、模板等工具资源继续使用各自格式。领域 JSON Schema 按实际约束需要增加，不要求每个插件都有自己的 Schema。

成功的使用过程是：Agent 读取方法和约定，调查源码，编写知识文档，运行检查并修正，核对事实依据，最后通过 Git 保存结果。机器检查与内容真实性分别验证。

本设计不包含文档 CRUD 平台、搜索引擎、实时协作、Shadow Git、自动远程同步、模型调用服务或动态插件市场。普通读写、`rg` 和 Git 操作继续由 Agent 完成；首版不构建完整图谱或自动索引生成器。

正文依次说明[组成与分工](#2-组成与分工)、[Wiki 与现有能力整合](#3-codebase-wiki-如何整合现有能力)、[项目配置](#4-项目配置与知识格式)、[命令执行](#5-seed-与-lint-如何执行)、[Agent 工作流](#6-agent-如何生成和刷新知识)，再给出内部布局、迁入约束、验收和开放事项。

## 2 组成与分工

框架提供共同的文件处理和校验能力，插件提供具体领域的资源与规则，Agent 执行需要调查和判断的工作。CLI 不调度 Agent，也不处理自然语言任务。

```mermaid
flowchart TD
    Config[项目配置] --> Seed[bv seed：初始化]
    Config --> Lint[bv lint：检查]
    Plugins[插件：骨架、方法、检查] --> Seed
    Plugins --> Lint
    Seed --> Resources[骨架与 Skills]
    Resources --> Agent[Agent 调查、编写与刷新]
    Agent --> Docs[知识文档]
    Docs --> Lint
    OKF[OKF 基础规则] --> Lint
    Lint --> Result[诊断与执行状态]
    Result --> Agent
```

### 2.1 各类材料分别解决什么问题

| 材料或能力 | 作用 | 需要分清的边界 |
|---|---|---|
| OKF | 约定可移植知识的结构，以及类型、来源、生成、验证和生命周期等通用语义 | 不统一所有领域分类，也不证明内容真实 |
| JSON Schema | 检查字段类型、必填项、枚举及条件约束 | 不理解正文含义，不验证事实 |
| 目录说明 | 描述目录用途与内容归属 | 不向子文档隐式注入属性 |
| 模板 | 提供新文档的属性和正文起点 | 不自动迁移旧文档，也不自动生成校验规则 |
| Skill | 指导调查、编写、引用、刷新与审查 | 不代替校验器，安装完成也不表示方法已执行 |
| 文件系统与 Git | 保存内容、查看差异、维护版本 | 不提供实时协作状态 |

**插件**是可选能力的接入单元，可以按需提供骨架、方法和检查。**Pack**是其中用于初始化的资源组合。seed 消费 Pack 与 Skill 资源，lint 消费适用的检查；lint 不从模板标题或 Skill 的自然语言推导规则，因此也能检查手写及其他工具生成的文档。

### 2.2 插件的最小契约

| 组成 | 消费方 | 输入与结果 | 边界 |
|---|---|---|---|
| 骨架 | seed | 依据插件配置提供目录说明、模板、初始文档与可选 Schema 资源，进入统一创建计划 | 插件不自行覆盖文件，不运行模型 |
| 方法 | Agent | 安装后的 Skill 与参考文件规定调查、写作、刷新和审查 | seed 安装方法不表示 Agent 已执行方法 |
| 单文档检查 | lint | 文本、相对路径及有效配置产生文档诊断 | 适用于 Frontmatter 和正文结构，不假装掌握整库关系 |
| 多文档检查 | lint | 声明范围内的文档集合及检查所需材料产生关系诊断 | 适用于链接、双语配对等；需要的辅助数据有明确归属 |

插件不必同时提供上述全部内容。`codebase-wiki` 可以只提供骨架与方法，基础校验由框架的 OKF 规则承担；i18n 可以提供双语维护方法和配对检查，无需另建一套 Wiki 目录。

框架负责公共配置、内容范围、扫描、解析和诊断输出。插件声明自己的配置、适用文件与领域要求；启用某个插件不等于让它检查全部文档。插件通过文档和元数据协作，不接管彼此的生成流程，也不重复实现公共扫描和输出。

专项文件由外层适配代码读取，纯规则接收已读取的数据。单文档检查处理字段与正文；多文档检查处理链接、配对等关系。插件不得绕过统一错误报告，也不能在 lint 中确认翻译、归档或改写正文；这些写入操作由相应方法另行组织。

插件随 CLI 一起发布，项目按需选择已交付能力。首版不提供网络下载、热加载、执行项目自带插件代码或独立的第三方 JavaScript SDK。

## 3 codebase-wiki 如何整合现有能力

`codebase-wiki` 是首个完整领域场景。它已经具有静态骨架、源码调查方法、页面组织、增量刷新和日志纪律；知识正文由 Agent 按方法编写，seed 本身不分析源码或生成完整 Wiki。

### 3.1 初始化后的文件组织

以下结构描述采用框架后的宿主项目，不表示这些实现已经创建：

```text
project/
├── .belveth/
│   ├── config.yml
│   └── schemas/                 # 可选的项目字段约束
│       └── module.schema.json
├── .agents/
│   └── skills/                  # Agent 使用的方法
└── wiki/
    ├── OVERVIEW.md              # 首页、导航、profile 与 source_commit
    ├── log.md                   # 每次生成或刷新的记录
    ├── architecture/
    ├── modules/
    │   └── .belveth/
    │       ├── frontmatter.yml  # 目录说明
    │       └── templates/
    │           └── module-page.md
    ├── flows/
    ├── concepts/
    └── guides/
```

五类目录分别保存架构、模块、流程、概念和任务指南；每个目录都携带 `.belveth/frontmatter.yml` 目录说明和对应模板。首页连接知识页面，模块与概念页通过实际关系互链。宿主按所选深度创建页面，不需要为每个目录制造内容。

根目录 `.belveth/` 保存项目配置与可选 Schema，内容目录内的 `.belveth/` 保存目录说明和模板。这个名字替代上游工具目录 `.ok/`，不改变 OKF 协议。Skills 仍默认安装到 Agent 可发现的 `.agents/skills/`。

模板中的 `template:` 标记模板身份，实例化文档时去掉；文档属性来自模板或显式填写，目录说明不参与属性继承。保留模板的正文结构，可替换变量按选定实现处理，不扩展为通用模板语言。

### 3.2 Pack 提供的生成与维护方法

| 方法 | 保留的能力 |
|---|---|
| 调查与定范围 | 先阅读源码和已有文档，再确认覆盖范围与页面清单 |
| 按读者组织 | `internal` 使用源码相对链接；`public` 使用公开 GitHub 引用并排除内部信息，默认内部读者 |
| 按深度组织 | `tour` 以首页、少量架构和主要流程为主；`standard` 增加模块与概念；`exhaustive` 扩展子模块、指南及失败模式 |
| 图示与导航 | 首页、架构图、模块、流程图、概念解释和任务指南相互连接 |
| 增量刷新 | 读取 `profile` 和 `source_commit`，按 Git 差异更新受影响页面 |
| 运行记录 | 每次生成或刷新记录一条日志，并引用修改过的页面 |

读者与深度是 Agent 的内容选择，保存在首页的 `profile` 中，不作为 CLI 调度参数。具体生成与刷新过程见[Agent 工作流](#6-agent-如何生成和刷新知识)。

`log.md` 使用 OKF 保留文件规则：新日期条目置于顶部，旧条目保持原文。它记录 Wiki 的生成刷新过程，不替代 Notes 中的决策理由和生命周期。模板标题齐全也不代表正文准确、操作可执行或公开内容已经审查。

### 3.3 现有能力的整合归属

| 现有能力 | 整合归属 | 必须保留的语义 |
|---|---|---|
| Reference | 增强架构、模块、流程等页面的方法与模板 | 事实归属、接口条件、错误与边界的完整说明 |
| Guide | 增强 `guides/` 的写作与审查方法 | 前提、步骤、成功信号、恢复及实际操作验证 |
| Notes | 可选的独立记录与检查能力 | 决策理由、替代方案、生命周期及冻结历史保护 |
| Postmortem | 可选的独立记录与方法 | 事件证据、因果分析、遗漏的防线与验证 |
| i18n | 可选的维护方法与跨文档检查 | 配对范围、结构、来源确认与翻译质量的区分 |
| 链接检查 | 可选的跨文档检查 | 真实目标与锚点检查；不宣称覆盖外部 URL 或完整图谱 |
| Testing、段落、预算和 Skill 元数据检查 | 保留现有责任，按实际需要选择迁入 | 不因已有脚本存在就自动注册为插件；测试证据不被格式检查替代 |

Reference 和 Guide 的有效要求融入对应页面与方法，不重复维护同一事实。已有宿主文档仍优先链接和复用，不能为了满足新骨架而覆盖或复制人工内容。

现有 Markdown `SCHEMA.md` 是作者与审查者使用的写作契约，涵盖触发条件、内容归属、必要证据和维护判断。插件保留其中有价值的方法；JSON Schema 只表达可机器检查的数据约束，不能通过批量转换写作契约来代替作者判断。

## 4 项目配置与知识格式

同一份项目配置决定内容范围与启用的插件，同时供 seed 和 lint 使用。OKF 是受管理知识的共同要求，领域规则按需叠加。

### 4.1 一份配置驱动两个命令

```yaml
# .belveth/config.yml
content:
  dir: wiki
plugins:
  codebase-wiki: {}
```

`content.dir` 指定知识内容根。`plugins` 将插件标识映射到配置对象：出现表示启用，对象内容由对应插件验证。最小配置无需额外领域 Schema；增加 i18n 等能力时，应显式配置其适用范围。

seed 根据这份配置初始化资源，lint 执行基础规则和插件检查。不能因为发现某个目录就自动启用插件，也不能生成一套未纳入运行配置的内容。配置入口检查非空内容目录、字段类型、插件标识、规则名称与 Schema 映射；未知或未交付的插件不能被静默忽略。

首版只读取项目的 `.belveth/config.yml`，不加载用户目录、项目本地覆盖层或服务设置。上游完整 OpenKnowledge 配置不能直接当作目标配置；其 `contentRules` 与目标 `plugins` 不构成两套并行配置协议。

### 4.2 OKF 基础约束与领域扩展

受管理的知识文档统一接受 OKF 检查，不通过可选插件关闭。非保留知识文档需要非空 `type`，类型词汇开放；可以使用 `module`、`guide` 或项目自定义字段，不必因此建立 Schema。

只有明确需要自动检查的领域要求才增加 Schema。例如“模块页必须填写非空负责人”可以检查，负责人是否实际承担该模块仍需核对。模板、目录说明和 Skill 中的要求不会自动成为 lint 规则。

OKF 共享字段遵循其原有语义。例如，不能让 `status` 同时表示互不兼容的领域流程与 OKF 生命周期；项目流程应使用含义明确的字段。生成者、验证者和证据分别记录，不能为通过检查而编造 `verified` 或 `sources`。

知识文档与工具资源按用途区分。配置、Skill、Schema、目录说明和模板不会仅因使用 Markdown 或 YAML 就承担知识页的 `type` 要求。

### 4.3 Schema 如何选择和加载

OKF 内置 Schema 随程序发布，维护者根据固定规范编写。项目 Schema 由维护者确定约束，Agent 可按明确要求起草，保存到 `.belveth/schemas/`，通过显式映射应用。

映射按内容相对路径去掉扩展名后匹配。例如 `content.dir: wiki` 时，模块页的范围写作 `modules/**`；若内容根是项目根，则写作 `wiki/modules/**`。Schema 的 `file` 相对项目根解析。多个匹配 Schema 同时约束文档，不互相覆盖；映射在插件配置中的具体字段位置仍是[开放事项](#10-开放事项)。

只加载明确指定的本地 Schema，不扫描目录自动启用，也不联网下载。首版不增加跨文件 `$ref` 解析器；同一 Schema 内的引用由 Ajv 处理，无法解析的引用报告编译失败。

方法只能引用实际交付的规则说明或真实存在的 Schema，不能假定服务已经导出可读副本。Schema 的修改应反映约束变化，不能为了让错误文档通过而放宽规则。框架不提供远程 Schema 注册中心，也不从领域名称或 Skill 自然语言自动推导 Schema。

### 4.4 文件范围与规则配置

`content.dir`、项目 Schema 和 Skill 输出位置必须位于项目内，符号链接不能让读写目标越界。扫描跳过隐藏目录、`node_modules` 和工具资源，不跟随目录符号链接；显式文件目标同样遵守范围与排除规则。

沿用项目内 `.gitignore` 的过滤语义，不执行 Git 命令加载用户全局 ignore。工具专用 ignore 的命名与兼容范围尚待固定。

纳入 OKF 知识的最终产物采用 `.md`。上游虽然扫描 `.mdx`，但 `ok lint` 没有接入项目级 `project-no-mdx`；不能把该命令通过解释为 `.mdx` 符合 OKF。目标的具体扫描策略与项目级规则接入仍需确定，完成前不能宣称提供完整合规审计。

Markdown 格式检查保留原生数据配置查找与继承能力，读取 JSON、JSONC、YAML 及相应数据格式的 `.markdownlintrc`，不执行 JavaScript 配置。规则配置、Schema 和路径映射都在执行前验证；失败状态统一由命令输出。

## 5 seed 与 lint 如何执行

两个命令只处理本次调用，结束后不保留监听、后台任务或持久化缓存。文件是否成功初始化、文档是否通过检查、内容是否真实，是分别判断的结果。

### 5.1 命令与路径约定

| 命令 | 首版接口 | 结果 |
|---|---|---|
| seed | `bv seed [--pack codebase-wiki] [--dry-run] [--json] [--skills-dir <path>]` | 创建骨架、最小配置和适配后的 Skills，或只返回计划 |
| lint | `bv lint [path] [--json]` | 检查整个内容目录或其中一个文件、目录 |

两个命令共享 `--project <dir>`，默认使用调用时的工作目录，不向上寻找项目。`--project` 相对调用目录解析，其余用户输入路径相对确定后的项目根解析。lint 未给 `path` 时检查 `content.dir`，显式目标必须位于内容范围内。

seed 不增加交互式确认或独立 init 命令，使用 `--dry-run` 预览。lint 首版只读，不提供 `--fix` 或 `--errors-only`；Agent 根据诊断编辑文档后重跑。

### 5.2 seed：先形成计划，再创建缺失资源

seed 接收项目根、有效插件配置和 Skill 输出位置，返回每个目标的创建、保留或失败结果。

1. **读取配置。** 首次使用 `--pack codebase-wiki` 时，将最小插件配置加入创建计划，内容目录默认 `wiki`；已有配置时，使用其启用集合与内容目录并保持原文。
2. **收集资源。** 根据已启用插件的 Pack 数据计算目录说明、模板、首页、日志、可选 Schema 和 Skills 的目标。
3. **检查计划。** 核对路径、已有文件类型与包内资源。类型冲突、越界或资源缺失时停止；预览也执行这些检查，但不创建任何文件或目录。
4. **创建缺失内容。** 创建不存在的目录和文件；文件采用 `wx` 排他创建，保留已有正文、模板和配置。
5. **返回实际结果。** 写入失败时停止后续操作，报告此前已经完成的部分。修正原因后可以重跑补齐，不删除成功创建的内容来模拟整目录事务回滚。

目标 Pack 的文档路径相对内容根。上游数据自带的 `wiki/` 前缀需要适配，避免在 `content.dir: wiki` 下生成 `wiki/wiki/`。模板身份与正文结构按[文件组织](#31-初始化后的文件组织)保留。

Skills 默认输出到 `.agents/skills/`，可通过 `--skills-dir` 显式指定项目内位置。随包交付适配后的 `codebase-wiki` 与 OKF 方法；不探测编辑器、不改全局 Agent 配置、不做旧名称迁移或安装上报。

已有同名 Skill 目录整体保留并报告，不向其中混入新版参考文件，也不宣称已更新其版本。新 Skill 先完整写入项目内的临时目录，再移入确认不存在的目标；若发布时目标已存在，则保留目标并报告。清理仅限本次临时目录，避免半套资源在重跑时被误认成完整安装。

seed 成功表示资源创建或保留完成。模板升级、Skill 升级、旧项目整体转换和已有文档迁移不属于这个命令的职责。

### 5.3 lint：读取内容，执行规则，汇总诊断

lint 使用相同的插件配置，检查内容不必由 seed 创建。

1. **确定检查范围。** 验证配置，确定基础规则、插件和适用范围。缺少配置或配置无法解析时报告执行失败。
2. **选择文件。** 枚举内容范围内的 Markdown，应用排除规则，并按内容相对路径排序。显式文件同样受约束；没有可检查文件时报告未执行检查。
3. **准备规则。** 加载并编译 Schema、路径匹配及 Markdown 配置。无效 Schema、不可读配置和无效匹配模式在检查前报错。
4. **执行检查。** 逐文件运行 OKF、匹配的领域 Schema 与所选格式规则，再运行需要文档集合的插件检查。逐文件通过不能替代关系检查。
5. **汇总结果。** 保留诊断和实际执行范围。读取或规则执行失败必须上报，不能吞掉异常或将失败规则当作未启用。

整库检查需要报告完全未命中文档的启用映射；检查子集时不误判其他目录的映射。OKF 通过不能掩盖已配置专项检查没有生效，空结果也不能代替覆盖说明。

文档中的无效 YAML 属于文档问题，应给出语法诊断，不能当作空 Frontmatter。工具配置中的无效 YAML、缺失 Schema 或校验器异常属于执行失败。二者使用不同的结果类别。

### 5.4 输出与退出码

文本与 JSON 都从同一个命令结果生成。使用 `--json` 时，stdout 只输出一个 JSON 对象，不混入进度文字；错误也进入结构化结果。命令入口统一捕获未处理异常，内部不能用宽泛捕获返回空结果。

| 退出码 | seed | lint |
|---|---|---|
| `0` | 计划或写入完成，已有内容明确保留 | 至少检查一份文件、执行了启用规则且没有诊断或执行问题 |
| `1` | 首版不使用 | 检查完整结束，但有文档告警或错误 |
| `2` | 参数、配置、资源或文件操作失败 | 配置、范围、文件读取或规则执行失败，包括没有实际检查 |

seed 结果区分预览和实际执行，携带路径级创建、保留与失败信息。lint 结果至少包含下列字段：

| 字段 | 含义 |
|---|---|
| `status` | `passed`、`findings` 或 `failed` |
| `fileCount` | 实际完成校验的文件数 |
| `ran` | 实际调用过的校验类别；不能据此推断所有文件均已完成 |
| `diagnostics` | 文档问题：文件路径、从 1 开始的行列、来源、规则标识、严重程度和说明 |
| `failures` | 配置或执行失败；涉及文件时标明路径相对项目根还是内容根 |

文档诊断路径相对内容根。只要存在执行失败，退出码 `2` 优先于文档问题的 `1`，部分结果不得显示为通过。

## 6 Agent 如何生成和刷新知识

Skill 负责把骨架、写作约定、检查和 Git 串成工作方法。源码调查、内容判断和修订仍由 Agent 完成，框架不增加模型调用或工作流状态机。

### 6.1 一次完整的生成或刷新

1. **定位与读取。** 确定源码仓库和 Wiki 内容范围，读取说明、模板和方法，记录实际调查的源码提交。源码在另一仓库时使用其真实路径，不能用演示目录的 HEAD 代替。
2. **确定模式。** 根据首页 `OVERVIEW.md` 的 `source_commit` 判断首次生成或刷新。首次生成确认读者、深度、覆盖范围和页面清单；刷新复用已有 `profile`，除非用户明确改变。
3. **调查与编写。** 读取真实源码后直接编辑页面。刷新使用 `source_commit..HEAD` 判断受影响内容；该区间不含未提交变化，是否纳入工作区修改必须明确记录。
4. **检查与核对。** 运行 lint 和宿主适用检查，查看实际规则类别、文件范围及执行问题；再核对源码依据、导航和内容覆盖。
5. **更新完成标记。** 完成后记录实际调查的 `source_commit`、profile 和本轮日志。期间源码变化时先复核影响；未完成或检查受阻时，不能把整套 Wiki 标为已刷新。
6. **保存结果。** 查看 Git diff，按宿主约定保存。下一次运行从文件和 Git 恢复上下文，无需后台进程。

Git 不可用、基线缺失或变化过于结构化时，可以改做完整调查，并记录无法使用增量基线的原因；不得伪造提交值。

### 6.2 上游 Skill 的无服务适配

原版平台 Skill、Wiki Skill 及其参考文件包含服务前提，必须一起适配，不能只删除一个 MCP 调用而留下间接依赖。

| 上游方法 | 无服务适配 | 保留的要求 |
|---|---|---|
| `exec` 增强读取 | 原生读取目录说明、模板、文档和配置 | 写作前了解内容归属与约束 |
| `write`、`edit` | Agent 原生文件编辑 | 保留正确 Frontmatter，按模板结构填写 |
| 写入响应携带诊断 | 写入后主动运行 lint 与已有检查 | 读取诊断、修正并复核 |
| `links`、`audit` | 宿主链接检查加 Agent 页面覆盖核对 | 引用目标可用，首页能导航到已生成页面 |
| 服务内历史与检查点 | 普通 Git diff、历史和提交 | 查看实际变更，保留来源与演进记录 |
| 预览链接 | 本地 Markdown 或宿主既有文档预览 | 交付可阅读的实际文件 |
| 服务未启动时停止 | 移除服务前提 | 文件和必需工具不可用时报告真实缺口 |

保留实际调查、来源引用、范围与页面清单确认、已有文档复用和日志纪律。共同写作方法复用现有公共 Skills；领域方法放在任务触发的 Skill 或参考文件中，不堆入每次会话都读取的根指令。

### 6.3 链接与事实检查的限度

上游 `ok audit` 依赖运行中的链接索引。已有[相对链接与锚点检查](../../../../packages/repo-seed/src/foundation/checks/docs/README.zh.md)是专项插件的来源：接入前由原工具承担，接入后由统一 lint 调度。它不访问外部 URL，也不验证以 `/` 开头的目标，不能据此声称完整图谱或全部 OKF 链接已经通过。

首页覆盖和未被引用的页面由 Agent 核对。一个非空 `sources` 列表不能证明正文有依据，`verified` 字段通过 Schema 也不能证明验证真实发生。格式校验、关系检查、实际操作验证与人工语义审查分别提供证据。

## 7 CLI 内部如何组织

交付一个可独立安装的 npm 包，使用 TypeScript、Node.js 24 和 ESM。项目名保持 `belveth-repo-seed`，可执行名称为 `bv`，取自 BelVeth；npm 发布包名另行确定。实现位置为 `packages/cli/`，以下是待实施布局。

### 7.1 文件与职责

```text
packages/cli/
├── package.json
├── src/
│   ├── cli.ts
│   ├── config.ts
│   ├── seed.ts
│   ├── plugins/
│   │   ├── registry.ts
│   │   └── codebase-wiki.ts
│   └── lint/
│       ├── run.ts
│       ├── document.ts
│       ├── project.ts
│       └── rules/
│           ├── okf/
│           ├── frontmatter.ts
│           └── markdown.ts
└── assets/
    └── skills/
        ├── codebase-wiki/
        └── okf/
```

| 归属 | 职责与实际调用者 |
|---|---|
| `cli.ts` | 解析参数，调用 seed 或 lint，渲染文本或 JSON，设置退出码 |
| `config.ts` | 为两个命令解析项目根、内容根和项目配置；检查外部输入，返回本轮有效配置 |
| `seed.ts` | 收集已启用插件的骨架与方法，制订创建或保留计划，再执行写入；计划与执行可以是同一文件中的两个函数 |
| `plugins/registry.ts` | 声明随 CLI 发布的插件及其能力，供配置、seed 和 lint 选择；不动态下载或执行项目自带代码 |
| `plugins/codebase-wiki.ts` | 保存首个领域插件的 Pack 数据与 Skill 资源关联；没有专项检查也合法 |
| `lint/run.ts` | 选择文件并加载检查所需数据，调度单文档与多文档检查，汇总实际完成范围；由 CLI 调用 |
| `lint/document.ts`、`lint/project.ts` 与 `rules/` | 分别处理单文档和文档关系，接收已提供的数据与配置，返回诊断；不打印、不退出进程、不改写内容 |
| `assets/skills/` | 保存适配后的方法及参考文件；由 seed 复制，随后由 Agent 阅读 |

这是一组普通函数和数据文件，不拆独立 core/server 包，也不增加依赖注入容器或文件系统抽象。内部函数用于实现和测试，CLI 是对外调用入口。

### 7.2 保留解析与规则实现

JSON Schema 校验沿用 Ajv，YAML 解析使用 `yaml`，OKF 正文沿用 `remark/unified` 管线，Markdown 格式沿用上游校验实现。OKF 的内置 Schema 与标题、日志、索引和保留文件名等正文规则一起保留，单独搬运 Schema 不能覆盖全部文档级行为。

目录遍历、Schema 加载和命令输出在外层；单文档入口采用 `lintDocument(text, config, relativePath)` 形式，规则只处理已提供的数据。解析和 Schema 编译缓存仅存在于一次命令执行中，不增加跨运行恢复状态。

现有 seed 直接使用 `mdast-util-from-markdown` 与 GFM 扩展，上游 `remark-parse` 底层也使用同一解析库。区别主要在扩展、规则组织与诊断管线。统一封装可以减少重复，但减少直接依赖声明不一定减少最终安装依赖。

### 7.3 方案取舍

| 方案 | 收益与成本 | 取舍 |
|---|---|---|
| 抽取 OpenKnowledge 的规则与执行能力，重整外围集成 | 保留可对照的解析与校验行为，需要明确裁剪包总入口、配置及安装集成 | 采用；选定范围保留固定来源，适配逐项可追溯 |
| 将规则改写为 seed 现有的直接 AST 调用方式 | 与现有工具接近，但要重新验证 Frontmatter、节点位置及诊断语义 | 首轮不采用；保留成熟规则栈，后续根据实际重复决定是否统一封装 |
| 增强 codebase-wiki 的页面体系 | Reference、Guide 的方法进入同一内容组织，减少重复模板和事实 | 采用；Notes 等独立记录保持自己的职责 |
| 保留 Reference、Guide 独立 Pack，让 Wiki 主要做导航 | 适合已有大量成熟文档的宿主，接入时需要处理多套导航 | 不作为新建知识体系的主组织方式；已有宿主仍优先链接原事实所有者 |

具体源文件、直接第三方依赖、产品附带依赖及构建资源由[源码与依赖分析](../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-source-map.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-source-map.md")维护。它记录固定版本的源码事实，不是目标构建或安装结果。

## 8 迁入与独立交付的约束

迁入的目标是统一运行入口，同时保留有效方法、事实归属和历史保护。选择哪些能力接入与如何交付，需要分别说明。

### 8.1 保留现有内容和责任

现有 Notes、双语记录和冻结历史不随 seed 自动迁移。仍被当前工具消费的实现不能立即删除；替换能力验证完成后，重复实现才具有删除依据。未迁入的能力不能被宣称已由新框架承担。

[模块组合决定](../../../../.agents/notes/implemented/process/2026-09-22-markdown-module-composition.zh.md)描述当前已实现的 Markdown 入口方式。本文拟调整未来的接入和执行机制，保留其事实归属、独立采用、方法与历史保护理由；插件实际接入前，不将既有决定标记为已被实施替代。

[模块清单](../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Flegacy-modules.json#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/legacy-modules.json")记录当前交付归属，项目 `.belveth/config.yml` 选择未来运行时启用的能力，两者用途不同。

### 8.2 上游材料的必要适配

| 上游情况 | 目标处理 |
|---|---|
| 骨架保存在 TypeScript 常量中 | 保留固定来源及逐项映射，再按目标布局组织；未做字节比对时不称为原样复制 |
| 工具目录为 `.ok/` | 同步调整配置读取、资源定位、扫描排除、模板及 Skill 引用为 `.belveth/` |
| `codebase-wiki` 未声明启用 OKF，独立 `okf` Pack 才有该要求 | 由框架承担 OKF 基础约束，并随 Wiki 安装适配后的 OKF 方法 |
| Wiki 首页占位没有 `type` | 为首页补充描述性类型，例如 `Overview`，不关闭 `frontmatter-required` 检查 |
| 服务写出的 `.ok/okf/*.schema.json` 是可读副本 | 运行时使用随包的内置定义；编辑副本不会改变规则，无服务 lint 也不依赖它存在 |

### 8.3 来源、依赖与许可

先保留完整的所选材料与来源清单，再适配服务条款和依赖，最后删去无消费者的内容。这里的完整性针对本设计选定范围，不代表复制整个 OpenKnowledge 仓库。每个文件的来源、目标、保留要求、改动理由、能力影响与验证按[迁移规则](../../../AGENTS.md)记录。

发布包只保留参数处理、YAML/JSON、路径匹配、Schema 校验和 Markdown 解析校验所需依赖。包内资源从安装位置解析，不依赖调用目录、相邻 OpenKnowledge checkout 或 seed 仓库工具。

MCP、HTTP、编辑器、CRDT、服务日志、遥测和安装上报不进入执行链。既要核对实际调用，也要检查安装后的依赖和资源；不能复制命令入口后继续依赖完整 `server` 包，或只凭打包器裁剪就宣称独立。

来源包声明为 `GPL-3.0-or-later`，本仓库使用 [MIT 许可](../../../../LICENSE)。设计借鉴、依赖调用、文本复制和源码移植分别记录来源与交付方式；复制前明确许可与声明的处理，不把上游内容直接归入本仓库原有许可。本文不变更仓库许可。

## 9 验收标准

以下要求用于目标实现验收。当前文档检查和上游发布版实验不能替代这些结果。

| 场景 | 必须观察到的结果 |
|---|---|
| 独立宿主初始化 | 指定骨架、模板和适配方法可用；无需上游源码目录或常驻服务 |
| seed 预览与首次创建 | 从无 `.belveth` 的项目生成最小配置、骨架与 Skills；预览前后文件树字节不变 |
| seed 重复运行 | 已编辑正文、模板、配置和同名 Skill 保留；路径冲突与部分写入失败可判断 |
| OKF 基础约束 | 纳入管理的知识正例通过，缺少 `type` 等负例被报告；配置与 Skill 资源不被误判为知识页 |
| 插件接入 | 同一配置驱动 seed 和 lint；只含资源的插件合法，单文档和多文档负例均能报告 |
| 插件作用范围 | 可选检查只作用于声明范围；未知插件和缺失必需输入不得被静默跳过 |
| 可选领域 Schema | 默认无自定义 Schema 也能运行；添加明确约束后只影响所选范围，多组匹配共同生效 |
| 配置与执行问题 | Schema 缺失、错误 glob、文件读取失败或规则失败退出 `2`；空范围或未完成所要求的检查同样不得通过 |
| 输出一致性 | 文本与 JSON 对同一输入得出同一状态；退出码 `0/1/2` 与实际检查结果对应 |
| 独立安装 | 仓库外安装打包产物，资源完整；没有相邻源码、全局配置或完整服务包依赖 |
| 首次生成 | 使用适配后的 Skill 和真实源码完成页面；模板身份块未泄漏，首页有有效类型，引用有依据 |
| 增量刷新 | 针对已知源码变更更新相关页面；未提交变化与基线范围明确，成功后才更新锚点和日志 |
| 检查边界 | 文档规则、项目规则、相对链接检查与人工语义核对分别记录，不以零退出码替代覆盖说明 |
| 原生文件工作流 | 不调用 MCP 或要求启动服务；命令结束后没有项目服务进程或服务锁 |
| 宿主既有能力 | 已选择迁入的规则经真实正反例验证；已有内容、事实归属和冻结历史保护保持有效，未迁入能力不被宣称已替代 |

规则用有意义的正反例验证，文件夹样例验证配置和读写，仓库外真实安装验证依赖与资源。真实 Agent 验收还必须观察它读取约定、执行方法和处理诊断；Skill 文件存在、CLI 可以启动或格式检查通过，都不能单独证明工作流完成。

文档改动运行 `pnpm run test:docs`；工具实施还应按[项目入口](../../../../AGENTS.md)运行类型检查、工具测试和相关独立宿主验收。正式结果与原始输出放入对应迁移记录，标明源码版本、发布包版本、环境、操作范围及未覆盖部分。

## 10 开放事项

本文固定了框架方向、两条命令、`.belveth/`、统一插件配置、OKF 基础约束，以及骨架／方法／检查的分工。以下细节仍需在对应实现前确定：

| 类别 | 尚未确定的内容 |
|---|---|
| 插件交付与配置 | 首批专项插件集合、各插件字段与适用范围；自定义 Schema 映射的配置位置；i18n、Notes 所需辅助材料的加载契约 |
| seed 参数组合 | 无配置且未给 `--pack`、已有配置又给 `--pack` 时的具体行为；配置仍是唯一运行选择源，seed 不覆盖已有配置 |
| 扫描与兼容 | 适应 OKF 的扫描策略、`project-no-mdx` 接入和覆盖报告；上游 `.okignore` 的目标命名与兼容范围 |
| 发布与验收准备 | npm 包名、锁定依赖版本、首个真实宿主及源码范围、资源交付归属、许可与声明 |

这些事项不改变已确认的架构方向，但本文尚不能作为所有插件的完整实现规格。未作出的决定保持明确，不通过整编正文补定。

## 11 来源与依据

本设计来自 brainstorming 形成的架构，以及对 `inkeep/open-knowledge` 主仓库的源码核对和发布版 CLI 的无服务实验。源码、实验与目标设计分别记录。

| 记录 | 固定版本或归属 |
|---|---|
| 上游源码 | `d167c0252601810781c408417c65b215ccee846f` |
| 上游实验程序 | `@inkeep/open-knowledge@0.77.1`，不等同于本地提交构建的程序 |
| 初始调研的目标仓库基线 | `8e5572936bbc1d497c0ca1e7f6408f71140be2bc` |
| 独立 CLI 架构的补充基线 | `755d822b3130867a3079be1aba9dff1798bbe2fc` |
| 框架整编基线 | `dcf981ce0b95e14cd49c7d894f8e942ec55aec64` |
| 项目规则 | [项目入口](../../../../AGENTS.md)、[迁移规则](../../../AGENTS.md)、[模块清单](../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Flegacy-modules.json#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/legacy-modules.json") |
| 相关设计 | [Markdown 模块组合](2026_09_22-01-Markdown模块引入与渐进式披露设计.md)、[模块写作契约](../README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_16-01-%E5%9B%9B%E7%B1%BB%E6%96%87%E6%A1%A3SCHEMA%E4%B8%8E%E6%96%B9%E6%B3%95%E8%92%B8%E9%A6%8F%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_16-01-四类文档SCHEMA与方法蒸馏设计.md") |
| 调研与证据 | [上游实验记录](../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fsource-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/source-review.md")、[CLI 源码与依赖分析](../README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-source-map.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-source-map.md") |

下表链接固定到已核对的主仓库版本。Skills 分发仓库不是实现的唯一来源，本地相邻 checkout 也不是交付后的运行依赖。

| 借鉴对象 | 固定来源 | 目标处理 |
|---|---|---|
| Pack 与 Wiki 模板 | [starter.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/starter.ts) | 保留五类骨架，记录首页类型等必要适配 |
| seed 计划与写入 | [plan.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/plan.ts)、[apply.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/apply.ts) | 复用一次性初始化语义，保留已有文件 |
| Wiki 动态方法 | [Skill](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/assets/skills/packs/codebase-wiki/SKILL.md)、[生成刷新流程](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/assets/skills/packs/codebase-wiki/references/generate-and-refresh.md) | 保留调查与演进方法，完整移除服务调用前提 |
| 无服务 lint | [CLI runner](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/cli/src/content/lint-runner.ts)、[规则注册](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/plugins.ts) | 优先复用现成能力，不搬入服务生命周期 |
| OKF 应用 | [内置 Schema](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/okf-frontmatter/schemas.ts)、[OKF Skill](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/assets/skills/packs/okf/SKILL.md) | 固定规则版本，保留通用字段语义与真假判断边界 |
| 领域扩展与配置 | [Frontmatter 指南](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/docs/content/advanced/content-rules/frontmatter.mdx)、[配置参考](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/docs/content/reference/configuration.mdx) | 项目按需定义 Schema 和作用范围，不修改生成副本 |

源码分析保留调用链、规则文件、直接及附带依赖、构建资源和行为差异。原始发布版实验只证明其记录版本的行为；目标 CLI、插件和 Agent 工作流仍需取得新的验收证据。
