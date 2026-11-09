# 公共契约与 Pack 静态规则来源映射

- 日期：2026-09-24。
- 依据：[已验收设计](../../designs/completed/2026_09_23-05-公共契约与Pack静态规则规范设计.md)。
- 迁移前仓库版本：`44879965af330678e7f7e9b80cb9aa83eb7b596c`。
- 范围：CLI 交付的 OKF Skill、codebase-wiki Skill、生成／刷新参考、五类目录描述及模板；本文记录来源保留与内容调整，不代替运行验收。

## 来源与目标

`before/` 保存本轮迁移前的已适配版本。三份文件逐字节等于上述提交对应的资源，不以最初 OpenKnowledge 上游原文替代它们。原始上游快照及其既有补丁仍由迁移清单追溯。

| 来源快照 | SHA-256 |
|---|---|
| [OKF Skill](before/okf-SKILL.md.txt) | `d72a1f0c18c866d6e616f470521f01aab583653d5600b1fb00978f703406f98d` |
| [Wiki Skill](before/codebase-wiki-SKILL.md.txt) | `f73ba4066a6e240dff3f8bd62e3b9bd31984025e60639bc505711db65a147c07` |
| [生成刷新参考](before/generate-and-refresh.md.txt) | `a1eb8b67e87ea18896665f58a657aa3fbb88319880b1aedc8ebae73167bb26b8` |

新正文按职责分到 [公共契约](../../../packages/cli/assets/common/SCHEMA.md)、[Pack 契约](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md)、[生成](../../../packages/cli/assets/packs/codebase-wiki/.belveth/generate.md)、[刷新](../../../packages/cli/assets/packs/codebase-wiki/.belveth/refresh.md)及五类目录契约。表格中的链接指向唯一正文归属；相同要求在其他位置通过链接读取，不保留旧 Skill 包装。

## OKF Skill

