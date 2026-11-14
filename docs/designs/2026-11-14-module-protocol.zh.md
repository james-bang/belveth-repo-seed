---
description: "设计 Foundation、独立模块与 CLI 的接入协议，说明仓库知识如何采用、检查和升级。"
---

# Repo Seed 整体架构与模块接入协议

[English](2026-11-14-module-protocol.md) | 中文

## 摘要

一个团队可以先检查已有文档，随后引入决定记录，再挑出少数目录做双语维护。同一个发行包应当支持这三个阶段。Foundation 提供基础能力，每个模块从代码到交付完整拥有一项扩展能力，CLI（命令行界面）按宿主的选择组合执行。宿主拥有自己的配置、知识正文和历史。

本提案面向模块维护者和采用 repo-seed 的仓库维护者，约定模块怎样接入、宿主可以依赖哪些行为。下文的目录、协议字段和 Skill 名称属于目标设计，实施基线为 `47e9347`。已交付代码见[当前架构](../architecture.zh.md)，安装后的命令用法见 [CLI 指南](../../README.zh.md)。

## 目录

- [谁拥有什么决定权](#boundaries)
- [源码与交付目录](#layout)
- [标准模块接入协议](#protocol)
- [Skill、脚本与 Schema](#skills)
- [CLI 与宿主采用流程](#journey)
- [同一个 Notes 如何服务单语和双语宿主](#seal)
- [怎样判断一项知识治理能力是否应成模块](#extend)
- [从当前仓库迁移](#migration)
- [按实际行为验收](#acceptance)

<a id="boundaries"></a>

## 谁拥有什么决定权

两条边界分别回答两个问题。谁定义规则，决定这项能力的源码放在哪里。宿主要解决什么问题，决定是否启用它。例如，i18n 定义怎样配对、怎样找回上次审查的正文，宿主决定哪些文档需要双语。仓库 README、Wiki 页面和决定记录都能使用这项能力，正文的位置和生命周期仍归各自的内容维护者。

```mermaid
flowchart TB
    Host["宿主 Host"] -->|配置 / selection| CLI["CLI"]
    CLI -->|装配 / compose| Module["Modules · Notes / Wiki"]
    CLI -->|调用 / use| Foundation["Foundation"]
    Module -->|共享接口 / shared API| Foundation
    Module -->|拥有 / owns| Domain["模块源码、材料与测试<br/>Module source, assets, tests"]
    Foundation -->|拥有 / owns| Shared["基础源码、材料与测试<br/>Shared source, assets, tests"]
```

| 归属 | 维护的内容 | 一个具体决定 |
|---|---|---|
| Foundation | 宿主路径与 Git 访问、格式、OKF 知识格式、共享检查与结果、资源交付、可选 i18n，以及模块协议 | 文件复制后怎样改写链接，一对文档怎样核对上次确认结果 |
| Module | 一个领域的术语、配置、内容规则、产物、操作、指引与测试 | Notes 决定记录满足什么条件可以封存。Wiki 决定内容根及导航规则 |
| CLI | 公共命令、本版随包模块、宿主选择、执行顺序和结果呈现 | 哪些检查适用于用户点名的路径，何时须在写入前组合两项能力 |
| 宿主仓库 | 配置、项目政策、采用副本、自写正文、Git 历史和冻结记录 | 什么决定要记 Note，哪些路径要翻译，升级时保留哪些定制 |

去掉所有扩展目录后，Foundation 仍可单独使用。模块只调用自己的实现和任务所需的 Foundation 公共接口。一个实际操作同时需要两项能力时，由应用层显式组合。普通 Markdown 链接可以指向已交付的公共规则。一旦某条指令、可执行调用或模板是完成任务的前提，它就是依赖，采用模块时必须能取得。

<a id="layout"></a>

## 源码与交付目录

维护单位是能力目录，宿主的安装单位仍是 `@belveth/repo-seed`。发行版显式注册内置模块，各模块在自己的目录里演进代码、材料和测试，共用包的构建与版本。下图表示归属，各目录按实际内容建立。

```text
repo-seed/
├── foundation/
│   ├── src/
│   │   ├── module.ts
│   │   ├── formats/
│   │   ├── workspace/
│   │   ├── okf/
│   │   ├── checks/
│   │   ├── adoption/
│   │   └── i18n/
│   ├── assets/
│   │   ├── references/             # shared rules, including i18n and OKF
│   │   ├── skills/                 # shared methods and the i18n workflow
│   │   └── repo-seed-config.yml    # host defaults
│   └── tests/
├── modules/
│   ├── notes/
│   │   ├── module.ts
│   │   ├── src/
│   │   ├── assets/                 # Notes rules and archive Skill
│   │   └── tests/
│   └── wiki/
│       ├── module.ts
│       ├── src/
│       ├── assets/pack/            # .belveth/SCHEMA.md and starter files
│       └── tests/
├── cli/
│   ├── main.ts
│   ├── builtins.ts
│   └── commands/
├── tests/acceptance/
├── scripts/maintenance/
├── docs/
└── package.json
```

`foundation/src/module.ts` 定义 CLI 能消费的几种模块贡献。`cli/builtins.ts` 列出随包扩展，并接上需要专门编排的命令。`cli/main.ts` 处理参数、目标仓库、输出和退出码。`lint` 这类通用命令遍历所选贡献。有明确先后约束的专用命令可以协调几个公开的领域操作。

源码检出中，每份规则只有一个可编辑源。开发仓库可以从根 Agent 入口按 Skill 目录或参考项建立相对链接。链接检查既从真实源位置解析，也检查交付后的副本。安装宿主在稳定路径得到普通文件，自己的配置、Notes 和归档清单保留为实文件。打包须包含交付脚本和安装后链接指向的源码，同时排除开发测试、本仓指令和本仓真实决定记录。

<a id="protocol"></a>

## 标准模块接入协议

`modules/<id>/module.ts` 是发行版导入的模块入口，只有 `id` 必填。其余每项都有明确的调用方、输入和可观察效果。注册模块只声明它能提供什么，读取宿主或写入文件始于显式命令。下表约定字段语义。实施时用 Notes 和 Wiki 的真实调用确定 TypeScript 签名。

| 接入项 | 模块提供什么 | 调用者与效果 |
|---|---|---|
| `id` | 稳定标识，如 `notes`、`wiki` | 发行注册和宿主选择使用同一标识，重复标识在装配时报告 |
| `config` | 本模块拥有的字段、含义、首次采用的默认值和校验 | CLI 传入宿主设置。公共配置与模块配置各有归属，显式选择与已有配置冲突时在交付前报告 |
| `assets` | 模块内材料源或点名的共享材料、宿主目标位置、用途 | `init` 与 `resources diff` 共用可比较材料的投影。源相对所属目录解析，目标可以按宿主配置计算。Wiki 可随投影贡献内容路径模式，由 Foundation 仅在首次生成 docs 与 Wiki 组合的默认 docs.include 时合入，既有范围保留 |
| `bootstrap` | 初始领域状态的只读计划，包括前提和判断已有状态的证据 | 仅 `init` 消费。模块可以要求先恢复现场，预检通过后由公共写入器创建符合条件的缺失文件 |
| `entry` | 根指令片段、宿主的下一步任务、适用的公开参考 | `init` 组合所选指引，Foundation 统一处理根文件保留、冲突和发布 |
| `checks` | 是否覆盖请求路径，以及适用的只读检查 | `lint` 汇总实际覆盖和诊断，请求路径不属于任何所选范围时报告范围错误 |
| `commands` | 显式领域操作、前提、输入和效果 | CLI 绑定公共命令并呈现结果，有副作用的操作使用独立入口并负责自己的写入 |

两个现有扩展用到协议的不同部分。Wiki 将内容包安装到 `content.dir`，点名需要 Foundation 的 OKF 参考，提供根入口并检查 Wiki 结构。只交付模板的扩展可以只有 `id` 和 `assets`。Notes 提供归档规则、Skill、根入口、生命周期检查、归档初始状态和封存操作。可信基线是封存操作的前提。两者的定义里都无需语言选择字段。

新增普通模块有三步。第一步，在模块目录编写实现、材料和测试。第二步，从 `module.ts` 导出实际提供的贡献。第三步，在 `cli/builtins.ts` 注册一次。此后通用命令就能通过协议使用它。跨能力操作有一项可见的额外成本，即在该模块的发行注册处接入专用应用编排。通用命令循环无需了解编排的依赖，裁掉该项注册的构建也能裁掉相应操作。

写入前检查标识和目标归属。两个独立来源声明同一个宿主路径，即使当前字节相同也应报告装配冲突。两个消费者点名同一份 Foundation 材料，则解析为一份交付。模块也可以提供供宿主继续编写的 Wiki 起始页。若它属于静态投影，就可以和包内原件比较，差异交给维护者审阅，保住宿主正文。

例如，Notes 归档 Skill 从 `modules/notes/assets/skills/seed-notes-archive/` 映射到 `.agents/skills/seed-notes-archive/`。Wiki 内容包从 `modules/wiki/assets/pack/` 映射到 `<content.dir>/`，它点名的 OKF 参考由 Foundation 投影到 `.agents/references/okf.md`。`.agents/notes/archived/manifest.json` 则由 `bootstrap` 仅在真正的新宿主上创建。这样就能确定资源比较命令的范围，无须靠文件后缀猜测归属。

以 Wiki 为例，模块用自己的配置生成一份投影。若宿主把 `content.dir` 设为 `knowledge/system`，`assets` 将契约映射到 `knowledge/system/.belveth/SCHEMA.md`，`entry` 返回指向这个位置的根指引，`checks` 按同一内容根选取文件。三处共同消费已解析的配置。换一个内容根，只改宿主配置即可。CLI 不必拼接第二份 Wiki 路径。

<a id="skills"></a>

## Skill、脚本与 Schema

Skill 告诉 Agent 何时行动、需要读什么、应调用哪个公开操作。能决定这个工作流怎样变化的能力，就是 Skill 的维护者。作者可以在不同目录工作，宿主仍从扁平的 `.agents/skills/<name>/` 发现 Skill。目录名、frontmatter 的 `name`、调用元数据和根指令必须指向同一个 Skill。

| 归属 | 现有 Skill | 目标命名与发现方式 |
|---|---|---|
| Foundation 共享方法 | `agent-experience`、`dsh-doc`、`dsh-prose-standard`、`dsh-trim-cot-leakage`、`dsh-code-review`、`dsh-pre-push-checks`、`dsh-find-simplifications` | 使用 `seed-<verb>-<object>`，例如 `seed-maintain-docs`。描述按任务触发，共享方法从宿主入口发现适用的能力与检查 |
| Foundation 的 i18n | `dsh-translate-docs` | 例如 `seed-translate-docs`。选用 i18n 时交付，保留显式调用要求。日常双语维护遵循宿主入口指向的规则 |
| Notes | `dsh-archive-agent-notes` | 使用 `seed-<module-id>-<action>`，例如 `seed-notes-archive`。正文只讲记录取舍、归档与封存。适用的语言规则由宿主入口独立提供 |

命名规则和示例用于指导设计。真正改名时，需要列出已发布名称、采用副本、调用处和链接的旧新映射，并把名称迁移与源目录搬迁分开。对定制过 Skill 的宿主，维护者应能比较内容、迁移调用方、保留定制，最终只有一个活动名称可被发现。

多个入口共享的运行逻辑归能力的 `src/`，Skill 需要时调用公开 CLI。仅供某个 Skill 直接执行的脚本可以放在该 Skill 的 `scripts/`，随它交付。`scripts/maintenance/` 用于开发 repo-seed 自身，宿主流程应能仅用安装包完成。Wiki 的 `SCHEMA.md` 指导 Agent 阅读内容目录。确有校验器消费机器可读 Schema 时，模块再交付对应文件。[Wiki 契约](../../modules/wiki/assets/pack/.belveth/SCHEMA.md)

<a id="journey"></a>

## CLI 与宿主采用流程

源目录回答谁改这份材料，宿主目标路径回答用户在哪里用它。下图以新接入 Wiki 的宿主为例。同一份投影记录了源和目标，升级时才能用相同口径对照宿主副本。

```mermaid
flowchart LR
    W["Wiki pack"] --> P["只读交付计划<br/>Delivery plan"]
    F["Foundation · OKF"] --> P
    H["宿主配置<br/>Host config"] --> P
    P --> I["init"]
    P --> D["resources diff"]
    I -->|首次创建 / create| C["宿主副本<br/>Host copies"]
    C -->|读取 / read| D
    D --> R["维护者审阅<br/>Host review"]
```

| CLI 入口 | 对用户的约定 |
|---|---|
| `init`、`init --dry-run` | 首次采用时确定默认选择，已有配置时读取宿主设置，然后投影资源、预检、创建缺失项并合入根入口。预览只读 |
| `lint [path]`、`docs budgets --list`、`change-scope` | 分别汇总所选检查及诊断、列出文档预算、报告 Git 变更范围，呈现实际检查或查询的对象 |
| `resources diff [path]` | 用已安装版本的投影比较已知静态资源，报告 `same`、`missing`、`different`，可点名路径查看差异。根入口由初始化预览单独展示 |
| `i18n check`、`i18n brief`、`i18n confirm`、`i18n check-prompt`、`i18n merge` | Foundation 专项操作。确认会写已审配对记录和恢复快照，迁移保留现有模式、范围与写入语义，包括显式应用和合并模式 |
| `notes seal --base <commit>` | Notes 拥有封存写入，应用层协调准备步骤并使用可信变更前提交。没有专项操作的模块可只使用通用命令 |

现有宿主通过 `.agents/repo-seed-config.yml` 的 `checks` 选择能力。只维护文档的新宿主可从 `init` 开始，只采用 Wiki 使用 `--checks wiki --pack codebase-wiki`。如果增加发现入口，同时列出基础能力和扩展时宜称为 `capabilities list`，分别展示随包可用和当前宿主已选。`modules list` 的含义仅限扩展。首版协议可直接借助现有入口运行。[命令和选择说明](../../README.zh.md#adopt-modules)

首次采用时，维护者在已有仓库安装包，预览 `init`，再执行。Foundation 保留已有根指令字节，创建或追加所选入口，并识别完全匹配的重复执行。遇到冲突、入口含糊或根文件处于活动配对范围或留有配对证据时，交给维护者审阅。`--no-agent-entry` 保留手工交接路径。输出点明所选规则、首次可运行的检查，以及仍需宿主决定的事项。采用 Wiki 时，Agent 从入口读到 `<content.dir>/.belveth/SCHEMA.md`，调查宿主后编写正文。[首次接入与根指令合入](../../README.zh.md#root-instructions)

升级时，先安装目标包版本，查看 `resources diff`，对缺失项预览初始化，对已有差异人工审阅合入。双向比较只能说明内容不同，无法归因于宿主或包。已删除、已改名的旧路径不在当前投影中，需要按发行迁移映射处理。有意定制的文件可以继续显示 `different`。改变能力选择时，要审阅既有根入口和链接。归档状态和 Git 历史始终由各自的专门规则校验。

先交付资源，再发布根入口。预检失败时宿主应保持原样。后续写入中断则可能留下已创建或部分写入的资源。应报告路径和根写入结果，维护者只修复确认不完整的文件，再预览并重试。已有 Notes 痕迹的仓库缺归档清单时应从可信历史恢复。只有真正首次采用 Notes 的宿主才可初始化空清单。[根入口发布](../../foundation/src/adoption/root-integration.ts) · [Notes 初始化](../../modules/notes/src/resources.ts)

<a id="seal"></a>

## 同一个 Notes 如何服务单语和双语宿主

以 `.agents/notes/` 下的主记录 `2026-11-14-storage.md` 为例，它由 `implemented/architecture/` 移至 `archived/architecture/`。Notes 把主记录和所有同名前缀附件作为一组。宿主可能正在维护中文对侧，也可能只保留旧译文作为附件，或者只有主记录。三种宿主使用同一份模块定义和归档 Skill。

```mermaid
sequenceDiagram
    actor H as 宿主 Host
    participant C as CLI
    participant N as Notes
    participant I as Foundation i18n
    H->>C: notes seal --base BASE
    C->>N: 读取候选与基线 / read candidates
    N-->>C: 原路径、文件组 / paths and groups
    opt 新记录且原路径选中 / new and selected
        C->>I: 校验配对 / check pair
        C->>N: 校验相关正文 / check document metadata
    end
    alt 检查通过 / valid
        C->>N: 校验封存并追加 / verify and seal
        N-->>C: 封存结果 / seal result
        C-->>H: 返回结果 / report result
    else 准备失败 / invalid
        C-->>H: 报告原因 / no seal written
    end
```

先准备文件。Notes 管主记录的生命周期与归档日期、整组迁移和活动入站链接修复。若宿主选择了双语维护，由宿主独立加载的 Foundation 指引负责提醒维护者同步对侧元数据并在审阅后重记配对。被选中的两份正文必须具有同一归档日期。封存命令消费已准备好的字节。翻译、内容取舍与审阅由人或 Agent 完成。

Notes 提供原活动路径、候选文件组、可信基线信息，以及能校验一组相关正文的领域函数。应用层用原路径匹配宿主 i18n 范围，取候选文件的实际字节核验两份正文及其确认记录，再调用 Notes 校验相关正文的归档元数据。因此目标归档目录的忽略规则不能跳过准备检查，仅在当前清单手写一项也不能证明该组属于既有冻结历史。[封存编排](../../cli/seal-notes.ts) · [Notes 校验器](../../modules/notes/src/archived-agent-notes.ts)

| 场景 | 应看到的结果 |
|---|---|
| i18n 未启用，或原路径不在范围内 | Notes 校验主记录，把所有同名前缀附件按原始字节一起封存。保留的译文不会触发配对 |
| 新记录原路径命中范围 | 缺对侧、确认过期、结构错误或日期不一致，都阻止封存写入。维护者修复点名文件，仍以可信基线重试 |
| 可信基线已有封存 | 校验成员及哈希，篡改、缺失、事后追加附件都会失败。后来启用 i18n，也不会重开冻结历史的翻译审查 |

现有代码已经把封存前检查放在应用层，但 Notes 的 Skill 和规则还写有双语分支。目标是把这些指令迁出 Notes 交付包，并让维护者从宿主独立的 i18n 入口就能发现相应工作。模块协议因此无需 `supportsI18n` 或语言回调，跨能力组合只出现在发行版封存命令的明确位置。[现有归档 Skill](../../modules/notes/assets/skills/dsh-archive-agent-notes/SKILL.md) · [封存场景](../../tests/cli/seal-notes.test.ts)

<a id="extend"></a>

## 怎样判断一项知识治理能力是否应成模块

领域驱动设计（DDD）在这里用来找出谁有权改变一项事实。“确认配对”属于 i18n，“冻结记录”属于 Notes，“内容树内的页面”属于 Wiki。一项候选能力能够为宿主独立解决问题、有规则和产物的维护者，而且能说清移除后的影响时，才值得单独成模块。同一个文件可以受不同领域的规则约束。普通引用说明事实去哪里查。强制协作则须说清哪个操作参与、在什么时点发生。

下表用八类知识治理需求检验设计的容纳能力。Notes、Wiki 和 Foundation 的 i18n 提供已有实例，其他边界留待具体宿主需求出现时判断。这张表不构成交付排期，也无需据此创建空模块目录。

| 知识治理问题 | 可能归属与判定依据 |
|---|---|
| 系统事实与契约 | 源码和包维护者保有事实权威，Wiki 可以索引它们。有独立受检产物和生命周期时，再考虑契约模块 |
| 决定记录 | Notes 拥有决定生命周期、替代关系和冻结历史，系统说明可引用决定，无需接管其流程 |
| 工程规范 | 宿主拥有适用规则、例外和正反例，可独立采用、校验的一套规范可成为模块 |
| 事故经验 | 事故机制、检查逃逸原因和后续防线可以形成独立记录，持久经验可以链接到对应工程规范 |
| 操作与学习指导 | 指南维护者负责前提、步骤及可观察结果。只有共享写作需求时，沿用通用方法即可 |
| 持久化兼容治理 | 格式维护者拥有 Schema 变化、读写器和历史。存在历史产物及兼容检查时，才有独立模块的依据 |
| 双语维护 | Foundation 的 i18n 拥有配对和恢复规则，宿主选择已有正文路径，对侧与确认记录跟随所选文档 |
| 网站发布 | 发布模块可以拥有页面清单、路由与资源投影，源文档维护者继续拥有事实和正文 |

<a id="migration"></a>

## 从当前仓库迁移

现有发行版已有 Foundation 分区和 Notes、Wiki 的领域代码。CLI 选择和交接、共享材料发现、包路径及开发仓库的根别名仍编码了具体模块或位置。实施可分批进行，每批保留行为基线、聚焦一项改动、独立审查并单独提交。[当前架构](../architecture.zh.md#responsibilities) · [CLI 选择](../../cli/main.ts) · [材料发现](../../foundation/src/adoption/materials.ts)

### 实施起点与提交方式

先将双语设计稿、文档索引和提案记录独立形成文档提交。行为基线取重构前的 `47e9347`。从该版本制作可重复取得的安装包，在临时仓库建立一个已有根政策、定制 Skill 和已封存记录的旧宿主。保存包版本、配置、静态资源清单、根文件及冻结文件哈希。后续升级演练从同一初始状态的副本开始。基线产物归本地验收目录。

以下八批按顺序实施。每批以表中可观察条件做 Plan，按改动边界完成 Do，运行受影响的检查做 Check。独立的 Fresh Review 对照基线、实际差异及验收条件检查遗漏。Act 修正发现并复验，最后单独 Commit。审查中发现的问题在本批闭合，之后再开始依赖它的批次。

### 八个实施批次

| 批次与交付物 | 主要改动 | 本批验收与 Fresh Review 重点 |
|---|---|---|
| 1 · 模块注册与只读检查 | 在现有目录为 Wiki、Notes 建立 `module.ts` 与内置注册。先接通有真实调用方的 `id`、`config`、`checks`，让配置解析和 `lint` 消费模块贡献。docs、i18n 继续由 Foundation 提供。 | 比较仅 docs、仅 Wiki、docs 加 Notes、docs 加 i18n 和全部启用时的检查覆盖、诊断和退出码。区分首次默认 docs 与既有配置省略 `checks` 时的 Wiki 默认值，验证冲突选择和范围外路径。 |
| 2 · 接入、交接与副本比较 | 接通 `assets`、`bootstrap`、`entry` 和 Notes 的 `commands`。让 `init` 与 `resources diff` 共用静态投影，按声明决定可比较的资源。根入口按贡献组合，已有根合入逻辑负责实际写入。所选项均无入口时跳过根合入，保留原文件字节或缺席状态。 | Wiki 的 OKF 和 `.belveth` 资源可比较，宿主正文和归档清单不进入比较。已有 Notes 缺清单时，初始化要求恢复，资源比较仍能独立完成。核对目标冲突、只读预览、重复执行、根写入中断和真实后续任务。 |
| 3 · Foundation 和 CLI 就位 | 将基础源码、公共材料及其测试移到 `foundation/`，命令入口和应用编排移到 `cli/`。切换构建、包定位、发布清单、根开发别名、类型检查与测试发现。兼容尚在旧位置的模块。 | 全新检出和 tarball 安装均能运行 docs 与 i18n。核对测试发现清单、根开发链接及旧宿主指向包内源码的链接。保住既有公开命令与单一可编辑源。 |
| 4 · Wiki 成为第一个完整模块 | 将 Wiki 定义、实现、内容包、契约和领域测试集中到 `modules/wiki/`。模块从同一个 `content.dir` 推导资源目标、根指引及检查范围，点名使用 Foundation 的 OKF 参考。 | 用仅选 Wiki 的安装宿主和一个多层自定义内容目录完成初始化与检查。首次 docs 与 Wiki 组合包含 Wiki 文档范围，已有 docs.include 原样保留。根入口能定位实际契约，修改过的 Wiki 正文不会被初始化覆盖或被列入静态规则升级。 |
| 5 · Notes 交付归属就位 | 将定义、生命周期代码、专属规则、归档 Skill 和领域测试集中到 `modules/notes/`。从发行注册接入专用封存命令，其跨能力编排归 CLI。本批保留原有 Skill 名称和工作流，便于逐项核对搬迁差异。 | 用真实安装包接入单语 Notes 及完整组合。校验重复初始化、缺失清单恢复、可信基线与冻结记录组。比较旧新宿主中的路径、成员、封存哈希和已有定制。 |
| 6 · Notes 对 i18n 完全无感 | 从 Notes 的规则、归档 Skill 和交接文字中移出双语判断，由宿主的 Foundation 入口引导双语维护。在 CLI 按原活动路径组合配对检查和 Notes 元数据检查，最后调用 Notes 封存。 | 同一份 Notes 工作流覆盖单语、已选双语、范围外及停更附件。缺译文、确认过期或日期不一致均在写清单前报错。已封存记录继续按成员和哈希保护。实走根入口，检查 Agent 能找到双语义务，单语宿主可独立完成归档。 |
| 7 · Skill 命名与旧副本升级 | 列齐九个现有 Skill 的名称去向、宿主路径和调用处。按命名规范迁移发生改名的项，同时更新发现元数据、根入口、手工调用、脚本引用及双语副本。交付定制宿主的升级步骤。 | 在准备好的基线宿主升级包，审阅差异、合并定制、迁移旧调用，再重复初始化。旧路径退役须可追踪，最终每项只发现一个活动 Skill，翻译 Skill 保留显式调用。用新宿主验证首次安装。 |
| 8 · 证明可插拔并完成验收 | 在隔离检出注册一个只有材料和检查的测试模块，再构建一个物理移除 Notes 目录及其专用命令绑定的发行版。收敛当前架构文档、决定记录与正式验收证据。 | 普通模块只增加自身目录和一次注册，单独选用时接入、比较、检查均可用。裁剪版可构建、打包、安装并运行 Foundation 与 Wiki。再移除 Wiki 和相应注册，验证仅含 Foundation 的包也能构建、安装并运行 docs 和 i18n。标准发行版通过完整验收，已有冻结历史的宿主单独验证退出约束。 |

### 验证与恢复

工具改动批次运行项目类型检查、工具测试和文档总检。物理搬迁从首批起验证实际 tarball 和普通检出，确保包白名单、测试发现与文档范围随目录一起变更。涉及封存、根指令或宿主升级时，分别加跑 Notes、工作区或采用验收。最终批运行完整项目验收 `pnpm run test:all`，并单独记录真实 Agent 从根入口完成任务的结果。[项目检查入口](../../README.zh.md#checks-and-scope) · [完整验收入口](../../tests/acceptance/all.mjs)

旧宿主在升级后仍可能引用 `node_modules/@belveth/repo-seed/` 下的历史源码路径。每次搬迁前从旧包和已采用副本列出受影响目标，在该批提供过渡路径或可在旧包仍可用时完成的迁移步骤，并实际打开目标验证。若演练失败，恢复演练前记录的包版本和受影响副本，保留宿主其他编辑与冻结历史，修正该批后从原状态重试。[共享资源归属](../../.agents/notes/implemented/architecture/2026-11-12-shared-assets-ownership.zh.md) · [包内容](../../package.json)

<a id="acceptance"></a>

## 按实际行为验收

| 层次 | 怎样验证 | 通过条件 |
|---|---|---|
| 单元 | 模块标识、共享依赖、路径、目标冲突、链接投影、检查适用性、Notes 元数据及 i18n 内容校验 | 无效输入由对应归属报告，点名的同一共享材料只解析一次，只读操作保住宿主字节 |
| 命令集成 | 分别运行仅 docs、仅 Wiki、docs 加 Notes、docs 加 i18n 和全部组合。覆盖自定义 `content.dir`、无效范围、归档状态缺失和两条封存路径 | 结果呈现实际覆盖，所选指引可达，写入遵守基线与预检，未选能力不会带来必读材料或义务 |
| 安装宿主端到端 | 在带根政策的已有仓库安装 tarball，预览、初始化两次、按根指令运行首次检查，然后在有定制副本时升级，审阅差异并演练接入中断恢复 | 根文件原字节和定制保留，真实 Agent 能找到对应 Skill 与规则，包内链接与脚本在宿主可用，重复执行保留匹配项，冻结文件组及哈希一致 |
| 模块独立性 | 注册仅含材料和检查的测试模块。构建不含 Notes 及其命令绑定的发行版，在该安装包运行 Foundation 和 Wiki。另用含历史的宿主演练退出 | 普通测试模块只增加一次注册。被裁掉模块的实现、材料在磁盘上可以确实缺席，其他能力仍可用。发行裁剪不授权删除宿主冻结数据 |

退出能力是有数据前提的宿主决定。保有冻结 Notes 的宿主需保留可信基线校验和公共基础。退出活动双语维护可以保留停更附件和恢复快照。重新采用时须审查范围，按需恢复上次已审基线，协调两侧并点名确认。打包、链接和结构检查能验证机械行为，指导是否能被读懂和执行则需人工审阅及真实 Agent 演练。[Notes 与 i18n 独立性](../../.agents/notes/implemented/architecture/2026-11-12-notes-i18n-independence.zh.md) · [基线安装宿主证据](../records/user-journey/acceptance.zh.md)
