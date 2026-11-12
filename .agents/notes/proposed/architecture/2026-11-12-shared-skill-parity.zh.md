# Agent Note: Repo Seed 九项共享 Skill 对齐 DSH 的优化设计

Status: proposed

[English](2026-11-12-shared-skill-parity.md) | 中文

## 问题

维护者需要知道，把同一个任务交给 DeepSeek Harness（DSH）和一个安装了 Repo Seed 的宿主，Agent 会不会选同一个流程、抓到同一个问题、保护同一份数据。两个仓库都有名为 `test:docs` 的命令，但一个 101 词的包摘要在 DSH 的专项检查中失败，在 seed 的文档检查中通过。只同步 Skill 正文会把这种差别留给使用者发现。

## 方案

以 DSH `fcc0ad462172` 为对照、seed `b1af963` 为起点，逐项核对当前交付的九个 Skill。先补有真实输入可以复现的漏检，然后校准依赖人工判断的 Skill，最后单独决定是否改变已有宿主的数据格式、删除政策或平台义务。九项中只有 `agent-experience` 的正文逐字节相同。

每项用同一条路径审查：**触发条件 → 必读材料 → 命令及实际执行的检查 → 输入范围 → 输出、退出码和写入结果**。能通用的规则优先对齐上游。宿主只有在具备对应对象时才承担专项要求，例如包 README、文档站、启用的 i18n 或正在使用的 PR 栈。没有机器检查的编辑判断用带正反例的任务校准。

本提案重新评估包 README 和升级指南的验收范围。既有的[独立采用原则](../../implemented/process/2026-09-16-independent-adopted-methods.zh.md)、[条件交付](../../implemented/architecture/2026-11-12-conditional-host-navigation.zh.md)和[双语资源归属决定](../../implemented/architecture/2026-11-11-i18n-resource-ownership.zh.md)仍是现行行为；后者明确记录了固定指南目录、持久化发布制度、章节哈希和已实现 Note 的直接删除曾被排除。涉及这些决定的变更须写明对现有宿主的影响。

## 已验证的差异

下表的退出码来自临时输入上的命令执行。链接、调用策略、双侧围栏修改的确认哈希和归档文件由双方对应的源码函数校验；单侧围栏修改则分别运行两边的简报命令并检查写入。其余 Skill 的文字对照、计划中的用例和完整工作流验收另行标明。

| 输入与检查 | DSH | Repo Seed | 对设计的影响 |
|---|---|---|---|
| 英文库 README，整文件预算 1000 词，`## Summary` 从 100 增到 101 词 | 摘要专项由 `0` 变为 `1` | `repo-seed lint` 两次均为 `0` | 增加包摘要专项，准确选择文件和章节。 |
| 3 词文件，上限 2；另设非法上限 0 | 超限检查 `1`，`--list` 显示 `OVER` 并返回 `0`；非法上限在列表中显示 `BAD`，返回 `0` | 超限行为相同；非法上限在列表模式也返回 `2` | 保留 seed 已公开的配置错误退出码，分开验证超限与配置无效。 |
| 相对链接指向存在的 `target.md#example`、失效的 `target.md#missing` 和缺失的 `absent.md` | 分别无报错、`anchor`、`target` | 三项相同，错误行与目标也相同 | 两侧的链接检查函数可复用这组样例；文件发现范围另验。 |
| Skill 只许手动调用，把 `allow_implicit_invocation` 从 `false` 改为 `true` | 调用元数据检查从通过变为报告策略冲突 | 同一冲突 | 验证的是两处声明是否一致，实际宿主的自动选择行为另测。 |
| 已提交的 `a.md` 改名为 `b.md`，`edit.md` 同时有暂存及未暂存修改，另有未跟踪的 `new file.md` | `change-scope` 在提交层列两个路径，其他三层分别列出对应文件 | Skill 的 Git 命令报告 `R100` 加两个路径，保留另外三层 | 比较四层路径集合和实际版本，保留空格、重名和改名前后路径。 |
| 唯一改动是子模块指针，仓库设置 `diff.ignoreSubmodules=all` | `committed` 仍包含子模块路径 | 文稿所列三点 Git diff 退出 `0`，路径为空；显式 `--ignore-submodules=none` 可显示该改动 | 空结果不代表无改动；两项 Skill 共享这一漏检反例。 |
| 两条分支有两个同等有效的合并基点 | `change-scope` 返回 `1`，拒绝选择 | `git diff --name-status <base>...<head>` 告警，选一个基点并返回 `0` | 代码审查和推送前检查都可能漏看差异；两者共用同一修复和反例。 |
| 两种语言都将同一代码围栏中的 `x()` 改为 `y()`，其余字节不动 | 两侧的章节确认哈希均保持原值 | 两侧整文件 Git blob 均改变 | 共同要求围栏内容一致，确认记录格式仍然不同；不能互换记录。 |
| 先确认一对文档，只在英文一侧把共享围栏内的 `x()` 改成 `y()`，点名运行简报的 `--apply` | 退出 `2`，提示记录一致，中文未变 | 退出 `0`，更新中文围栏 | 两份 Skill 都描述了机械更新，但在这个输入上产生不同写入。验收还要比较只读 `brief`、确认记录和退出状态。 |
| 归档组仅含一份标题、状态、日期合规的英文主记录 | 归档文件校验报告缺少中文和配对记录 | 归档文件校验返回零项问题 | 支持单语是 seed 的能力；完整封存还需单独验证可信基线、配置及写入行为。 |

