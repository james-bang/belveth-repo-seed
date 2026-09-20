# 双语文档

[English](README.md) | 中文

范围内的每篇文档都以英文和简体中文维护，供人和 agent（智能体）阅读。本页定义配对约定、检查、范围与排除规则；[translation-rules.md](translation-rules.zh.md) 定义如何翻译；[terminology.md](terminology.md) 是术语真源。宿主在项目入口启用本能力并声明双语范围；agent 的日常工作遵循下文分工；扩展版 [.agents/skills/dsh-translate-docs](../../.agents/skills/dsh-translate-docs/SKILL.md) 工作流仅在用户显式调用时可用。

<a id="the-pairing-contract"></a>

工具提供配对、确认、恢复、可选 Git 配对合并及提示词渲染与解析，见[工具说明](../../scripts/i18n/README.zh.md)。产品生成检查与网站发布使用宿主自己的工具。模块参考文件可以同时提供两种语言，而不因此将宿主正文纳入双语维护。

## 配对约定

- **两种语言同权。** 一篇文档可以先用任一语言撰写和评审（先写中文的 Agent Note 与先写英文的一样正当），另一侧由它翻译而来。两个文件谁也不高于谁；约束它们的是二者必须说同样的话。
- **一对文档是三个同目录文件。** 英文 `foo.md`、中文 `foo.zh.md`，加一份一致性记录 `foo.i18n.yaml`，都在同一目录。不用语言目录，不用独立翻译仓库，不用中英混排的单文件。配对必须整体合并：PR（Pull Request）永远不会只带一种语言而缺其余两个文件。
- **一致性记录。**`foo.i18n.yaml` 保存两侧文件在上一次被确认「说同样的话」时各自的完整 Git blob hash：

  ```yaml
  foo.md: 3f786850e387550fdab836ed7e6dc881de23001b
  foo.zh.md: 89e6c98d92887913cadf06b2adb97f26cde4849b
  ```

  用 blob hash 而不是 commit hash，这样同一个 PR 里改动的文件也能算出记录（`git hash-object foo.md`），一致性是纯内容比较。`--write` 会先把这些快照存入本地 Git 对象库再写下记录，未提交的 worktree 内容也不例外；它还会在内容寻址的 `refs/dsh/translation-pairing/snapshots/` ref 下固定每个不同的已存 blob，使垃圾回收无法让已记录的恢复指针失效。记录的 hash 能还原任一侧上次确认时的确切文本，所以失去同步的配对是「按被改一侧的 diff 最小化地修补另一侧」，从不整篇重译。日常工作会直接完成这份修补；用户显式调用扩展工作流时，可改由 `node --import tsx scripts/i18n/gen-translation-brief.ts <pair>` 以能安全对齐的最窄粒度汇集这次更新，并由 `--apply` 在结构校验后拼接仅涉及围栏代码块的改动。两侧对齐后，`node --import tsx scripts/i18n/verify-translation-pairing.ts --write <pair>` 重新记录两个 hash；那份 YAML diff 就是「确认一致」这个动作本身，可以被评审，也正因如此，`--write` 要求点名你确认过的配对（`--write --all` 是显式的全语料形式）。

  当两个分支都包含同一配对的有效确认时，已安装的 `dsh-translation-pairing` Git 合并驱动只会在 Git 默认文本合并能分别干净合并记录所指向的英文三方 blob 与中文三方 blob，且合并后的配对仍保留必需的语言切换行和结构签名时，组合出一份新记录。中文文件必须保留指向英文的反向链接；英文文件必须保留指向中文的链接。任何合并驱动无法验证的结构都保留为普通冲突；`node --import tsx scripts/i18n/merge-translation-pairing.ts --resolve` 会对已经停止的合并执行同一套遇错即保留冲突的操作，暂存每份可安全生成的配对记录，并在还有其他配对冲突时以非零状态退出。这种合并复用 Git 对正文的三方合并，只在结果可验证时合成确认记录，避免仅按 YAML 行合并而确认错误的正文。
