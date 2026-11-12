---
description: "按六组职责收敛 foundation，解释 Frontmatter Schema，并定义保持行为的迁移与验收方案。"
---

# Foundation 领域重构方案

[English](2026-11-11-foundation-domain-refactor.md) | 中文

## 摘要

维护者通过本方案将 foundation 收敛为文档表达、知识格式、双语一致性、项目检查、宿主访问和接入交付六组职责。先确定规则与数据由谁维护，再安排内部文件；普通函数和单向导入即可完成组合。公开 CLI、宿主配置、持久记录与冻结历史保持既有语义。

- 日期：2026-11-11。
- 状态：implemented；0～6 批与未过滤的完整验收已完成。
- 源码基线：`c95cf075f04ab4cf1af353a8c3cb73a10d1c7184`。
- 决定归属：[Foundation 领域边界决定](../../.agents/notes/implemented/architecture/2026-11-11-foundation-domain-boundaries.zh.md)。
- 当前实现：[架构说明](../architecture.zh.md)及[已实施的文档基础设计](2026-11-11-document-foundation-refactor.zh.md)。

当前交付文档遵循[文档套件退役决定](../../.agents/notes/implemented/simplification/2026-11-11-optional-document-bundles-retirement.zh.md)。本设计保留原源码基线及该次重构的验收证据。

## 目录