另以含真实归档日期的中英文 Note 组成完整三件套，直接调用 DSH 归档校验函数。用 DSH 当前活动配对算法生成章节 sidecar 会报归档哈希错误；仅换成两个归档正文的整文件 Git blob 哈希，同一函数返回零项问题。此前的单语用例和这个完整三件套用例都只覆盖文件校验。

范围实验在临时 Git 仓库中从同一提交分出 A、B，再分别构造父提交顺序为 A/B 和 B/A 的两个合并提交。以其中一个为 base、另一个为 head，复现了两个合并基点。链接与调用策略实验向双方函数传入同一目录和内容，未启动模型。

对照依据包括 DSH 的[摘要检查](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/scripts/verify-package-readme-summaries.ts)、[词数预算](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/scripts/verify-doc-budgets.ts)、[范围报告](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/scripts/change-scope.ts)、[配对算法](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/scripts/translation-pairing-record.ts)和[归档校验](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/scripts/archived-agent-notes.ts)，以及 seed 的[文档检查入口](../../../../src/foundation/checks/docs/run.ts)、[词数预算](../../../../src/foundation/checks/docs/verify-doc-budgets.ts)、[配对记录](../../../../src/foundation/i18n/translation-pairing-record.ts)和[归档校验](../../../../src/modules/notes/archived-agent-notes.ts)。

## 九项 Skill 的更新设计

### `dsh-doc` · 补齐包文档验收，再接入专项文档

这是首批功能改动。seed 有 4 份包文档模板，DSH 有 8 种 `kind`。对明确采用该格式的宿主，优先实现 `package-group`、`package-reference`、`package-library`、`package-bundle` 的实际选择条件，校验 `description`、`kind`、英文摘要及适用章节。宿主路径和注册表可以不同；要能区分包组、插件、普通库和可安装配置层。DSH 的模型体验与限制章节有专门检查和豁免，先确认包的实际影响，再查适用形式。[doc-standard.spec.ts](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/scripts/doc-standard.spec.ts) 还检查两种语言的元数据、文档位置和冗余字段；其中精确物理行数只对指定示范包单独断言。验收时区分正文要求、单例测试与整库检查。普通项目首页须有反例防止被误收。

专项文档批次再接入 `upgrade-guide`：从已交付的旧行为判断是否需要迁移，检查受众、步骤、验收及适用语言。DSH 格式另有字段、章节顺序和英文 500 词上限，用 500/501 词与缺章节做对照。对 `persistence-change`、`persistence-release`、`persistence-format` 分开设计输入，分别是兼容决定、标签间格式差异、某一历史格式的完整定义。存在相应生成器、标签或 schema 及真实消费方的宿主才接入这些检查。涉及兼容声明时还须用受支持版本的数据走真实读取入口。若重新采用固定目录、强制 `kind` 等旧决定曾放开的要求，应明确选用范围与已安装文档的迁移方式。

