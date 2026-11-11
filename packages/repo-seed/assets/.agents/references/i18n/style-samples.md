# 翻译语体样例（style samples）

本文件是翻译语体的校准锚点：每组样例是一段英文原文与一段用于评审校准的中文译文，覆盖本仓库文档的主要文体。以下产品与测试场景是独立示例，不声明目标项目已采用这些架构、政策或接口。**译文的语体以这些样例为准**——文体样例的效力高于对语气的文字描述，但术语表、忠实性与结构规则仍然优先。翻译或评审时对照最接近的文体样例。本文件中英对照、自成双语，不参与配对（见 [README.md](maintenance.md) 排除清单）。

维护方式：人工评审校准出新的金标段落后追加到对应文体；发现语义、结构或术语错误时直接修正。新增或修正样例都需经过 PR 评审。

## ① 架构叙述

> This example system uses plugins to extend a small processing core. The core owns task scheduling; plugins implement optional transformations through declared interfaces. Adding a transformation does not require changing the scheduler.

示例系统通过插件扩展小型处理内核。内核负责调度任务，插件通过已声明的接口实现可选转换。添加转换功能不需要修改调度器。

> Dependency rule: transformation plugins depend on interfaces, never on the concrete scheduler, so the scheduler can be replaced. The application's composition module may assemble the concrete scheduler and its plugins.

依赖规则：转换插件依赖接口，不能依赖具体调度器，以便替换调度器实现。应用的组合模块可以组装具体调度器及其插件。

> This overview covers behavior and composition. The subsystem reference owns interface definitions; package READMEs own each package's required configuration and consumer-visible behavior. Link those owners instead of copying their contracts into the overview.

本概览介绍行为与组合方式。子系统参考文档负责定义接口，包的 README 负责说明各包必需的配置和使用者可观察的行为。请链接到这些内容的归属位置，不要把它们的约定复制到概览中。

## ② 防御模式规则

> The following rules describe failure mechanisms in a hypothetical worker service. Review the relevant lifecycle, concurrency, subprocess, and cleanup contracts before applying these rules to another system.

以下规则描述假设的工作进程服务中的失败机制。将这些规则应用于其他系统前，请核对相关的生命周期、并发、子进程及清理约定。

> **Dispose must reach quiescence, not just request it** — A teardown that issues kills/aborts but returns before the work stops leaves orphans. Make cleanup async and await the children's exit (kill → await `done`), and close listener/notification registries BEFORE killing so late completions stay silent. Tests prove disposal waited (pid gone right after `await worker.dispose()`), not merely that the process eventually dies.

**dispose（资源释放）必须等待所有任务完全停稳，不能仅下发终止指令就返回**：如果清理过程只发出终止或中断信号，却不等任务停止就返回，就会留下孤儿进程。清理应采用异步方式，等待所有子任务彻底退出（先发出终止信号，再等待退出）；发出信号前应先关闭监听器与通知注册表，使延迟到达的完成事件不再触发通知。测试要证明 dispose 的确等到清理完成：执行完 `await worker.dispose()` 后进程 PID 立即消失，不能只检查进程最终会自行消亡。

> **Async state is not synchronous state** — `queue.submit()` does not flip status before returning; a background job's completion races task boundaries; `reader.close()` fires for both EOF and disposal. Never gate control flow on a status you only just requested — drive lifecycle off the events/promises that actually fire (`worker/status`, `task.done`), and observe the transition (saw `running` THEN `idle`) instead of treating status as a per-submission result: several queued submissions run as consecutive tasks under one `running` interval, while cancellation or disposal can discard unstarted items.

**异步状态不等同于同步瞬时状态**：调用 `queue.submit()` 不会在返回前同步更新状态；后台任务的完成时间与任务边界存在竞态；`reader.close()` 既会在读到文件末尾时触发，也会在资源释放时触发。切勿把刚刚发起的状态变更当成已经生效，据此控制流程；生命周期逻辑应以实际触发的事件和已完成的 promise（`worker/status`、`task.done`）为准，并观察完整的状态变化（先 `running`，再 `idle`），不要把状态当作逐次 `submit()` 的结果：多次排队的 `submit()` 会作为连续任务运行，但可能共用一个 `running` 区间；取消或资源释放还可能丢弃尚未启动的队列项。

## ③ 测试政策清单

> **Coverage gate**: use the target project's configured scope and threshold. Investigate each uncovered line before adding a test: it may be dead code that should be deleted. A passing line-coverage check proves that lines ran, not that the feature works through its actual entry point.

**覆盖率门禁**：使用目标项目配置的范围与阈值。补充测试前，应先调查每条未覆盖代码：它可能是应当删除的死代码。行覆盖率检查通过只能证明代码行已执行，不能证明功能通过真实入口正常工作。

> A credential-free test can prove local request handling, but only an authenticated run proves integration with the real service. Choose cases for the claimed behavior: successful requests, file output, repeated requests, and cancellation during streaming. A smoke test should start the real example, send a real request, and inspect externally observable results; mocks cannot establish that the deployed integration works. If missing credentials cause a skip, report that integration as unverified.