- **语言切换行。** 中文文件在 H1 标题后立即以 `[English](foo.md) | 中文` 链回英文；英文文件以 `English | [中文](foo.zh.md)` 互链。两侧都使用指向同目录对侧文件的相对路径。切换行不接受完整仓库 URL。生成页遵循相同约定；任何文件名都不能获得豁免。普通外部参考链接仍然允许使用。
- **结构与另一侧一一对应。** 标题深度与顺序、列表类型、有序列表起始编号、列表项数量、表格行列数、保留原样 query/fragment 后缀的语义链接目标，以及逐字节一致的代码块在配对两侧一一对应。相对文档链接的目标属于活跃双语语料时，英文侧使用其 `.md` 路径，中文侧使用其 `.zh.md` 路径。该范围内缺少对侧属于配对完整性错误，不得回退；范围外的目标保留原路径。完整保持规则见 [translation-rules.md](translation-rules.zh.md)。既有 Markdown 门禁对 `.zh.md` 文件原样生效（`verify-md-wrap`、`verify-md-links`）。

## 门禁：verify-translation-pairing

`node --import tsx scripts/i18n/verify-translation-pairing.ts`（登记到宿主文档聚合检查，文档变更在本地运行，CI 完整运行）机械地强制执行这份约定：

1. manifest 选中的每篇文档都有完整配对。发现过程涵盖仍存在的源文、译文或 sidecar，因此只删除一个文件不能让配对退出检查。
2. 任何已存在的配对产物都完整且一致：三个文件齐全、每一侧的当前 blob hash 等于记录值（改了任一侧而没重新确认配对就变红）、两侧都带语言切换行、每条普通相对文档链接都使用源文件一侧对应的目标 locale，且结构签名按序一致：标题深度、逐字节一致的代码块（信息字符串与内容）、表格行列数、列表类型、有序列表起始编号、列表项数量，以及除切换行之外保留原样 query/fragment 后缀的语义链接目标。
3. 列为 `excluded` 的文件完全没有 `.zh.md`，也没有 `.i18n.yaml`。匹配 `ignore` 的路径退出活动扫描，但不禁止保留既有三件套。宿主必须保留所属能力要求的保护；排除路径不代表允许编辑冻结正文。

`node --import tsx scripts/i18n/verify-translation-pairing.ts --list` 打印范围内每篇文档的当前配对状态（missing、out-of-sync 或 ok）。它从不失败；其中 `missing` 与 `out-of-sync` 行指出普通检查会拒绝的违规。

`node --import tsx scripts/i18n/verify-translation-pairing.ts <pair...>` 只检查被点名的配对——配对的三个文件中的任意一个（或其裸词干）都能点名它——因此更新循环几秒内就能验证自己的配对，而不必重新扫描全语料。宿主聚合检查与 CI 运行无参数的全语料形式；限定范围的绿灯在 PR 层面永远不能替代它。

这个门禁带来的实际规则是：**当一个 PR 修改了已配对文档的任一侧时，同一个 PR 在术语指导下直接一次完成对侧文件的更新，并用 `--write <pair>` 重新记录配对**。完成更新后运行宿主文档聚合检查。留下失去同步的配对的 PR 会在 CI 变红。

门禁的限制很明确：**门禁通过意味着这组文档在当前内容上的一致性得到了确认，不代表确认本身正确可靠。** 它检查记录的 hash 与 Markdown 结构；它无法判断两侧是否在说同样的话，也无法判断措辞是否准确、术语是否得当、行文是否自然；这部分约定由评审者把关，见 [translation-rules.md](translation-rules.zh.md)。重新记录了 hash 但另一侧翻得潦草的配对能通过门禁；它不得通过评审。

## 范围与排除

**范围**：[translation-pairing.manifest.json](../../scripts/i18n/translation-pairing.manifest.json) 以仓库相对 glob 声明 `include` 与 `ignore`，以带理由的精确路径或目录例外声明 `excluded`。`include` 匹配英文基准路径，译文与 sidecar 共用该范围。例如 `docs/guide/**/*.md` 仅要求该目录树配对，根 README 可以保持单语。需要不区分文件名大小写地纳入全部 README 时，使用 `**/[Rr][Ee][Aa][Dd][Mm][Ee].md`。检查、确认、简报、链接 locale 判定与合并使用同一活动范围。