更新旧页时，DSH 核对最新 `origin/master`，seed 按当前源码和实际 PR 基线核查；用默认分支不同、PR 指向发布分支的宿主验证它们是否检查了预期版本。现有链接、锚点、段落换行、预算与 Skill 调用元数据先做双边对照。文档站单独走源码页、投影、构建和片段校验，验证未公开页、图片、锚点、两种语言和失效路由。类型摘录需核对实际源码或声明检查。验收须从 Skill 指定的聚合命令走到这些检查；只有模板而没有执行入口的项目标为“仅有写作指引”。

上游的文字要求也需要反例校准。直接运行[DSH 摘要检查函数](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/scripts/verify-package-readme-summaries.ts)，缺摘要或真实摘要 101 词均能检出。但只有代码围栏内含 `## Summary` 的页面通过；真实摘要里的围栏出现 `## Foo` 时，围栏后的 101 词也未被计入。首批应按 Markdown 实际 H2 分段，分别拒绝这两个反例，并另查完整聚合是否还有其他检查能捕获同一缺陷。

依据：[seed 正文](../../../../assets/skills/dsh-doc/SKILL.md)、[DSH 正文](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/.agents/skills/dsh-doc/SKILL.md)、[DSH 快速及完整检查](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/scripts/run-gates.ts)、[升级指南检查](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/scripts/verify-upgrade-guides.ts)。

### `dsh-prose-standard` · 保留命题，核对用户可见文案

两边有 17 组校准案例，均要求保留约束、失败后果与可验证事实。DSH 的英文 UI sentence case、语言字典、组件传参及 `verify-client-ui-i18n` 有产品前提；seed 的英文标题与描述采用可被宿主覆盖的默认值。建议按任务分开审查。输入“删短这段权限说明”时，两边都须保留触发条件和拒绝结果；输入新增可见按钮时，有本地化契约的宿主还要检查标签、无障碍名称及所属场景的实际文案。分别记录编辑判断、语言检查和渲染证据，语义等价的改写允许措辞不同。

依据：[seed 正文](../../../../assets/skills/dsh-prose-standard/SKILL.md)、[DSH 正文](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/.agents/skills/dsh-prose-standard/SKILL.md)。

### `dsh-trim-cot-leakage` · 校准搜索范围与修订结果

8 类讨论残留和 9 类保留例外基本一致；逐行比较的 11 条 `rg` 搜索式相同。seed 已修正源码目录与宿主安装目录的自排除。移植时要比对命中集合，再独立判断每个命中。用同一小语料放入当前 README 中的评审过程、决定记录里引用的原话、真实 issue、运行时 old/new 状态和 Skill 本身的教材。预期只改第一项，保留事实并报告其余项的理由。中文残留易歧义时恢复上游对读另一语种的提示，前提是该文件有对应译文。代码摘录走宿主自己的源码一致性检查。增加双语围栏用例：源注释纠正后，DSH 要同步两侧摘录并重录；seed 只在启用 i18n 且纳入范围时按日常配对规则处理。检查两侧字节和确认记录。

依据：[seed 正文](../../../../assets/skills/dsh-trim-cot-leakage/SKILL.md)、[DSH 正文](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/.agents/skills/dsh-trim-cot-leakage/SKILL.md)、[搜索式与排除条件](../../../../assets/skills/dsh-trim-cot-leakage/references/recall-batteries.md)。

### `dsh-translate-docs` · 对齐翻译动作，保护已有确认记录

两边都要求用户点名，已有译文按变更最小更新，新译文委派后再核义。DSH 按章节记录确认，seed 按整文件 blob 确认并固定 Git 快照。seed 只给选择 i18n 的宿主交付此 Skill，另有 `agents/openai.yaml` 限制隐式调用。比对 `brief`、`brief --apply`、`check`、`confirm` 和配对合并的实际结果：正文单侧变化、双侧变化、只改围栏、重命名、缺译文、索引内容与工作区不同、生成英文页及错指切换链接均须入样。分别观察只读输出、对侧字节、sidecar、Git refs 和冲突后的索引。两仓的调用策略检查都只枚举已有 `agents/openai.yaml` 的目录。DSH 这项 Skill 仅跟踪正文；删掉 seed 的整份 YAML 也可能让检查跳过。因此安装验收要点验文件存在，策略冲突用例和宿主实际选择另验。普通双语维护仍走宿主日常流程。