无凭据测试可以证明本地请求处理逻辑正常，但只有经过身份验证的运行才能证明与真实服务的集成有效。应根据所声称的行为选择用例，包括成功请求、文件输出、重复请求及流式处理中途取消。冒烟测试应启动真实示例、发送真实请求，并检查外部可观察的结果；mock 不能证明部署后的集成可用。如果缺少凭据导致跳过测试，应将该集成报告为未验证。

> **Prefer the real implementation over a mock** — Mock only genuinely expensive or non-deterministic dependencies (the LLM adapter, the network, the clock); keep everything downstream real. A hand-rolled stand-in proves the bridge moves bytes, not that the shipping tool behaves as asserted — the two drift while the test stays green.

**优先使用真实实现，而非 mock 替身**——仅对开销极大、结果不确定的依赖做 mock（LLM（大语言模型）适配器、网络、时钟），其余下游组件全部使用真实实现。手写的 mock 替身只能验证数据通路能传输字节，无法保证线上工具符合预期逻辑；长期下来业务逻辑与 mock 实现会出现偏差，但测试仍会显示通过。

## ④ 机制描述

> Blob hashes, not commit hashes, so the record is computable for files edited in the same PR (`git hash-object foo.md`) and consistency is a pure content comparison. The recorded hash also recovers the exact last-confirmed text of either side (`git cat-file -p <hash>`), so an out-of-sync pair is updated by diffing the edited side against its last-confirmed state and patching the counterpart minimally — never by re-translating whole files.

系统采用文件 blob hash 而非 commit hash 记录状态。同一 PR 内修改文件时，可通过 `git hash-object foo.md` 直接算出对应 blob hash，仅对比文件内容即可判断双语文档是否同步。通过记录的 blob hash，可使用 `git cat-file -p <hash>` 还原上次确认对齐时两侧的原文。当双语文档不一致时，只需对比修改版本与上次确认版本的差异，最小幅度同步修改另一侧译文，无需全文重新翻译。

## ⑤ 政策声明

> The gate's limit, stated plainly: a green gate means the pair was confirmed consistent at these exact contents, not that the confirmation was sound. It checks hashes and Markdown structure; it cannot judge whether the two sides actually say the same thing — that is the reviewer's half of the contract. A re-recorded pair with a sloppy counterpart passes the gate; it must not pass review.

门禁的限制很明确：通过门禁只说明两侧文件当前的 blob hash 与伴随记录吻合，并且 Markdown 结构签名一致，也就是说，这组内容曾被确认一致；它不代表这次确认可靠。评审人必须检查两种语言是否真正表达了相同的意思。即使译文粗糙、表意有误，重新记录配对后仍能通过门禁，但绝不能通过人工评审。

## ⑥ Agent Note 论证

> Comparing git timestamps of the pair (no record) — rejected: formatting-only edits would false-positive, and a counterpart committed after an unrelated edit would false-negative; content identity is the only signal that means what the gate claims.

对比双语文件的 git 时间戳（无记录方案）——不予采纳：仅调整格式的改动会触发误报，无关修改后再提交译文又会造成漏检。只有基于内容本身的标识（每侧文件的 blob hash 与伴随记录比对），才能承载门禁所声称的语义。

## ⑦ 统一要求（长段拆分示范）

> **Universal requirement**: every in-scope document merges as a complete bilingual pair. The manifest contains only explicit exclusions: it has no per-file rollout list, date cutoff, or README-specific policy class. […] Pairing is a continuing obligation: every later edit to either side updates the counterpart and consistency record in the same change.

**统一要求**：每篇纳入范围的文档合入时都必须构成完整的双语配对。manifest（元数据清单）只包含显式排除项：其中没有逐文件推进清单、日期分界或 README 专用政策类别。（……）配对是一项持续义务：后续修改任一侧时，都必须在同一变更中同步更新对侧文件和一致性记录。

## 从样例提炼的要点

- 语体是规范制度文：完整主谓、确定语气；不口语化，也不学术腔。
- 给句子补显式执行主体：英文的被动句和抽象主语，中文写成「系统／门禁／工具／评审人」做主语。
- 用中文工程惯用语替换直译：false positive/negative→误报／漏检、ratchet→只向前收紧不倒退放宽、reviewable act→评审凭证。
- 隐喻本地化而非移植：bilingual from birth→从创建起就要求双语齐备；grandfathered→历史存量遗留。
- 类别名词说中文并在首现括注英文：实操手册（cookbook）、事故复盘（postmortem）；指目录或路径时保留代码体英文。
- 长段按语义单元拆段，一段一件事；名词短语展开为动词句。
- 母语重写不等于删减：原文每个语义成分都要落地。
- 样例与 [terminology.md](terminology.md) 冲突时，以术语表为准：收录样例前按表修正术语（例如 agent、mock、LLM 保留英文，cancellation 译「取消」）。
- 代码体标识符（事件名 `worker/status`、状态值 `running`、包名 `example-worker` 等）在译文中保留 code span 原文，不得口语化改写；Pass 2 必须逐句核验。