目标项目生成配对文档时，应修改其所属源文件后重新生成，并分别检查生成内容的新鲜度和双语一致性。生成的一侧发生变化后，配对会保持失去同步状态，直至对侧经评审并重新记录。如果生成器负责两侧，就必须输出符合各自语言的文档链接和必需的相对语言切换行。经评审的译文中，自指的生成或维护说明必须符合该译文文件的实际维护方式；技术内容仍须忠实于源文。配对工具不提供业务文档生成器，也不执行代码示例。

**排除**（永不配对，门禁拒绝为它们建 `.zh.md` 或 `.i18n.yaml`）：

- `docs/AGENTS.md`：英文文档指令文件；根指令遵循宿主语言。
- `docs/i18n/terminology.md` 与 [style-samples.md](style-samples.md)：二者本身即为中英对照文档。
- [translation-prompt.md](translation-prompt.md)：自动翻译流水线的提示词模板；正文逐字进入模型请求，配对翻译会改变流水线行为。
- 项目特有的不配对格式必须注明理由。保留的历史三件套应放入 `ignore`，而非 `excluded`；在项目入口单独配置其必需保护。

**统一要求**：当前及今后纳入范围的每篇文档，合并时都必须构成完整的双语配对。编写前先配置范围，并将范围变更作为政策变更审查。范围外文件没有翻译义务；将已有目录树纳入范围时，必须补齐其中发现的全部配对。

## 分工

日常更新对侧文件时，负责处理的 agent 会先加载 [terminology.md](terminology.md)，再直接一次性更新；它不会调用翻译 skill（技能）、生成简报、执行单独的翻译评审轮次，也不会委派给 subagent。扩展版 [dsh-translate-docs](../../.agents/skills/dsh-translate-docs/SKILL.md) 工作流保留这些较重的机制，仅供用户显式调用。门禁负责检查配对是否完整、记录的 hash、两侧的语言切换行，以及本文列出的结构签名；翻译质量、术语和签名未涵盖的结构要求仍由评审把关。提示词约定已有可执行实现：[scripts/i18n/translation-prompt.ts](../../scripts/i18n/translation-prompt.ts) 会把仓库内置的模板（注入术语表；模板自带经人工校准的规则）渲染为英译中或中译英两个方向的提示词，并解析三段式响应；宿主聚合检查中的 `verify-translation-prompt` 会检查两个渲染方向与仓库内示例；渲染器和提示词检查均已启用，但不提供模型调用服务。

## 日常更新与审查

编辑范围内配对前，读取项目入口、本文约定、翻译规则与术语表。任一语言均可先写。除最后确认的 blob 外，还须对照当前源码与测试；基线不准确时应修正，不能照抄。同一轮仅修改对侧受影响的语义成分，保留未变的已审查措辞，并在插入或移动后重排术语首现括注。核对语义与结构后才确认；任一侧每次改动后均重新记录。

frontmatter 键及顺序、标题、空行、段落、列表、表格、代码围栏和总物理行数应一一对齐。精确行对齐是结构签名之外的审查义务。为可读性拆段时，两侧同步调整对应边界。移动文件时检查各语言导航与入站链接；移动或删除时三个文件一起处理。网站投影须保留两种语言的路由、切换行、query 与锚点，并使用宿主发布检查验证。

sidecar 拥有内容哈希与生成区域记录。不要在 README frontmatter 重复保存哈希，否则独立编辑会在同一头部行冲突。源码派生的围栏先修正所属源文件，适用时重新生成，再将修正后的代码连同注释逐字节复制到两侧文档。运行宿主提供的源码一致性检查。自动配对合并单独配置；其他能力拥有各自的历史封存保护。

例如，共用围栏中的 `// 更新这里 before returning` 应统一修正为 `// Update this before returning.`，再逐字节复制到两种语言文件。中文围栏若另行翻译该注释，即使两侧各自流畅，也违反代码块约定。
