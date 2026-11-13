---
description: "设计根指令首次自动接入，明确字节保留、重复执行及失败恢复。"
---

# 根指令自动合入设计

[English](2026-11-13-root-agent-entry.md) | 中文

## 摘要

本提案让宿主维护者在 init 时预览并追加所选 Repo Seed 指令，保留已有根内容。匹配的入口保持不变，不同或不明确的入口需先审阅。状态为实施中。入口规划及 CLI 集成已交付，最终安装宿主恢复验收仍待完成。下述章节定义所需行为。[CLI（命令行界面）指南](../../README.zh.md)维护已交付行为，[决定提案](../../.agents/notes/proposed/architecture/2026-11-13-root-agent-entry.zh.md)维护备选方案及其与现行决定的关系。

## 目录

- [范围与归属](#scope)
- [入口识别与内容保留](#entry)
- [用户交互](#interaction)
- [写入顺序与失败恢复](#recovery)
- [实现与兼容影响](#implementation)
- [验收](#acceptance)

<a id="scope"></a>

## 范围与归属

当前基线为 b05e827。[初始化](../../src/cli.ts)组合缺失资源，[资源写入](../../src/foundation/adoption/write.ts)保留已有文件，[交接](../../src/foundation/adoption/guidance.ts)返回供人工合入根指令的片段。[用户旅程验收](../records/user-journey/acceptance.zh.md)区分资源交付、Agent 实际读取和内容审阅。本设计仅改变首次根指令接入，保留这些区别。

拟让 init 默认合入根指令，新增 --no-agent-entry 标志保留仅交付资源及手工交接的路径。已有配置继续选择能力，默认值、目标选择、共享副本、Notes 历史、Git 设置和语言政策保留现有归属。仅根 AGENTS.md 是合入目标。Notes 政策、双语范围和实际客户端发现仍需宿主审阅；保留正文并不证明全部指令语义兼容。

首次接入创建缺失文件，或追加一个有边界的区块。本版不替换任何已有区块，不做语义合并、删除指令、增加采用回执或维护备份登记。已有指令文件仍归宿主。新增追加范围之外的原字节、BOM 和混合换行保持不变，新文本沿用首次出现的换行风格，没有换行时使用 LF。不重排或重新序列化已有段落。

```mermaid
flowchart TD
    A[Read selected configuration and root instructions] --> B[Classify root entry and validate resource plan]
    B --> C{Preview or apply}
    C -->|Preview| D[Show plan and root diff without writes]
    C -->|Apply| E[Take operation lock and recheck inputs]
    E --> F[Create missing resources]
    F --> G[Publish complete root instructions]
    G --> H[Report actual result and next task]
```

<a id="entry"></a>

## 入口识别与内容保留

正文由现有按能力选择的片段生成器提供，简短包装说明宿主政策上下文。Wiki 链接保留 content.dir 适配，Notes 和 i18n 指令保留原前提及显式翻译调用。下面的 docs-only 示例是拟议输出，原有宿主段落逐字保留。

```markdown
# Project rules

Keep existing interfaces compatible.

<!-- repo-seed:entry:start -->
## Repo Seed

Apply these methods within the host's existing policies and selected checks.

Follow [documentation rules](.agents/references/documentation-standard.md) when editing project documentation. Use the installed `dsh-doc` skill for document maintenance.

Run `npx --no-install repo-seed lint` after documentation changes.
<!-- repo-seed:entry:end -->
```

使用 Markdown 解析及源位置识别独占一行、位于根级的标记注释。围栏代码块、缩进代码和引用中的示例不算实际入口。若未闭合代码或 HTML 结构会吞入新增入口，则阻止写入。示例之外的保留入口标记注释必须构成有序、非嵌套且唯一的一对；不支持的标记语法、重复或不配对标记均需审阅。发布前验证完整追加结果能解析成实际根级入口。

仅在匹配时把 CRLF 规范化为 LF，其余文本和结构均有意义。带标记区块只有在完整包装和正文均符合预期时才匹配。旧手工入口仅在恰有一段连续根级段落与当前生成的完整无包装片段相同时匹配，邻接的其他宿主正文不属于匹配范围。关键词、示例中的链接或不完整段落不能证明接入完成。通过全部已知 Repo Seed 能力的实际入口链接发现不完整或不同的旧入口，包括当前未选能力，此时需审阅，不再追加一份。不声称识别所有历史措辞或提供语义冲突检测。

| 状态 | 计划动作 | 对 AGENTS.md 的写入 |
|---|---|---|
| 文件缺失 | create | 新文件包含有边界的入口 |
| 文件为空或仅包含无关宿主指令 | append | 原字节加分隔及有边界的入口 |
| 一个匹配的标记区块，且没有重复手工副本 | preserve | 不写入 |
| 一个完整匹配的手工入口，且没有标记区块 | preserve | 不写入，报告已有手工入口，不接管归属 |
| 不同区块、部分旧入口或不明确的重复 | review | 不写入，展示相关差异并退出 2 |
| 标记损坏、UTF-8 无效、目标非文件、软链接或不支持的追加上下文 | review | 不写入，指出路径及修正方式，退出 2 |
| --no-agent-entry | skip | 不写入，跳过根入口检查并保留手工指导 |

稳定的共享入口是项目 .agents/references 下的 documentation-standard.md、notes/README.md 和 i18n/maintenance.md。Wiki 识别使用任意共同项目相对前缀的 OVERVIEW.md 与 .belveth/SCHEMA.md 实际链接，单独的 .belveth/SCHEMA.md 入口也要求审阅，不依赖当前 content.dir。这些识别规则归现有片段所有者旁，不另建能力登记表，也不要求安装未选材料。因此，仅 Wiki 的手工入口迁移目录，或从 docs 切换为仅 Wiki 时，都必须停下来审阅，不能追加第二套入口。

能力、content.dir 或包片段变化后，已有入口可能不同。此时预览要求审阅，不能覆盖差异。用户可审阅后手工更新入口，或在处理期间显式选择仅交付资源的 init。根 AGENTS.md 继续排除在 resources diff 的替换比较之外，根入口比较归 init --dry-run。不增加自动采用状态哈希。

若写入会改变处于活动配对范围的 AGENTS.md，则停下来审阅。选定 i18n 范围包含它，或已存在 AGENTS.zh.md / AGENTS.i18n.yaml 时均适用，即使未选择 i18n 也一样。已有匹配入口无须改动，可以保留。根操作不翻译、不确认配对、不丢弃附件，也不启用 i18n。宿主可退出自动接入，并按原政策维护完整配对。

<a id="interaction"></a>

## 用户交互

下列拟议调用保留当前首次接入的命令顺序。根冲突检测同时适用于预览和执行，显式 skip 跳过此阶段，不跳过资源校验。

```sh
npx --no-install repo-seed init --dry-run
npx --no-install repo-seed init
npx --no-install repo-seed init --no-agent-entry
```

预览显示资源数量、根动作及完整根差异，不创建资源、目录、锁或临时文件。正常预览退出 0，根冲突或无效输入退出 2 且不写入。执行成功后报告实际根动作，将人工合入的下一步改为核对客户端发现及运行 lint。仅交付资源成功时明确说明已跳过根接入。正常预览及已识别区块变化显示完整文件差异；不明确的旧入口显示明确标记的入口片段对照，供人工审阅，不是完整文件补丁。下方输出为示意，资源数量由安装包决定。

```text
Selected checks: docs
Resource delivery: 24 created, 0 preserved, 0 pending
Root instructions: appended to AGENTS.md; existing content preserved

Next steps:
1. Confirm that your Agent reads AGENTS.md.
2. Run npx --no-install repo-seed lint.
passed
```

保留 status、entries、dryRun、failures 和 guidance 的含义。新增 agentEntry，包含 path、action（create、append、preserve、skip 或 review）、written 及可选 diff/reason。只有成功发布后 written 才为 true，包括后续清理失败的情况。资源 entries 及其计数继续描述静态资源，不包含根编辑。失败时 failures 指出实际出错路径，输出不宣称完成。已有 guidance.rootInstructions 继续可用，nextSteps 反映选定动作。

<a id="recovery"></a>

## 写入顺序与失败恢复

执行要求选定配置及根文件处于独占编辑窗口。项目内临时 .repo-seed-agent-entry.lock 串行化可能写根的协作 init 进程，不锁住编辑器或其他工具。通过独占创建获取锁，已有锁时在资源写入前失败。获取后重新读取配置及根字节，要求与计划输入一致；发布前再次复核根文件。发现变化就停止，这不是针对不协作写入者的文件系统比较并交换保证。

宿主变更前完成路径及入口校验。通过现有仅保留式写入器创建缺失资源，交付成功后才发布根文件。在根目录创建完整、唯一命名的临时文件，关闭后再发布；保留已有文件权限并尊重只读目标。发布后必须是完整旧根或完整新根。原根缺失时，发布必须具有排他性，不能替换后来出现的文件。原根存在时，仅在编辑前提及输入复核满足后替换。平台若无法提供这些保证，应明确失败，不能先截断或删除目标。这不是覆盖全部资源的事务，也不承诺断电持久性。

现有资源写入器将新资源直接写到最终路径。写入报错或中断可能留下部分文件，而该项动作仍为 create；重试保留任何已有文件，不能证明其完整。须明确保留此行为边界：报告失败资源可能不完整，仅将完成写入计为 created，并要求重试前审阅其字节。中断且没有准确失败报告时，先检查配置能否加载。配置本身也是直接写入的资源，可能不完整；仅修复核实的不完整配置，保留原定能力选择及宿主设置。配置可加载后，再用 resources diff 检查所选静态资源，差异仍需人工归因。仅修复或移除经核实属于失败操作的不完整产物，保留已有定制。完整旧/新的原子发布保证仅适用于 AGENTS.md，不适用于所有静态资源；保留成功本身也不证明资源有效。

仅清理本次操作自己的临时文件和锁。清理失败单独报告，不掩盖主要失败，也不撤销已发布的根文件。崩溃可能遗留锁或临时文件，不能推断任意已有锁已过期，也不能将遗留临时文件当作权威状态复用。恢复时要求维护者确认没有 init 正在运行，检查根及部分资源，只删除确认属于已中断操作的产物，再预览并重试。不提出按超时解锁、批量清理或自动回滚宿主资源。

| 失败点 | 可观察状态 | 重试或恢复 |
|---|---|---|
| 配置、入口或资源预检查 | 宿主没有变化 | 修正点名输入，或显式选择仅交付资源的 init |
| 已有锁，或预览后输入变化 | 本次执行尚未写资源 | 解决占用或完成编辑，再预览 |
| 资源创建中途失败 | 保留完成的已创建项，失败路径可能不完整，根不变 | 重试前审阅失败资源，仅修复或移除核实属于本次操作的不完整产物 |
| 临时文件写入或根发布失败 | 资源可能已存在，根为原内容或仍缺失 | 退出 2，根 written 为 false；修复原因再重试 |
| 根已发布，随后清理失败 | 完整新根存在，written 为 true，退出 2 | 检查并解除遗留锁，重试保留匹配根 |
| 发布前后进程中断 | 资源可能不完整，不回滚整个操作，根根据发布时点为旧、新或缺失 | 比较所选资源，处理核实的不完整产物及已中断操作的产物，再重试 |

恢复时也不替换不同或已有部分写入的区块，它们同样作为宿主内容要求审阅。成功要求所选资源操作及根动作完成，或显式退出根接入，不证明 Agent 已加载指令、事实准确，也不证明待办的 Notes 和双语政策工作完成。

<a id="implementation"></a>

## 实现与兼容影响

CLI 拟维护 --no-agent-entry、编排及输出。Foundation/adoption 拟维护根分类、追加计划及发布，复用 Markdown 解析与项目路径限制。现有片段生成器继续作为正文唯一归属，包括来自 Pack 的 Wiki 片段。通用资源写入器保留已有文件的行为不变。本次变更不包含运行实现。

本方案改变 init 的默认副作用，包括已有宿主。实施时须一起更新 CLI 指南、Wiki 入口说明、现行根交接决定及保留性测试，并说明仅交付资源的退出选项。完全匹配的已有手工入口保持原样，不明确的入口得到可操作的审阅路径。语言范围及历史保护仍有效。在实现获准并验收前，[统一 CLI](../../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.zh.md)、[共享归属](../../.agents/notes/implemented/architecture/2026-11-12-shared-assets-ownership.zh.md)和[用户旅程](../../.agents/notes/implemented/architecture/2026-11-13-user-journey.zh.md)决定继续维护当前事实。

<a id="acceptance"></a>

## 验收

下述为未来实现必须执行的检查，并非已完成的运行证据。本次仅设计的改动通过双语文档检查、源码审阅及独立 Fresh Review 验证。

| 层级 | 必须提供的证据 |
|---|---|
| UT | 入口分类；根级标记与示例标记；损坏和重复标记；精确手工匹配；BOM、CRLF、混合换行和无末尾换行；原字节前缀保留；活动配对及保留附件 |
| ST | 根缺失及已存在；仅选定能力；嵌套 Wiki 链接；重复 init 后用户文件字节及权限不变，且无操作文件遗留；不同区块及部分手工入口在资源写入前停止，覆盖仅 Wiki 更改内容根和目标无交集的能力变化；退出选项不检查根；无效编码、软链接和权限明确失败 |
| 失败恢复 | 注入实际写入部分字节后的资源失败、资源写入中断（含配置部分写入及先行修复）、临时写入失败、发布失败及清理失败；核对完整旧/新根、准确实际 entries 及 written 值；模拟中断锁占用并验证安全重试；外部变化发现及协作进程序列化 |
| E2E | 已有无 Git 单语仓库安装真实 tarball；预览、追加并保留宿主政策、首次坏链接、修复、lint 通过、重复无变化；匹配的旧手工入口；完整选择和配对根退出场景 |
| 审查边界 | 分别检查宿主政策措辞与 Agent 实际读取，不声称通用并发编辑安全、翻译审阅、跨客户端发现或未测平台支持 |

实施宜按入口计划及 UT、CLI 集成及 ST、真实安装及中断重试验收分批进行。每批采用 PDCA、独立 Fresh Review 和限定提交，推送继续单独授权。本提案不增加强制覆盖命令或自动语义更新路径。
