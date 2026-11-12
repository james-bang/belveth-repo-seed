# Agent Notes

[English](README.md) | 中文

**Agent Note** 记录影响本代码库的决策或提案：代码和文档无法承载的*为什么*以及*放弃了什么*。本参考规定 Agent Note 存放在哪里、何时需要写一份，以及[文件内格式](#the-file-format)。

Notes 可以只组合公共文档基础采用。[项目入口](../../../AGENTS.md)绑定检查并选择需要的双语范围。纯英文 Notes 是完整记录；双语 Notes 按项目选定的 i18n 规则维护英文、中文及 sidecar 三件套。接入时保留宿主既有记录和归档清单字节；只有尚无清单的新宿主从空状态开始。归档路径使用历史 ignore，保留入站链接及封存检查。

<a id="language-maintenance"></a>

## 语言维护

双语范围外的英文 `foo.md` 为真源。显式选定的范围内必须具有 `foo.md`、`foo.zh.md` 与 `foo.i18n.yaml`，两种语言同权，任一侧都能发起更新。缺少伴随文件不会让记录退出该范围。Notes 检查拒绝残缺组合及没有英文正文的伴随文件；i18n 检查选定配对是否同步。

选定活动 Notes 退出双语维护时：

1. 审查并同步两侧，确认配对，将完整三件套提交到可达的 Git 历史。记录变更前提交，使普通 clone 可以恢复。删除前先处理中文中未同步的决定。
2. 显式调整项目政策及配对范围。只删除选定的活动中文与 sidecar，移除英文语言切换行，并修复活动入站链接与锚点。保留英文决定及全部冻结归档。
3. 运行剩余 Markdown 与 Notes 检查。其他内容仍使用 i18n 时保留其工具和范围；否则按项目绑定的 i18n 说明恢复所属 Git 合并注册，再移除无消费者的能力材料。
4. 失败时只按已记录状态恢复本次操作的文件与配置，保留无关工作，并验证原组合。

旧活动译文通过 Git 历史查看，不作为停更附件保留。重新启用双语维护时，声明范围，从当前英文创建中文对侧文件，审查后恢复语言链接并确认新配对。旧译文可以辅助审查，但恢复旧 sidecar 或批量重写哈希不能证明同步。确认后两语恢复同权。此流程绝不删除冻结译文。

## 布局与命名

每份 Agent Note 有两个维度，都编码在其**路径**中：`{lifecycle}/{class}/yyyy-mm-dd-topic-title.md`。

- **生命周期**（顶层文件夹）是 Agent Note 的状态，Agent Note 随状态变化在文件夹之间移动：
  - **`proposed/`**：实施前评审的提案；尚未构建（或仅部分构建）。
  - **`implemented/`**：决策已交付。文件记录做了什么决定、否决了什么，并**与实际交付的内容保持同步**：当代码后续移动文件、重命名包或更改键名/默认值时，Agent Note 在同一个变更中同步更新（仅限事实——路径、名称、结构——而非决策本身）。见 [implemented/AGENTS.md](implemented.md)。
  - **`rejected/`**：提案经过讨论后被否决。仅当其决策依据仍能避免一种诱人且影响重大的错误时保留；否则删除该 Note 及其全部文件。
- **类别**（嵌套文件夹）是决策的*种类*——见下方[分类](#classification)。

文件名中的日期是该主题**首次提出**的时间（以 git 历史为准）。Agent Note 之间的交叉引用使用相对 Markdown 链接（`[topic](../../../../implemented/architecture/2026-…-….md)`），从不使用纯文字或编号，这样既可机械检查，也能在文件夹间移动时保持有效。

活跃生命周期目录树就是工作清单：浏览其生命周期/类别文件夹，或搜索仓库即可。请勿添加集中式 `INDEX.md`：它重复路径、日期和标题事实，让无关的新增和移动争用同一文件。重新生成索引不能消除争用；按需渲染器增加命令，却没有超越目录浏览的收益；手写索引还会遗漏或排序错误。读者使用目录树或搜索，而非单一时间顺序页面。未来指导价值较低的已实施记录会移至下文所述、单独冻结的 [`archived/`](archiving.md) 目录树。

<a id="classification"></a>

## 分类

每份 Agent Note 属于 [`agent-note-tree.ts`](../../../node_modules/@belveth/repo-seed/src/modules/notes/agent-note-tree.ts) 中封闭集合里的一个路径编码类别；分类门禁拒绝其他文件夹。新增类别需要同时更新规范集合与本节。

| 类别 | 覆盖范围 |
|---|---|
| `feature` | 面向用户或模型的新能力。 |
| `bug-fix` | 修正缺陷或弥补事故复盘（postmortem）发现的缺口。 |
| `simplification` | 在不增加能力的前提下移除代码、行为或对外范围。 |
| `architecture` | 关于**交付源码**的结构性决策：包之间的关系、运行时词汇。 |
| `process` | 代码**周边**的工具、策略或工作流——门禁、包管理器、vendor 化——不涉及运行时行为。 |
| `testing` | 测试基础设施与策略。 |

`architecture` 与 `process` 的界线：**architecture** 关乎我们交付的源码；**process** 关乎围绕源码的工具与工作流。（`refactor` 被有意排除：它与 `simplification` 重叠，而后者的判别标准「可观察行为是否改变」已经覆盖了它。）

## 归档与删除

当一份 implemented Agent Note 记录的交付决策已经完整落地，且其决策依据不太可能再指导未来工作时，将其归档。如果其中的备选方案、归属边界、否定性保证、持久化语义或协议语义、安全规则，或者重新引入条件仍有价值，则继续作为活跃记录保留。绝不归档 proposed Agent Note：过时的提案应转为 rejected。仅当 rejected Agent Note 仍能避免一种可能发生的错误时保留；否则一并删除英文文件及已有的中文对侧文件和伴随记录。请使用经过校准的 [`dsh-archive-agent-notes`](../../skills/dsh-archive-agent-notes/SKILL.md) 工作流，不要根据字数、存续时间或目标配额来判断。

归档路径编码为 `archived/{class}/yyyy-mm-dd-topic-title.md`；其中有意省略 `implemented`，因为只有 implemented Note 可以进入归档。移动英文文件或完整双语三件套，保留 `Status: implemented`，并在该状态行下插入 `Archived: YYYY-MM-DD`。双语 Notes 的两份正文使用相同日期，再机械重记 sidecar。修复或删除活动入站链接。归档时只允许这些内容变更；需要显式切换语言时，先在活动状态完成。

封存后，每组归档文件都永久冻结。禁止编辑、翻译、重新格式化、更新、移动或删除，也不得将其视为当前行为的权威依据。文档门禁会跳过归档源文件，包括其中的出站链接；当活跃文档有意引用历史时，仍可链接到归档 Agent Note。[`verify-archived-agent-notes`](../../../node_modules/@belveth/repo-seed/src/modules/notes/verify-archived-agent-notes.ts) 强制执行封闭的类别目录树、英文单文件或完整三件套、归档元数据、适用的伴随记录 hash，以及仅追加的冻结内容 manifest（元数据清单）。冻结历史保留证据，同时避免活跃规则的事实、翻译和链接维护成本。继续执行普通检查或允许事实刷新会重建这种负担，并模糊历史真实性；删除所有已完成记录则会抹掉有用证据。调查历史时显式搜索归档，不将其当作活跃决策清单。

<a id="when-to-write-one"></a>

## 何时需要写一份

项目入口启用 Notes 记录新决定时，每个非平凡变更都必须在同一 PR（Pull Request）中新增或更新至少一份 Agent Note。如果变更修改了行为、架构、跨文件或跨包约定、流程或工具、测试策略、磁盘存储格式、协议格式（wire format）或配置格式，或者维护者可能合理重新审视的其他决策，就属于非平凡变更。对未来重大工作的提案从 `proposed/` 开始；已经做出的决策从 `implemented/` 开始。选择与决策匹配的类别文件夹（见[分类](#classification)）。

每新增一份 Agent Note，均须检查替代关系。搜索涉及同一决定或机制的活动记录，通过[归档流程](../../skills/dsh-archive-agent-notes/SKILL.md)区分完全与部分替代，在同一变更归档符合条件的已实现记录，并交叉链接保留部分替代记录。

更新已经拥有该决策的 Agent Note 即可满足规则；不要创建重复记录。只有不涉及行为、约定、结构、流程或理由变化的纯机械性或局部编辑才可豁免。Agent Note 永远不会被编辑为一个*不同的决策*：将新决定写入项目入口指定的归属，并与旧记录互相链接。仍启用新增 Notes 时，该归属为新 Agent Note；合并遵循下方规则。停止新增后，编辑 `implemented/` Agent Note 以跟踪其现有决策的所在位置仍然必需；见 [implemented/AGENTS.md](implemented.md)。

被完全取代的 implemented Agent Note 可以合并到当前持有该决策的 Agent Note 中，并删除原文件。删除前，当前记录必须保存所有独有的决策依据、备选方案、影响、必需的验证和明确指出的覆盖缺口；修复所有入站链接；并在同一变更中删除已有的中文对侧文件和一致性记录。仅部分被取代的记录不符合此条件：保留两个记录并让它们互相链接，同时更新所有仍然适用的事实。合并不得将旧文件改写成与其相反的决策，也不得让 git 历史成为决策依据的唯一副本。Notes 之外的其他记录格式不符合本规则对合并归属的要求。

只有当一项功能已从生产代码、配置、schema、持久化格式或协议格式、迁移和兼容行为中完全消失，当前文档不再将其描述为可用，且没有测试把它作为受支持行为来执行时，新增该功能的 Agent Note 才可合并进后续的移除记录。移除决策的依据和验证该功能已不存在的测试可以保留。移除决策的持有记录必须保留最初动机、为什么该动机已不足以证明保留该功能的合理性、完全移除之外的备选方案、放弃的能力、重新引入的条件，以及证明已彻底移除的验证。过时的实现清单和只验证已删除行为的测试不属于当前验证证据。仅移除一种传输、默认值、实现或展示属于部分取代；仍有任何持久数据或兼容处理也同样如此。

<a id="stop-creating-notes"></a>

## 停止新增 Notes

项目入口可以明确停止新增 Notes，并为新决定指定其他归属。既有活动 Notes 继续保持准确：维护 implemented 事实，遵循 proposed/rejected 生命周期，保留决定理由，并按声明的范围维护受影响的英文文件或双语三件套。推翻或替代旧 Note 的新决定写入指定宿主记录，双方保留有效引用。不得把旧决定改写成相反决定，也不得因已有外部归属就删除旧 Note；即使新记录承载了结论，也不消除旧 Note 独有的兼容保证或验证缺口。

停止新增不是归档条件。部分替代记录及独立有效的理由继续活动；只有符合条件的 implemented Notes 才能按既有流程归档。proposed Notes 不能归档，rejected 记录继续按原条件保留或删除。宿主必须通过这些生命周期规则达到仅剩冻结历史的状态，不能把所有记录移入归档。

仍有任何活动记录或冻结历史时，保留 Notes 及其公共文档基础。活动双语记录需要 i18n 时继续保留；仅有双语冻结历史不要求 i18n。冻结文件保留字节、路径、清单封存及可信变更前基线；跳过活动正文、翻译及出站链接扫描，但保留有效入站链接检查，并实际运行归档验证。缩小清单范围或移除必需聚合检查不能消除这些义务。

完全退出 Notes 要求没有活动记录、没有当前归档产物、当前及可信基线均无封存，且没有其他保留消费方依赖 Notes。参考 README 或空归档清单本身不阻止退出。保留宿主内容、决定归属及声明；i18n 根据其剩余消费方单独判断。退出本身不授权删除记录、清空清单或丢弃冻结历史。

<a id="the-file-format"></a>

## 文件格式

每份活跃 Agent Note 遵循统一的文件内格式，由 `repo-seed lint`（[`verify-agent-note-format`](../../../node_modules/@belveth/repo-seed/src/modules/notes/verify-agent-note-format.ts)，`test:docs` 的一环）强制执行。统一头部和生命周期章节防止复制模板和生命周期移动留下混杂格式；只规范头部会留下正文歧义，完全固定的模板则会抹掉必要的技术章节。与目录交叉检查的状态及标题前缀让文件离开目录树后仍可独立识别；文件名日期和 Git 历史承载时间信息。单一 README 使约定易于发现，机械检查约束仅靠惯例容易遗漏的要求。归档记录保留封存时的格式，并增加上述归档日期行。

### 头部块

每份 Agent Note 的前三行严格为：

```markdown
# Agent Note: <title>

Status: <status>
```

后跟一个空行。`Status:` 的值有三种形式，且必须与文件所在的生命周期文件夹一致——门禁会交叉检查：

- `Status: proposed`
- `Status: implemented`
- `Status: rejected — <why, in one line>`

状态行不带日期、不带括号补充说明：文件名记录首次提出日期，git 记录其余一切；「以修订形式接受」之类的说明属于正文内容（在陈述决策的地方说明修订）。拒绝原因是唯一带内容的状态，因为读者查阅被否决的 Agent Note 时，结论正是他们要找的。

### 正文骨架

每份 Agent Note 的正文以 `## Problem` 开头：动机，写法上不依赖解决方案即可独立成文。后续内容取决于生命周期；固定章节使用以下规范名称且仅限这些名称，而真正独特的技术章节（包拓扑、协议约定、schema 等）在必需章节之间可自由组织。

#### `proposed/`

```markdown
## Problem
## Proposal
…bespoke sections…
## Alternatives considered
## Acceptance criteria
## Risks
```

`## Proposal` 描述拟议的变更，可以合理地使用将来时态——计划、迁移步骤和待解决问题在工作尚未完成时属于此处。`## Acceptance criteria` 说明什么可观察状态意味着完成。`## Risks` 涵盖可能出错的事项以及该变更有意放弃的东西。

#### `implemented/`

```markdown
## Problem
## Decision
…bespoke sections…
## Alternatives considered
## Consequences
```

`## Decision` 以现在时态描述已交付的现实，整个文件按 [implemented/AGENTS.md](implemented.md) 的要求与之保持同步。`## Consequences` 记录权衡的代价**与**收益。提案阶段的标题在此属于规格用语，门禁会拒绝它们：`## Proposal`、`## Plan`、`## Migration plan` 和 `## Acceptance criteria` 不得出现在 implemented Agent Note 中（原因见 [slop 检查清单](../documentation-standard.zh.md)）。`## Testing`、`## Deferred` 或 `## Related` 章节在陈述现在时态的事实时是允许的。

#### `rejected/`

被否决的 Agent Note 是冻结的提案：保留提案时的所有章节（包括 `## Acceptance criteria` 或 `## Plan`），结论写在 `Status:` 行上。仅头部块、`## Problem` 开头、`## Proposal` 章节以及下方的「曾考虑的替代方案」强制要求适用。

### 曾考虑的替代方案——必需

每份 Agent Note 都必须包含 `## Alternatives considered` 章节：每个真实的替代方案及其落选原因，每个替代方案用一个加粗引导的段落，或对争议较大的替代方案用 `### Why not <X>?` 子节。记录决策时不记录它击败了什么，就是在邀请反复争论——这正是 Agent Note 旨在防止的问题。

替代方案是记录下来的，不是凭空编造的。所有活跃 Note 都遵守此格式，不因文件名日期而豁免；历史豁免注释不能替代必需章节。目标项目已有的 ADR、RFC 和其他决策可以保留原位置，并由 Notes 链接关联。不应批量转换，也不能为了通过门禁编造替代方案。主动迁入需要依据真实来源记录确定明确、诚实的迁入规则；此格式不提供基于日期的豁免或自动历史转换器。

### 在生命周期之间移动

将文件在生命周期文件夹之间移动意味着在同一个变更中更新 `Status:` 行并满足目标文件夹的骨架要求——否则门禁会失败。具体而言，`proposed/` → `implemented/` 将 `## Proposal` 改写为现在时态的 `## Decision`，将 `## Acceptance criteria` 和 `## Risks` 折入 `## Consequences`（或折入一个现在时态的 `## Testing`/`## Verification` 章节，用于描述现在锁定该行为的内容），并用实际交付的内容替换计划——也就是将 [implemented/AGENTS.md](implemented.md) 所要求的改写变成可机械检查的规则。`proposed/` → `rejected/` 仅在 `Status:` 行添加原因并冻结文件。

### 中文对侧文件

`.zh.md` 对侧文件按[项目入口](../../../AGENTS.md)选定的双语规则逐章节与英文保持相同结构；机器检查的头部标记（`# Agent Note: ` 和 `Status:` 行）保持英文原样不翻译。格式门禁检查英文文件，目录门禁检查伴随文件完整性，可选的配对门禁检查同步。