| 源章节／有效要求 | 新归属 | 保留或调整 |
|---|---|---|
| 开头：OKF v0.2、Markdown／YAML／标准链接、原生文件操作 | [公共摘要](../../../packages/cli/assets/common/SCHEMA.md#summary) | 保留协议版本与操作方式；规范链接固定到 CLI 内建 schema 已引用的版本 |
| Core rules：目录树、每个非保留 `.md` 一概念、去扩展名路径为 ID；`.mdx` 不属于 OKF | [格式与元数据](../../../packages/cli/assets/common/SCHEMA.md#format-and-metadata) | 原样保留语义 |
| Core rules：可解析 YAML、非空字符串 `type` 为唯一始终必填字段 | [格式与元数据](../../../packages/cli/assets/common/SCHEMA.md#format-and-metadata) | 保留开放类型与陌生元数据容忍要求 |
| Core rules：标准 Markdown 关系链接；允许断链与缺索引 | [格式与元数据](../../../packages/cli/assets/common/SCHEMA.md#format-and-metadata) | 不把 Wiki 导航完整性上升为 OKF 通用要求 |
| Core rules：各层 `index.md`／`log.md` 小写保留名；根索引独有版本声明 | [格式与元数据](../../../packages/cli/assets/common/SCHEMA.md#format-and-metadata) | 保留索引通常无 frontmatter 与根 `okf_version: "0.2"` 例外 |
| Core rules：日志新条目在前；ISO 日期标题、可省略摘要 | [格式与元数据](../../../packages/cli/assets/common/SCHEMA.md#format-and-metadata) | 保留两种合法日期标题 |
| Authoring judgment：最小可引用概念、稳定描述性类型、`Document` 兜底、按价值添加可选字段 | [来源与写作](../../../packages/cli/assets/common/SCHEMA.md#provenance-and-authoring) | 不要求填满可选字段 |
| Authoring judgment：不虚构事实、关系、资源、来源、验证或历史 | [来源与写作](../../../packages/cli/assets/common/SCHEMA.md#provenance-and-authoring) | 明示缺漏胜于伪造结构 |
| Authoring judgment：`sources`、`sources[].id` 与 Markdown 脚注对齐逐项引用 | [来源与写作](../../../packages/cli/assets/common/SCHEMA.md#provenance-and-authoring) | 保留来源与正文引用的连接方式 |
| Authoring judgment：`generated`／`verified` 分离；`human:`／`process:` 小写前缀 | [来源与写作](../../../packages/cli/assets/common/SCHEMA.md#provenance-and-authoring) | 保留真实作者与验证动作；缺验证不是无效文档 |
| Authoring judgment：全部来源时间为带 UTC offset 的 ISO datetime | [来源与写作](../../../packages/cli/assets/common/SCHEMA.md#provenance-and-authoring) | 明列 `generated.at`、`verified[].at`、`stale_after`、`sources[].last_modified`、共享及来源级 `usage_window` 两界；与日志纯日期区分 |
| Authoring judgment：deprecated／过期为信任信号；Attested Computation 不改写核准计算 | [来源与写作](../../../packages/cli/assets/common/SCHEMA.md#provenance-and-authoring) | 保留状态非错误、遵循 runtime 与 parameters |
| Read and maintain：近邻索引、元数据、相关链接、当前已验证来源优先 | [阅读与维护](../../../packages/cli/assets/common/SCHEMA.md#reading-and-maintenance) | 缺索引时使用 bundle 声明的入口，不强制其他 Pack 采用 Wiki OVERVIEW |
| Read and maintain：知识证据优先于假设；缺失／不一致明确报告 | [阅读与维护](../../../packages/cli/assets/common/SCHEMA.md#reading-and-maintenance) | 与不虚构要求配合，不抹掉不确定性 |
| Read and maintain：持久发现回写概念与 authored enumerations；有日志则如实记述 | [阅读与维护](../../../packages/cli/assets/common/SCHEMA.md#reading-and-maintenance) | 保留条件性日志要求 |
| Read and maintain：兼读旧 `timestamp`／正文引用，更新优先 v0.2，不编造迁移来源 | [阅读与维护](../../../packages/cli/assets/common/SCHEMA.md#reading-and-maintenance) | 保留旧字段兼容及来源边界 |
| BelVeth checks：`bv lint --project <project>`、内建规则、项目 JSON Schema 扩展 | [校验](../../../packages/cli/assets/common/SCHEMA.md#checks) | 内建 schema 随 CLI；删除对 Skill 环境的依赖，不要求服务生成目录 |
| BelVeth checks：`0`／`1`／`2`；元数据、保留文件、正文、Markdown／MDX 检查 | [校验](../../../packages/cli/assets/common/SCHEMA.md#checks) | 明确 `2` 是执行失败；通过不验证链接目标、图形、事实，不生成索引 |
| BelVeth checks：索引与日志由作者维护；元数据动作真实 | [校验](../../../packages/cli/assets/common/SCHEMA.md#checks) | 保留作者审查责任；新增设计要求的隐藏工具资源独立检查边界 |

## Wiki Skill

| 源章节／有效要求 | 新归属 | 保留或调整 |
|---|---|---|
| 开头：源码 Wiki、原生文件、Git、无服务；`content.dir` 就是 Wiki 根 | [Pack 摘要与路由](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#public-contract-and-task-routes) | 公共契约改为按项目根定位；嵌套路径不使用固定 `../` 跳数 |
| The shape：OVERVIEW、log 及五类目录职责 | [组织](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#organization) | Pack 只保留分工与入口，细节归目录 |
| Generating + refreshing：空 marker 生成、有 marker 刷新；分阶段操作 | [任务路由](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#public-contract-and-task-routes) | 链接普通流程文档；不声称文件名自动调度或加载规则 |
| Generating + refreshing：先读目录资源、显式 lint、另查导航与事实 | [页面审查](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#page-review)及目录入口 | 普通单页修改只做适用页面检查，不触发全库完成标记 |
| The two knobs：自然语言选择、默认 `internal/standard`、OVERVIEW profile | [受众与深度](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#audience-and-depth) | 集中 profile 语义，流程只引用 |
| Source-reference convention：Wiki 相对链接、OVERVIEW 可达；源码内／外部引用 | [引用与导航](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#source-references-and-navigation) | 与参考文件的细节合并，公共 OKF 不含领域规则 |
| Per-folder rules：架构／模块／流程／概念／指南的内容与深度 | [五目录入口](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#organization) | 每个目录契约只保留本层新增要求；具体映射见后表 |
| Freshness discipline：真实源码仓库 marker、差异范围、部分工作不标新鲜、中途复核 | [完成与新鲜度](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#completion-and-freshness) | 保留实际调查提交和未提交范围；无 Git 不伪造 marker |
| Log discipline：每个完成运行一条、新条目在前、旧条目逐字保留、页面链接 | [运行日志](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#run-log) | 集中条目形状与规则；流程在完成阶段引用 |
| Templates：原生复制、删除整个 `template` 身份块、保留元数据、阅读语义 | [模板实例化](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#organization) | 模板仍保留原结构与身份；各目录链接唯一实例化规则 |

## 生成刷新参考

| 源章节／有效要求 | 新归属 | 保留或调整 |
|---|---|---|
| 开头、Tools、Runtime、Prerequisite：配置根、文件工具、资源就绪、无服务 | [生成前提](../../../packages/cli/assets/packs/codebase-wiki/.belveth/generate.md#starting-conditions)、[刷新前提](../../../packages/cli/assets/packs/codebase-wiki/.belveth/refresh.md#starting-conditions) | 缺骨架先 seed，核对资源，禁止手写替代骨架；缺工具保留成果并报告 |
| The two knobs：`internal`／`public`，`tour`／`standard`／`exhaustive` | [profile](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#audience-and-depth) | public 排除 secrets、internal infra、ticket/PR numbers；目录深度合并到一张表 |
| Source-reference convention：相对链接＋symbol span、真实跳数与目标、`#Lxx` 限制 | [引用与导航](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#source-references-and-navigation) | 保留可替换的代码格式示例，不生成悬空实际链接 |
| Source-reference convention：origin 检测、GitHub blob URL、无 remote 回退；只引已读源 | [引用与导航](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#source-references-and-navigation) | 对不适合生成 GitHub URL 的 remote 同样使用真实相对目标，不推测仓库地址 |
| Mode detection：stub／空 marker 生成，已记录 marker 刷新，沿用 profile | [任务路由](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#public-contract-and-task-routes)与[刷新前提](../../../packages/cli/assets/packs/codebase-wiki/.belveth/refresh.md#starting-conditions) | 保留条件，不再跳转单个 Skill 参考中的下半部 |
| GENERATE 总则：阶段顺序、已有 scope/page-list 授权不重问、缺授权才停 | [生成过程](../../../packages/cli/assets/packs/codebase-wiki/.belveth/generate.md#procedure) | 用户已有授权继续有效；仅依赖缺失信息的写入等待确认 |
| Phase 0：profile、覆盖范围、排除集、必要确认 | [生成阶段 0](../../../packages/cli/assets/packs/codebase-wiki/.belveth/generate.md#0-resolve-profile-and-scope) | 保留 vendored/generated/build/fixtures、依赖目录与 lockfiles 示例 |
| Phase 1：只读调查、语言／构建／包管理／monorepo／入口、真实 manifests | [生成阶段 1](../../../packages/cli/assets/packs/codebase-wiki/.belveth/generate.md#1-survey-without-writes) | 保留五类 manifest 示例、模块清单和页面清单确认 |
| Phase 1：读取 README／AGENTS／CLAUDE／ARCHITECTURE／CONTRIBUTING／包 README，复用事实 | [引用与导航](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#source-references-and-navigation) | 流程链接统一规则；总结＋链接，不复制为竞争事实来源 |
| Phase 1：按 depth 调整页面清单及 1–3 架构／top flows 数量 | [profile](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#audience-and-depth) | 原表对 standard guides 的遗漏按 Skill／目录描述中明确要求补齐 |
| Phase 2：原位写 OVERVIEW、项目及用户、Mermaid 大图、全部页面导航 | [组织](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#organization)与[生成阶段 2](../../../packages/cli/assets/packs/codebase-wiki/.belveth/generate.md#2-write-the-overview-hub) | 示例图不作为任何宿主事实复制；保留图形类型与检查要求 |
| Phase 2：profile／实际调查 commit 只能完成后写 marker；可用 renderer 时渲染 | [完成与新鲜度](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#completion-and-freshness)、[页面审查](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#page-review) | 区分渲染结果与仅源码检查，不把 lint 当 Mermaid 校验 |
| Phase 3：架构区域、diagram、组件、设计决定、模块／流程交链、tour 合并 | [架构契约](../../../packages/cli/assets/packs/codebase-wiki/architecture/.belveth/SCHEMA.md) | 生成阶段 3 链接目录正文 |
| Phase 4：每包模块、tour 跳过、sub-module 深度、职责／接口／关键文件／依赖／流程 | [模块契约](../../../packages/cli/assets/packs/codebase-wiki/modules/.belveth/SCHEMA.md) | 生成阶段 4 链接目录正文 |
| Phase 5：端到端 Mermaid 序列／流程图＋说明、exhaustive 失败模式、模块／概念链接 | [流程契约](../../../packages/cli/assets/packs/codebase-wiki/flows/.belveth/SCHEMA.md) | 在 tour 没有独立模块页时链接架构中的对应覆盖 |
| Phase 6：单词条、定义／价值／源码、短小交链、从使用者页面连入 | [概念契约](../../../packages/cli/assets/packs/codebase-wiki/concepts/.belveth/SCHEMA.md) | standard/exhaustive 单独词条，tour 在架构／流程内解释必要术语 |
| Phase 7：导航／孤页、源目标与事实、交链审查、检查范围与限制 | [页面审查](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#page-review) | 允许说明独立页面用途，但仍保留 OVERVIEW 入口，统一原文可达要求 |
| Phase 7：lint 修复重跑、`2` 不算完成、成功后 marker／profile／log、最终 lint | [完成与新鲜度](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#completion-and-freshness) | 失败修正或恢复旧 marker；同时撤回本轮失败完成日志，不改历史条目 |
| Phase 7：Git diff、按宿主规则保存、真实 OVERVIEW 链接、不可声称服务 URL | [完成与新鲜度](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#completion-and-freshness) | 保留实际交付与运行证据边界 |
| Refresh 1–2：读 marker/profile；真实 source repo 的 `source_commit..HEAD`；未提交范围 | [刷新过程](../../../packages/cli/assets/packs/codebase-wiki/.belveth/refresh.md#procedure) | 未提交改动单列，不静默算入提交差异 |
| Refresh 3：changed code → affected pages、先读源再改文档；结构变动改 OVERVIEW | [刷新过程](../../../packages/cli/assets/packs/codebase-wiki/.belveth/refresh.md#procedure) | 保留增量默认与未影响页面保护，包含实际受影响的 concepts/guides |
| Refresh 4：大型／结构性变化、缺 Git／基线 → 完整调查并记原因 | [刷新过程](../../../packages/cli/assets/packs/codebase-wiki/.belveth/refresh.md#procedure) | 在写入前判断回退；缺 Git 的可读源码仍可调查，但不造提交 |
| Refresh 5–6：重复完成检查、成功才 stamp、源码中途变化复核、truthful log 与最终 lint | [完成与新鲜度](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#completion-and-freshness) | 流程链接共享完成规则，不复制完整步骤 |
| Log discipline | [运行日志](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#run-log) | 与 Wiki Skill 日志正文合并 |
| STOP rules：原生工具／显式检查、既有文档复用、已读源引用、public、导航、seed、depth、incremental | 各唯一归属：前提、[引用](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#source-references-and-navigation)、[profile](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#audience-and-depth)、[刷新](../../../packages/cli/assets/packs/codebase-wiki/.belveth/refresh.md#procedure) | 删除重复反例清单，全部条件进入对应操作位置 |
| Exit conditions：未 seed、缺工具／资源、中止、空／不可读 repo | 两个流程的 Starting conditions 与生成 Procedure | 报告真实状态、保留已写页面、不推进完成标记；不伪造刷新成功 |

## 目录描述与模板

原五份 `frontmatter.yml` 的长描述与 Skill 目录要求重复。迁移保留 title／tags 元数据，将 description 精简为用途句；写作规则进入对应 SCHEMA。五份模板的字节保持不变，仍有 `template` 身份及原章节；实例化规则由 Pack 契约拥有。

| 原目录描述／模板内容 | 新增目录规则归属 | 保留的专属要求 |
|---|---|---|
| architecture：区域、图、组件、决定、模块／流程交链、引用方式 | [架构](../../../packages/cli/assets/packs/codebase-wiki/architecture/.belveth/SCHEMA.md) | Mermaid context/component、tour 合并模块；未知决定理由明确缺口 |
| modules：职责、接口／入口、关键文件、依赖、参与流程、tour／standard+ | [模块](../../../packages/cli/assets/packs/codebase-wiki/modules/.belveth/SCHEMA.md) | 每包独立页、exhaustive 子模块，概念与流程链接 |
| flows：Mermaid＋说明、exhaustive failure modes、模块／概念交链 | [流程](../../../packages/cli/assets/packs/codebase-wiki/flows/.belveth/SCHEMA.md) | 失败模式仅 exhaustive 必填，tour 不生成；可删不适用的模板空标题 |
| concepts：单一词条、定义、价值、源码、密集交链 | [概念](../../../packages/cli/assets/packs/codebase-wiki/concepts/.belveth/SCHEMA.md) | 保留词条作为相关知识入口的作用 |
| guides：任务目标、步骤、代码、gotchas、standard／exhaustive／tour、模块与流程交链 | [指南](../../../packages/cli/assets/packs/codebase-wiki/guides/.belveth/SCHEMA.md) | standard 有常用指南，exhaustive 更丰富，tour 不生成；操作执行与静态审查分开报告 |
| 五份模板：文档起点、`template` 元信息、页面 `type`／tags／章节 | [模板实例化](../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md#organization)与各目录模板链接 | 模板文件不改写；实例删除身份并保留文档元数据，空章节不是完整性证据 |
| OVERVIEW／log 对旧 Skill 的入口说明 | [OVERVIEW](../../../packages/cli/assets/packs/codebase-wiki/OVERVIEW.md)、[log](../../../packages/cli/assets/packs/codebase-wiki/log.md) | 指向 Pack 契约与运行日志规则，无旧 Skill 依赖 |

## 合并与边界调整

1. 公共正文只定义 OKF 及通用校验，Pack 的五目录、OVERVIEW、profile、源码引用和刷新纪律独立拥有。公共契约按项目根解析；Pack 内部相对链接不依赖 `content.dir` 的名称与深度。
2. 标准深度的指南规则在旧参考概览表中不完整，但 Wiki Skill 与 guides 目录描述明确要求 `standard` 提供指南。本轮采用这条明确要求，并给生成阶段补上对应目录入口；`tour` 不生成指南和失败模式。
3. 旧参考允许说明孤页，但同时要求每页从 OVERVIEW 可达。本轮保留“说明独立用途”，同时要求从 OVERVIEW 或其导航链进入，消除文字间冲突。
4. 来源中的最终 lint 失败恢复 marker，结合“只有完成运行才记完成日志”，明确恢复原 `profile` 与 `source_commit`，并只撤回本轮失败条目，防止 marker 回退却留下新 profile 或成功日志；历史条目逐字保留。
5. 普通单页修改只进入页面审查。完整 generation/refresh 的 marker、profile 和运行日志由对应流程完成阶段触发，防止单页修订把未调查的整个源码版本标记为已刷新。公共日志要求按具体日志的范围与条目规范记录持久变化；Pack 日志只记录完整运行，单页改动在当前任务如实报告范围与检查，不新增伪造的 generate/refresh 完成条目，明确通用与领域日志的适用层次。
6. 用户更改 audience/depth 时，即使源码 diff 为空，也重新调查覆盖与页面；不能只改 profile 字段而保留不符合新受众或深度的内容。该条件修复旧刷新流程允许改 profile 却只按源码差异选页的矛盾，仍复用当前任务已有授权。
7. 删除 Skill 名称、触发条件、安装兼容元信息与旧路径入口包装，保留知识规则和操作条件。来源作者及版本追溯由 CLI 许可说明、迁移清单及本轮快照维护，不把 attribution 误当知识正文元数据。

## 检查与覆盖边界

本记录的三份快照与迁移前 Git 内容已逐字节比较，五份模板也与该提交逐字节比较且未改动。独立语义审查逐项核对了三个源文件，重点复核授权复用、无 Git／基线、未提交范围、部分完成、日志保护、目录深度与公共／领域解耦，并据此修复上述单页完成与 profile 变更问题。

这些结果证明来源保留与静态规则归属，不证明独立安装、实际 Agent 阅读路径或 Wiki 生成／刷新执行成功。CLI 类型检查、工具测试、文档检查、安装及实际阅读／维护演练由本轮运行验收记录给出；未执行的宿主、平台、外部链接请求或 Mermaid 渲染不能从本文推断为通过。