- [目标与成功标准](#scope)
- [领域与依赖](#domains)
- [Schema 是什么](#schema)
- [内部组织](#layout)
- [迁移映射与职责交接](#mapping)
- [行为与交付约束](#contracts)
- [分批实施与验收](#delivery)
- [验证与边界](#verification)
- [决定关系与取舍](#decisions)

<a id="scope"></a>

## 目标与成功标准

本轮整理同一个包内的基础能力。每组拥有明确对象、规则和变化原因；通用语法不读取宿主，宿主访问不解释领域政策，接入交付调用领域规则。Wiki 与 Notes 继续归 modules，CLI 负责参数、固定组合、呈现及退出码。

成功标准包括：现有能力全部有归属；运行时及类型导入均保持向内和无环；公开命令、诊断、检查范围、输入版本及写入范围保持行为；交付材料仍能从安装包读取；宿主已有文件、许可署名、配对快照和冻结历史保留。目录数与文件数不是验收指标。

本轮不删除产品检查，不改变配置字段，不新增通用 Document 对象、模块注册表或服务容器，不拆独立 npm 包，不升级依赖，不统一现有解析器，不补做完整 Wiki 正文或维护索引。内部源码路径需要原子更新；不把未知的源码导入消费者推定为不存在，受影响的已知消费者和安装路径必须核对。

<a id="domains"></a>

## 领域与依赖

四组能力解释文档与维护规则，两组支撑负责宿主访问和接入交付。公共结果只是交换约定，不是第七个领域。

| 归属 | 核心对象与责任 | 允许依赖 |
|---|---|---|
| `formats` | Markdown、YAML、Frontmatter、Schema、链接与文档 ID 的通用处理；返回语法或字段诊断 | 公共结果 |
| `workspace` | 宿主路径、文件发现、选定输入版本、配置读取与实际共享的 Git 机制 | formats、公共结果 |
| `okf` | 知识文档的字段、正文、保留文件和规则执行 | formats、公共结果 |
| `i18n` | 文档配对、已审查基线、确认、简报、恢复与合并 | formats、workspace、公共结果 |
| `checks` | 项目链接、换行、预算、Skills 元数据、Markdownlint 及中立结果聚合 | formats、workspace、公共结果 |
| `adoption` | 交付包材料、链接适配、文件计划和受限初始化写入 | formats、workspace、i18n、公共结果 |

依赖方向可按下面的主要链路理解；完整允许关系以上表为准。导入不触发检查、宿主写入或 Git 操作。

```text
adoption -> i18n -> workspace -> formats -> result
checks   -> workspace, formats, result
okf      -> formats, result
```

formats 只解释调用方提供的内容，不扫描项目、不加载宿主配置，也不包含 OKF 字段政策或双语确认规则。OKF 专属 remark 执行管线继续归 OKF；提供通用格式能力不要求所有消费者使用同一个解析器。

workspace 维护可以访问哪些路径、如何发现文件、从工作区或 Git 索引读取什么内容。各能力仍校验自己的配置值。Wiki 的内容根和 Pack 约束归 Wiki，Notes 的生命周期和可信封存基线归 Notes；不强制所有领域文件访问经过一个通用网关。

checks 的公共执行器只接收普通函数并聚合结果。它不导入 OKF、i18n 或 modules 来发现检查。CLI 组合领域自己的操作，Wiki 自己调用 OKF 和 Markdownlint；共享 i18n 对选定配对只执行一次。

adoption 调用 i18n 的纯记录适配能力。i18n 访问 workspace，workspace 不调用 adoption 或 i18n。把接入流程并入 workspace 会在这条链路形成循环。

<a id="schema"></a>

## Schema 是什么

本项目中的 Schema 能力是 Markdown Frontmatter 的结构校验器：调用方提供 JSON Schema，校验器检查文档顶部 YAML 数据的必填字段、类型、枚举等约束，并返回原文位置。它由现有 [Schema 实现](../../packages/repo-seed/src/foundation/formats/frontmatter-schema.ts)和[字段定位](../../packages/repo-seed/src/foundation/formats/frontmatter.ts)承接，使用 Ajv 执行 JSON Schema 校验。

例如，下面的 Markdown 含有合法 YAML：

```markdown
---
title: 123
---

# Example
```

如果调用方提供以下约束，title 必须是字符串，所以上面的数据会产生类型诊断。改成 `title: Project Overview` 后通过这个示例的校验；这不是所有文档的新必填规则。

```json
{
  "type": "object",
  "required": ["title"],
  "properties": {
    "title": { "type": "string" }
  }
}
```

职责交接为：YAML 解析解释数据，Frontmatter 适配保留正文边界和字段位置，Schema 校验器执行传入约束，OKF 或宿主配置决定采用哪些约束。[OKF 字段规则](../../packages/repo-seed/src/foundation/okf/frontmatter/registry.ts)和 Wiki 加载的自定义 Schema 共用该执行能力，规则值分别留在各自所有者。

目标命名采用 `formats/frontmatter-schema.ts`，不单设宽泛 schema 目录，也不把所有配置验证纳入它。统一配置的现有根字段校验与 docs/i18n 分区校验保留各自语义；严格双语 sidecar 也不改用普通 YAML 校验。[okf.md](../../packages/repo-seed/assets/foundation/references/okf.md)是供人和 Agent 阅读的格式契约，不能代替可执行的 JSON Schema。

保留当前支持的 draft-06、draft-07、2019-09、2020-12、默认方言、引用及编译失败行为，不在本轮扩展 Schema 来源或方言。字段位置和诊断严重度按现有验证保留。

<a id="layout"></a>

## 内部组织

下面是按职责推导的目标组织。保留已有且有用的文件分工，只有职责混合或孤立层级需要合并、抽取；不要求每个操作建立一个新文件。

```text
src/
├─ foundation/
│  ├─ formats/
│  │  ├─ markdown.ts
│  │  ├─ frontmatter.ts
│  │  ├─ yaml.ts
│  │  ├─ frontmatter-schema.ts
│  │  ├─ links.ts
│  │  ├─ document-id.ts
│  │  └─ diagnostics.ts
│  ├─ workspace/
│  │  ├─ config.ts
│  │  ├─ paths.ts
│  │  ├─ files.ts
│  │  └─ git.ts
│  ├─ okf/                      existing rules and frontmatter schemas
│  ├─ i18n/                     existing pairing, brief, prompt and merge files
│  │  ├─ merge-translation-pairing-driver.sh
│  │  └─ examples/              installed checker inputs
│  ├─ checks/
│  │  ├─ run.ts
│  │  ├─ docs/
│  │  ├─ markdownlint/
│  │  └─ skills.ts
│  ├─ adoption/
│  │  ├─ read-tree.ts
│  │  ├─ materials.ts
│  │  ├─ plan.ts
│  │  └─ write.ts
│  └─ result.ts
├─ modules/
│  ├─ wiki/
│  └─ notes/
├─ cli.ts
├─ cli-requests.ts
└─ package-path.ts
```

formats 合并 Frontmatter 边界与字段定位，将通用 YAML 读取保留为小文件；Schema 类型与执行相邻，扩展名常量与文档 ID 相邻。格式原生诊断归 formats，公共操作结果和项目相对诊断归 result，避免公共结果反向导入领域。

workspace 收拢宿主路径、扫描、配置读取和实际需要共享的 Git 访问。通用对象操作与 i18n 快照规则必须分开；不为了统一目录抽取目前没有消费者的新接口。原生 Markdownlint 配置发现、执行与设置类型一起归 checks。

i18n 保留现有文件级分工，先移走命令行标志解析和通用 Git 机制，再将交付用的记录适配并入现有记录所有者。配对操作接收明确的 check/list/confirm 请求，简报接收明确的 apply 选项；只读和写入模式的组合约束由外部入口及请求类型明确表达。Git driver 的协议入口仍作为外部适配器随 i18n 交付，不能被当作领域核心反向导入 CLI 的依据。

adoption 区分包材料读取、安装路径适配、计划组合和宿主写入。包根由 CLI 明确传入，不能从宿主猜测安装位置。OKF 的规则组织保留；只有单文件的 project 子目录可折为同层文件，不借机修改知识格式要求。

<a id="mapping"></a>

## 迁移映射与职责交接

基线 foundation 的 54 个 TypeScript 文件均有主归属，另有 12 份说明与配对元数据、8 份运行样例、1 个 driver。下表统计当前文件，不预定最终文件数；混合文件需要按责任拆分。

| 当前归属 | 目标 | 处理 |
|---|---|---|
| markdown 中除 lint 外的 5 个文件 | formats | 保留通用 GFM、链接、边界、ID 与扩展名语义 |
| yaml 的 2 个文件、schema 的 2 个文件 | formats | Frontmatter 定位与结构校验按前述组织合并 |
| config 的 2 个文件、repository 的 3 个文件 | workspace | 读取与访问归宿主支撑；抽出混合政策 |
| okf 的 12 个文件 | okf | 保留规则、内置 Schema 与专属执行管线 |
| i18n 的 11 个文件 | i18n | 保留协议与操作，明确参数和 Git 交接 |
| checks 的 7 个文件、skills 的 1 个文件、Markdownlint 的 3 个文件 | checks | 集中项目检查和配置化 Markdownlint |
| resources 的 4 个文件 | adoption | 保留材料与写入流程，调用 i18n 的记录适配 |
| diagnostics 的 2 个文件 | result 与 formats | 公共结果和格式诊断分别归属，保持坐标转换 |

[根配置加载](../../packages/repo-seed/src/cli.ts)中的 content、pack、Schema 映射及内容目录限制由 Wiki 提供校验；初始化默认值由调用方组合。CLI 的根配置组合校验必须保留现有字段结构和触发条件，包括未选 Wiki 时已经提供的无效根字段；显式 i18n 操作继续只读取自己需要的分区。搬移校验不能让原先失败的输入静默通过。

[材料适配](../../packages/repo-seed/src/foundation/adoption/materials.ts)中的双语 sidecar 更新由 i18n 拥有，adoption 调用该纯操作。保留原有注释、字段顺序与换行；不能用规范化重渲染代替逐字节等价验证。

[Git 配对工具](../../packages/repo-seed/src/foundation/i18n/translation-pairing-git.ts)中的 storeGitBlob 同时写对象和固定快照引用，不能整体搬入 workspace。对象标识与通用索引/对象访问可由 workspace 提供，快照引用的命名、固定和确认时机仍归 i18n，合并专属输入选择仍由合并流程决定。

命令行参数只解析一次。`--` 后的字面参数保持为路径，只读检查不能把 `--write` 再解释为确认；基线的二次标志解析会通过该输入写入 sidecar 和 refs，明确请求修复这一只读契约缺口。CLI 将选项转换为明确请求，领域操作不再接收拼回的标志数组；不新增 operations 转发层。已知静态导入、类型导入、动态路径、file URL、文档链接、shell 路径及故障注入字符串均纳入同批更新。

<a id="contracts"></a>

## 行为与交付约束

公开命令、文本/JSON 结果、0/1/2 退出语义、规则顺序、独立失败聚合、实际覆盖和文件保留继续由现有契约约束。局部 lint 不缩小冻结历史保护，执行器不注册领域；不因重组而新增政策或接口。

通用 GFM 与 OKF Frontmatter 解析继续不同，保留物理行和原文 offset。普通 YAML、Markdownlint 原生配置、Skills 元数据和严格 sidecar 不互相替换。仓库 glob 与 extensionless appliesTo 保持不同语义。保留原生配置发现优先级、继承及执行文件拒绝行为，以及零基格式 range 到一基公开诊断的转换。

宿主运行配置继续只有 `.agents/repo-seed-config.yml`，默认模板继续只有一份。保留现有字段、各能力的范围/排除语义和四项退役输入拒绝。工作区、已暂存和未解决索引输入保持明确，不借用另一版本回退。配置读取、普通检查和导入不写入宿主、索引、refs 或 Git 设置；显式操作保留原写入边界。

assets 继续拥有交付规则和模板，不镜像源码领域目录。模块专有资源选择仍归 Wiki/Notes。初始化先产生完整目标计划，再创建缺失文件，保留已有文件及现有竞态处理；共享配置只计划一次。双语材料适配不等同于替宿主确认正文，不新增快照引用或自动注册 Git driver。

运行样例保留在 i18n 并随包交付；纯测试、辅助脚本和 golden 留 tests。优先保留 launcher 的现有路径；如实现必须改变安装路径，则提供明确升级步骤并用真实安装验证，不静默改写 Git 设置。源码、bundle、安装材料链接和包根定位必须一起核对。

保留全部基线许可与署名、冻结正文和清单、既有配对 refs 名称与对象 ID，以及运行样例和 golden 字节。实际 Notes、sidecar 和宿主正文不随源码目录迁移。保护清单以实施开始时实时快照为准，不能用历史数量代替身份核对。

<a id="delivery"></a>

## 分批实施与验收

以下是本轮批次，不延续已完成的文档基础迁移批次编号。每批都可以独立验收；失败时修正本批并重跑受影响检查，再进入下一批。

| 批次 | 实施内容 | 关键验证与 Fresh Review 重点 |
|---|---|---|
| 0：基线 | 记录 HEAD、已有改动/暂存、配置、源码、安装包、许可、冻结材料、样例和 refs；复核逐文件归属与依赖 | 当前包与关键命令可运行；基线与无关改动可区分；保护项按身份记录 |
| 1：表达与结果 | 建立 formats 和 result，修正格式、模块及测试导入，保留现有解析管线 | Frontmatter 位置、Schema 方言/引用、GFM/OKF 差异、诊断坐标；formats 无宿主依赖 |
| 2：宿主访问 | 建立 workspace，拆出 Wiki 校验/初始化默认值及双语快照政策 | 配置选择、无效根字段、独立 i18n 分区、工作区/索引/未合并输入、路径限制与只读性 |
| 3：项目检查 | Markdownlint 与 Skills 归 checks，保留中立执行器 | 原生配置优先级/继承、Markdownlint 诊断、文档范围/链接/预算、独立失败与部分覆盖 |
| 4：双语操作 | i18n 改为明确参数，CLI 解析标志，Git 与快照交接落地 | check/list/cached/confirm/brief/apply、对象恢复、真实合并冲突、driver 与快照 refs；确认仍是显式写入 |
| 5：接入交付 | resources 归 adoption，材料记录适配调用 i18n，完成初始化组合 | 独立安装、不同内容根、dry-run/重复初始化、已有文件、写入竞态/失败、材料/sidecar 字节与退出/再接入 |
| 6：收尾 | 清除空旧目录和失效入口，完成活动文档/模板/测试导航，更新已实现决定 | 最终依赖约束、完整组合验收、安装包逐字节核对、保护清单与场景身份；如实保留未完成产品工作 |

每批执行 PDCA：Plan 明确本批改动清单、必须保留的行为和正负用例；Do 只修改授权范围并同步调用者、文档与交付链接；Check 运行覆盖该批的验证；Act 处理失败与审查结论，确认独立可用后提交本批。

Fresh Review 由未参与本批实现的审查者或独立 agent 完成，依据最终 diff、基线和验收条件重新检查；核对真实调用者、失败传播、输入版本、包交付及冻结历史，不能只复述实现说明。审查指出的问题修复并完成相关重验后，按明确文件清单 Commit，核对暂存路径与内容，不混入原有未提交改动。第 0 批的忽略态基线不制造空提交；已完成的实施与验证边界记录在下节。

工具批次运行根 `pnpm run lint`、`pnpm run test:tools` 和 `pnpm run test:docs`；再选择与该批相关的外层验收。宿主与安装边界运行 workspace/package 验收，Notes/封存相关运行 Notes 验收，接入组合相关运行 adoption 验收。构建生成 CLI 后再运行依赖它的检查，失败后先确认原因，不以重录 golden 或放宽规则代替修复。

收尾运行未过滤的 `pnpm run test:all`。逐项核对基线 26 组接入和 74 个生命周期的场景身份、保留能力及负对照，不只比较数量；工具测试不得跳过。测试归属随领域调整，但现有断言、合法/非法输入和真实故障注入继续成立，不为目录映射新增镜像测试。

<a id="verification"></a>

## 验证与边界

在上述源码基线上，静态核对覆盖全部 66 个 src TypeScript 文件与 151 条相对导入，其中 foundation 发出 100 条。54 个 foundation 源文件及 21 项附属材料均有归属。现有依赖测试通过；将 Markdownlint 整体误归 formats 的负对照暴露 formats/workspace 循环，修正归属后无环。目标模型加入 adoption 到 i18n 的记录适配依赖后仍无环；合并 adoption/workspace 的负对照暴露 workspace/i18n 循环。

Schema 示例已在该源码基线上执行：数字 title 的 YAML 语法通过，字符串约束产生类型诊断，修正后通过。Schema/OKF、Markdown 解析及依赖测试也核对了设计依赖的既有行为。这些迁移前证据证明基线行为和静态归属模型；实际实施验收单独记录在下段。

实施已通过未过滤的 `pnpm run test:all`：八项命令、26 组接入及 74 项生命周期全部通过，工具测试无跳过。运行时/类型依赖检查约束六组归属及无环关系，安装包检查比较实际字节。54 份保护文件及 1013 个原有快照 refs 保留基线身份。`--` 后字面标志保持路径语义，关闭前述已复现的只读缺陷。日常日志归包内忽略态 .artifacts；实际决定及选定工程证据按现有归属维护。这些结果不证明翻译质量、远端 CI、未测平台或完整 Wiki/MVP 验收。

<a id="decisions"></a>

## 决定关系与取舍

本方案细化[已实施的共享文档基础决定](../../.agents/notes/implemented/architecture/2026-11-11-document-foundation-refactor.zh.md)的内部组织，不撤销统一配置、模块边界、只读约束、两种解析语义、交付范围和冻结历史义务。该决定及其来源、诊断、测试和 Notes/i18n 独立性相关记录仍有独立价值，继续活动；本轮重构不归档、删除或改判任何既有 Note。MVP 的实质 Wiki 与维护索引验收继续独立。

相对于直接平铺共享文件，本方案用真实共同责任组织宿主访问；相对于按命令建立目录，它保留接入交付对材料和写入计划的整体责任。额外依赖约束增加少量测试维护，但能阻止通用语法读取宿主、基础设施接管领域政策及公共结果反向依赖。

## 开发备注

无。