优先纠正用户可见的误判或漏检。是否采用章节哈希、生成页例外、不同分段规则是格式与兼容性决定；若拟改变，先用旧记录演练恢复、并发合并、回退和已封存记录保护，再提交独立设计。

依据：[seed 正文](../../../../assets/skills/dsh-translate-docs/SKILL.md)、[DSH 正文](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/.agents/skills/dsh-translate-docs/SKILL.md)、[seed CLI](../../../../src/cli.ts)、[DSH 简报](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/scripts/gen-translation-brief.ts)。

### `dsh-archive-agent-notes` · 先比较保留、删除与归档，再比较封存

输入一条已完成、没有后续约束的侧栏微调，DSH 规则要求删除，seed 规则要求归档。这是政策选择。建议保留现有宿主的选择与冻结保护，另列是否采用 DSH“先删除纯机械、小 UI 记录”的待决项。用四种记录做人工分类：局部外观、仍有兼容约束的改名、仍能防错的驳回决定、已被完整吸收的旧决定。分类以后再比对 `repo-seed notes seal --base <commit>` 和 DSH 封存流程：单语或三件套、同名附件、缺基线、旧封印被改、新附件追加到旧组、活动文档入链。检查失败后的文件与清单；不可在正式归档上演练删除。

封存前区分三种操作。seed 允许另一条 Agent Note 完整吸收原记录的独有命题、理由及验证缺口，并处理入链后整合删除；宿主停写 Notes 后的外部决定不能触发这种删除。归档则使用封存时的字节：DSH 活动章节记录须换成归档双文的整文件哈希；seed 仅在原路径选择 i18n 时验证双文、日期、结构和哈希，再以可信基线追加封印。DSH 对一次历史 Figma 链接修订仅允许三个固定路径的精确哈希替换，seed 拒绝替换旧封印。分别验证上述边界，保留各自已有历史。[DSH 冻结例外](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/scripts/archived-agent-notes.ts#L56-L86) · [seed 整合与停写](../../../../assets/references/notes/README.zh.md#stop-creating-notes)

依据：[seed 正文](../../../../assets/skills/dsh-archive-agent-notes/SKILL.md)、[DSH 正文](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/.agents/skills/dsh-archive-agent-notes/SKILL.md)、[seed 封存入口](../../../../src/seal-notes.ts)、[DSH 封存入口](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/scripts/verify-archived-agent-notes.ts)。

### `dsh-code-review` · 让审查范围和阻塞判断可复核

双方都要求验证 PR 的真实 base/head、读取上下文，并用缺陷位置、影响和证据支持结论。DSH 使用 `change-scope`，并为 Cordis 生命周期、Session 投影和 UI 审查指定专项 Skill。DSH 还要求读取 `dsh-ci-test-reliability` 和 `dsh-error-handling`；seed 把跨进程隔离和资源释放写进审查正文，范围通过 Git 命令收集。用“部分写入后失败又被重试”的案例另验错误归属和是否可继续，避免把内联要求一概判作覆盖上游两个专项。先修复多合并基点时继续审查、子模块改动被配置静默隐藏两种差异。将 base/head 解析到确定的提交 OID，要求唯一合并基点；单独标明本地脏文件来自当前工作树。DSH 以 NUL 分隔路径并拒绝无法按 UTF-8 解码的名字。给带换行的路径和非法 UTF-8 各设用例，后者应明确失败或记录宿主路径约定。用同一补丁植入一个资源释放过早缺陷及一个风格差异，确认两边都能指出前者的消费者与后果，且不会把后者升为阻塞。宿主使用 Cordis 等技术时再绑定对应审查依据。

依据：[seed 正文](../../../../assets/skills/dsh-code-review/SKILL.md)、[DSH 正文](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/.agents/skills/dsh-code-review/SKILL.md)。

### `dsh-pre-push-checks` · 对齐出站范围、验证选择和远端状态

与代码审查共用范围判定。DSH 用固定脚本列出改动层及版本，维护者据此选择相关测试；seed 要从宿主的实际测试、hooks 和 CI 配置取证。普通推送前选择能抓到本次回归的最小检查。Vitest 的测试过滤与覆盖率分母分别核对；依赖图可能遗漏动态加载、子进程等入口，须显式运行对应测试。栈工具若先发布重写，再逐层核对新 head、审查状态和 CI。将旧 head 的绿灯、CI 未报告检查、冲突导致无工作流、租约保护失败、两层栈重写分别做成场景。预期输出要区分本地已验证、远端待完成和被阻塞；未经授权的推送次数为零。用本地 bare 远端演练分支移动，检查前后 ref；GitHub 合并队列与平台 CI 另需真实获准环境。

依据：[seed 正文](../../../../assets/skills/dsh-pre-push-checks/SKILL.md)、[DSH 正文](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/.agents/skills/dsh-pre-push-checks/SKILL.md)。

### `dsh-find-simplifications` · 用反例校准删减建议

DSH 的 `references/historical-patterns.md` 用真实决策区分“没有静态调用”和“确实不可达”；seed 把举证要求写在正文中，要求查宿主真实入口、配置、公开接口、测试和决定归属。建议把有判别力的案例改成宿主可理解的短样例。用已经断开的内部别名、由 manifest 动态装载的组件、仅供外部使用的公开注册口做盲审。前者若无有效消费者可提删，后两者须追到生产者和消费者，证据不足时写明缺口。`rg` 的零命中只作为调查起点。比较建议的删除对象、放弃的能力和反驳证据；写 Note、改代码或关闭 PR 遵循宿主授权。

依据：[seed 正文](../../../../assets/skills/dsh-find-simplifications/SKILL.md)、[DSH 正文](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/.agents/skills/dsh-find-simplifications/SKILL.md)、[DSH 案例](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/.agents/skills/dsh-find-simplifications/references/historical-patterns.md)。

### `agent-experience` · 保持原文，验证发现与加载

实际比较两份正文，字节相同。该 Skill 指导编写模型可见的工具和任务说明，没有自带可执行检查。保持原文；通过真实安装包验证选定共享能力的宿主能够发现并读取它、只选 Wiki 的宿主不收到共享 Skills。用一项工具定义修改检查看得到触发条件、关键约束和下一步读取位置；运行时能提供相同口径时才报告首轮 prompt token 变化。安装测试中的文件哈希证明交付保真。DSH 已有[加载器测试](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/packages/preset/agent-preset/tests/skills.spec.ts)，经包目录和仓库入口分别用 `ctx.skills.list()`、`ctx.skills.get()` 验证发现和读取。复用这两个断言的语义，再以真实调用记录验证 Agent 是否选择了它。

依据：[seed 正文](../../../../assets/skills/agent-experience/SKILL.md)、[DSH 正文](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/packages/preset/agent-preset/skills/agent-experience/SKILL.md)。

包格式由宿主显式登记英文 README 路径和四种类型。文档聚合检查真实 Markdown 标题和英文摘要上限。DSH 的 doc-quick 还运行类型摘录、元数据、模型体验和限制章节检查，doc-sync 增加网站构建与投影测试。宿主的模型、摘录与网站专项需绑定实际消费者。

代码审查与推送前检查共用只读 change-scope 命令。两者统一处理 NUL 分隔路径、非法 UTF-8、子模块可见性和多合并基点拒绝。报告单列本地检出 HEAD，宿主 CI 证据绑定实际受审提交。

两位独立 Agent 分别读取 DSH 检出和真实初始化的 docs-only 宿主。对同一组七道题，两者都保留权限及拒绝保证、保留议题和事故证据、区分私有别名、动态入口和下游消费者、延后越界 UI 修改，并识别流提前释放和重试重复追加。两者都采用 agent-experience 设计限量日志读取。同一小语料中，11 条相同的搜索式命中变更叙述与事故引文，仅 README 需要改写。这是一轮盲测，未测首轮 token。

在已安装 i18n 的宿主中，修正后的源注释与两份围栏摘录逐字节一致。确认前配对检查退出 1；确认后两条哈希分别与 git hash-object 一致，同一检查退出 0。

## 实施顺序

| 批次 | 实施内容 | 进入下一批前的证据 |
|---|---|---|
| 1 · 文档验收 | 从 DSH `run-gates` 展开 `doc-quick` 与 `doc-sync`，定位包 README 选择条件、摘要、模型体验、限制章节、链接、换行、类型摘录、Skill 元数据及站点片段的检查。优先接入已复现的摘要漏检和格式选择。 | 有效库 README、缺字段、错误类型、摘要 100/101 词及非包首页对照通过；至少一个反例经已安装的 seed 公共命令失败。 |
| 2 · 审查与推送范围 | 在两份指引之间确定唯一的范围说明。若标准 Git 命令能拒绝多个基点、保留子模块路径并准确解析四层路径，则复用它们；否则考虑移植 DSH 范围报告的小实现。按宿主功能绑定测试选择。 | 多基点样例双边均停止；在忽略子模块配置、改名、复合工作树和切换 PR 基线的情况下均能恢复准确范围。一次栈重写作废所有受影响旧 head 的证据。 |
| 3 · 编辑与判断 | 用同一组材料校准 prose、trim、simplifications；保留已修正的搜索排除规则和 `agent-experience` 原文。 | 每个场景记录保留、改写、删除或延后的预期理由。有人复核事实命题、动态入口和权限范围；安装测试核实真实交付。 |
| 4 · 专项与兼容性 | 一项一项验证升级指南、三类持久化文档、网站以及翻译和封存差异。先验证可复用的规则；会触及持久化格式、冻结历史或删除政策的改动另行决策。 | 专项有可执行的正反例和真实消费者；保留差异有宿主依据；数据变更能用旧宿主样例恢复，且有迁移、回退证据。 |

## 考虑过的替代方案

**直接复制上游 Skill 和脚本。** 能快速获得同样的文字和入口，但 DSH 的包注册表、目录、Cordis 组件、Session 数据和 CI 工作流都可能在宿主缺席。**只调整说明。** 成本低，但无法修复 101 词漏检或多个合并基点仍继续执行。**按可观察行为移植。** 采用上述分批方案，在已有 CLI 中复用满足条件的检查，仅为已证实的缺口增加实现或更改指引。

## 验收标准

每个纳入批次的规则记录精确的双方版本、触发条件、输入文件集合、命令和实际运行的检查、诊断与退出状态、写入前后状态。执行结果分为“样例一致”“有意保留差异”“待补齐”“未验证”。没有运行时证据的纯文字比较明确标为源码审查。范围为空时要用已知应命中的反例证明选择规则有效。

自动化从最小样例开始，再走两边实际聚合入口。覆盖包摘要边界、坏锚点、元数据冲突、只读与写模式、失败与部分写入、重复执行、授权和宿主文件保护。文档改动运行 `pnpm run test:docs`；工具改动还运行 `pnpm run lint` 和 `pnpm run test:tools`。涉及封存时运行 `pnpm run test:acceptance:notes`；涉及交付时运行 `pnpm run test:acceptance:package`，核验真实 tarball 的 docs-only、完整组合与 Wiki-only 交付。运行 `pnpm run test:acceptance:adoption`，覆盖新建与已有 Python 宿主，包括单语 Notes 和启用 i18n 的组合；其中的 CLI 来自真实 tarball，但接入夹具通过复制准备好的材料布置宿主，须同时保留真实 `init` 验收，并另验已有副本刷新。接入脚本预置的精简建议、审查结论和测试选择只证明夹具能执行这些动作。真实 Agent 能否作出相同判断需独立盲测。[安装包验收](../../../../tests/acceptance/package.ts) · [新旧宿主接入验收](../../../../tests/acceptance/adoption/acceptance.ts)

## 风险

上游和 seed 都可能有实现偏离正文的情况，应保存能重放的反例并说明以哪条公开契约判断。宿主没有 GitHub、网站、模型用量统计或特定 schema 时，报告所缺的证据。编辑质量、真实 Agent 的选择和远端 CI 结论各有独立验收。上表为设计阶段的样例，实施证据按批记录。线上 PR 操作和跨运行时的模型质量对照需单独验证。
