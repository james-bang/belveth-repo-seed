---
description: "统一共享 i18n 材料，按实际消费关系定义各 Skill、Agent 与工具的读取契约。"
---

# 共享 i18n 材料与 Skills 消费关系优化方案

[English](2026-11-11-i18n-resource-ownership.md) | 中文

## 摘要

将现有九个 i18n 材料文件统一归入 assets/references/i18n，包含术语及 translation-prompt.md；宿主接入后位于 .agents/references/i18n。Agent 与工具通过同一配置选择同一份宿主文件，各 Skill 明确何时读哪些材料。模板兼有共享参考与可执行渲染契约用途，不迁入 src。

- 日期：2026-11-11。
- 状态：implemented。0～5 批按 PDCA、独立 Fresh Review 及范围提交执行，未过滤完整验收八项全部通过。
- Git 基线：`c4826e74ed0762c4bb8a3f0d870b3e596ff49d30`。
- 工作树基线：设计开始时已有 111 个变更路径，含可选文档套件退役及提案；范围暂存将其余 102 个路径保留为未提交工作。
- 决定归属：[i18n 资源归属决定](../../.agents/notes/implemented/architecture/2026-11-11-i18n-resource-ownership.zh.md)。

## 目录

- [用户结果与范围](#outcome)
- [已核实的当前消费方](#current)
- [归属与目标目录](#ownership)
- [各 Skill 如何读取](#skills)
- [读取与调用规则](#reading)
- [配置与实际输入](#configuration)
- [工具如何消费](#tools)
- [交付、链接与语言范围](#delivery)
- [迁移与生命周期](#migration)
- [上游吸收决定](#upstream)
- [分批实施](#batches)
- [验收与限制](#acceptance)
- [取舍与审阅决定](#review)

<a id="outcome"></a>

## 用户结果与范围

新用户沿项目入口即可找到共享 i18n 材料，无需定位安装包源码或隐式启用仅显式调用的流程。单语项目可保留共享方法而不承担翻译义务；双语项目只维护配置选定的内容范围；定制项目保留自己选定的术语及模板，Agent 与工具使用同一份实际字节。

本设计整理现有材料并明确消费方，保留当前 foundation 领域、Wiki/Notes 模块、命令名称、整文件配对记录、快照及合并协议。不新增日常 i18n Skill、自动模型服务、模块重复开关或单独 assets/i18n 目录，不恢复已退役的可选文档套件。

<a id="current"></a>

## 已核实的当前消费方

上游依据为 `fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159`。已检查其当前受版本控制文件及调用方；历史用途依据 Git 记录，未重演历史模型请求。[既有 NOTICE](../../packages/repo-seed/licenses/DSH-NOTICE.txt)继续拥有来源署名。

| 消费方 | 当前证据 | 对设计的约束 |
|---|---|---|
| 上游扩展翻译 Skill | 整篇翻译要求先读列出的来源，包含[模板](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/.agents/skills/dsh-translate-docs/SKILL.md)，同时注明 Agent 不渲染它 | 同时保留明确的 Agent 阅读入口与程序消费入口 |
| 上游说明及历史决定 | [配对约定](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/docs/i18n/README.md)链接模板，[冻结的协议决定](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/.agents/notes/archived/process/2026-07-23-translation-prompt-v4-contract.md)解释校准及兼容 | 共享参考归属需要覆盖多个读者 |
| 上游检查器及测试 | [检查器](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/scripts/verify-translation-prompt.ts)读取文件，doc-sync 执行它，测试覆盖渲染及预录响应 | 模板是持续受检查的输入，不是无人引用文件 |
| Repo Seed 工具 | [brief](../../packages/repo-seed/src/foundation/i18n/gen-translation-brief.ts)选择术语，[check-prompt](../../packages/repo-seed/src/foundation/i18n/verify-translation-prompt.ts)读取选定术语及模板，[解析器](../../packages/repo-seed/src/foundation/i18n/translation-pairing.ts)支持 terminology 和可选 prompt | Agent 与工具共用配置中的精确宿主路径 |
| Repo Seed Agent 流程 | [已采用 Skill 源文件](../../packages/repo-seed/assets/skills/dsh-translate-docs/SKILL.md)同样将模板列入整篇翻译来源 | 修复该阅读入口，保留显式调用边界 |

上游历史提交记录六篇 cookbook（[3d0ad3db3e](https://github.com/deepseek-ai/deepseek-harness/commit/3d0ad3db3e4002c565f7d592a152429e306843f7)）、五篇核心文档（[ec47f2e40f](https://github.com/deepseek-ai/deepseek-harness/commit/ec47f2e40fdfbff3809ad1db874f9d5df9db33c4)）及 146 组 RFC 配对（[2565133af3](https://github.com/deepseek-ai/deepseek-harness/commit/2565133af3840bfe6dae4b7284eb796718d02171)）由进仓流水线产出。当前检查到的仓库保留渲染/检查/测试消费方，未发现持续维护的模型调用翻译入口。这些事实应分别表述，都不能据此说模板未被使用。

<a id="ownership"></a>

## 归属与目标目录

资产树维护共享材料源文件，宿主树维护采用副本及有意定制；Skills 维护任务流程，foundation/i18n 维护可执行行为。同一个文件可以同时被 Agent 与解析器读取，不需要在同一宿主维护两份输入或两套归属。

```text
packages/repo-seed/
├─ assets/
│  ├─ skills/
│  │  └─ existing Skills
│  └─ references/
│     ├─ documentation-standard.{md,zh.md,i18n.yaml}
│     ├─ okf.md
│     └─ i18n/
│        ├─ maintenance.{md,zh.md,i18n.yaml}
│        ├─ translation-rules.{md,zh.md,i18n.yaml}
│        ├─ terminology.md
│        ├─ translation-prompt.md
│        └─ style-samples.md
└─ src/foundation/i18n/
   ├─ translation-prompt.ts
   ├─ verify-translation-prompt.ts
   └─ existing operations, README, merge setup and checked examples
```

原 i18n README 三件套改名为 maintenance，避免被宿主全局 README 配对规则意外选中。两个三件套加三个单文件，完整承接现有九个文件；更新消费方后撤下旧 assets/docs/i18n。模板与术语 Markdown 均不迁入 src，也不建立仅供包内使用的默认值目录。

宿主安装后在 .agents/references/i18n 获得九个文件。项目专有文件可保留在任意合法的配置路径，.agents/i18n 只是建议位置。正文 sidecar 继续随实际文档；现有源码 README、合并说明及正式检查依赖的样例保留当前用途，本设计不搬迁它们。

<a id="skills"></a>

## 各 Skill 如何读取

下表读取契约已落实到源与采用 Skill。先确定项目范围与实际输入；maintenance 和 translation-rules 读取适用语言版本，术语与模板始终指后文定义的精确选定文件；style-samples 是共享双语校准材料。

| 入口或 Skill | 何时触发 | 读取什么 | 不隐含什么 |
|---|---|---|---|
| 项目 AGENTS 与共享文档标准 | 项目对目标内容采用 i18n | 统一配置及直接的 maintenance 入口 | 不复制完整流程，不自动调用扩展 Skill |
| dsh-doc | 新建/修改/移动范围内双语内容 | maintenance、translation-rules、选定术语；新配对或语体不确定时读 style-samples | 日常不加载模板、不生成简报、不委派翻译 |
| dsh-prose-standard | 审查/修改双语文字 | 适用维护约定、translation-rules、选定术语；判断语体时读 style-samples | 不默认加载机器模板，不编排翻译 |
| dsh-trim-cot-leakage | 清理范围内文字 | 既有文字规范；双语修改影响含义或术语时查 translation-rules/术语 | 不因文件是 Markdown 就加载模板 |
| dsh-translate-docs：更新 | 用户显式调用该 Skill 更新已有配对 | 优先读生成简报，内联规则/上下文无法决断时才定点查共享参考 | 不为每次小改重载全套规范或模板 |
| dsh-translate-docs：整篇 | 显式调用进入新配对或整篇协调 | 翻译前读 maintenance、translation-rules、选定术语、选定 translation-prompt 及 style-samples | 阅读模板不等于渲染，不将其注入当前系统提示词，不要求文档带 XML 外壳 |
| dsh-code-review | 审查双语改动或模板/渲染行为改动 | 相关共享约定、规则及选定术语；输入/消费方改变时读选定模板和执行契约 | 不自动翻译，不调用扩展 Skill |
| dsh-find-simplifications | 评估 i18n 材料/消费方或修改双语文字 | 范围内真实源码及消费方、适用规则/术语；模板去留或行为在范围内时才读模板 | 不凭推断无人使用就删除，不全量预载语料 |
| dsh-archive-agent-notes | 适用的 Notes 语言/生命周期工作 | 先读 Notes 归属规则，活动双语工作再读维护约定/规则/术语 | 不默认读模板，不翻译或修复冻结 Notes 内链接 |
| dsh-pre-push-checks | 为待提交/推送差异选择检查 | 项目真实命令及受影响消费方，模板/术语或渲染/检查行为改变时选择提示词检查 | 不启动翻译、不全量重读参考、不自动确认 |

这些条件不阻止 Skill 阅读本身就是显式审查/编辑对象的文件，而是避免无条件加载上下文。其他 Skill 不得因翻译需求推断调用 dsh-translate-docs；保留 disable-model-invocation: true、user-invocable: true 及本地 OpenAI allow_implicit_invocation: false。

<a id="reading"></a>

## 读取与调用规则

1. 先读项目入口及统一配置，确定采用状态、内容范围、实际命令及受保护历史；范围外内容不增加翻译义务。
2. 通过相对链接直接进入共享 maintenance。从 `.agents/skills/<name>/SKILL.md` 出发，默认链接为 ../../references/i18n/maintenance.md，源资产与宿主副本保持同一关系。
3. 按后文配置规则选择术语/模板。静态默认链接只是导航，不能据此忽略显式输入路径；委派工作接收已解析路径或简报中的相关内容，不自行猜另一份默认值。
4. 只读取该任务所需材料。完整简报继续作为更新翻译者的工作集，无法判断的术语或整篇升级才沿明确入口读取共享参考。
5. 审查语义与结构后才确认点名配对，再运行项目检查。存在读取入口或哈希通过，不能证明模型实际读懂材料。

普通工作继续由当前 Agent 一次完成维护，包括普通新配对，并在确认前核对语义/结构；不因采用 i18n 就生成简报、委派翻译、执行扩展复审或渲染机器模板。用户可以单独显式要求 CLI 简报而不调用扩展 Skill。显式调用扩展流程时，保留其既有委派及复审要求。

对扩展整篇任务，模板与规则并列提供校准/协议参考。源意、受保护结构及选定术语必须保留；机器响应外壳属于渲染/解析契约，实际文档只保存最终 Markdown。读取共享参考不会激活 Skill、调用模型服务或授权修改冻结记录。

<a id="configuration"></a>

## 配置与实际输入

运行配置仍只有 .agents/repo-seed-config.yml，保留既有 checks 选择，各模块共用一个 i18n 内容范围。使用已交付默认材料时，无需配置术语/模板路径：

```yaml
i18n:
  include: ["docs/**/*.md"]
  ignore: []
  excluded: []
```

可选 terminology 与 prompt 覆盖写入同一分区：

```yaml
  terminology: .agents/i18n/terminology.md
  prompt: .agents/i18n/translation-prompt.md
```

| 输入 | 未显式配置 | 显式配置 |
|---|---|---|
| 术语 | `<project>/.agents/references/i18n/terminology.md` | i18n.terminology 指定的精确项目相对文件 |
| 模板 | `<project>/.agents/references/i18n/translation-prompt.md` | i18n.prompt 指定的精确项目相对文件 |

Agent 与工具遵循同一选择，不让 Agent 读宿主副本而 CLI 偷读另一份包默认值。显式文件完整替换对应默认文件，不隐式合并术语或叠加配置。宿主仍可原位定制已采用默认文件，不能覆盖这些改动；希望区分项目政策与包材料时，建议使用独立定制路径。

只读输入按[共享归属设计](2026-11-12-shared-assets-ownership.zh.md)细化为逻辑路径及实际路径均限制在项目内。已提供的坏配置失败；空路径、绝对路径、越界、项目外/悬空/循环符号链接及选定文件缺失/不可读均失败，不回退。允许项目内只读别名，配置与资源写入仍保持严格。brief 不读取提示词正文，也不要求其文件存在；check/confirm/merge 不读取二者正文。仅当内容范围会覆盖不应配对的定制输入时，才按精确路径豁免。

check-prompt 仍可独立校验契约，执行它不代表采用 i18n。没有 i18n 分区时，可校验显式项目根下的默认参考文件，缺文件明确报错；校验包源材料时，在按安装路径组装的临时宿主中执行，参考文件查找遵循实际交付路径。不探测 node_modules、其他安装版本或旧 docs/i18n，保留宿主其他配置及注释。

<a id="tools"></a>

## 工具如何消费

| 工具或 API | 目标消费方式 |
|---|---|
| i18n check / confirm / merge | 现有范围、正文、记录及 Git 输入，不读取模板或术语正文 |
| i18n brief | 保留既有 i18n 接入要求及确认基线上下文，读取选定术语，输出相关行及既有规则摘要 |
| i18n check-prompt / --snapshot | 读取选定模板与选定术语，继续使用包内固定样例/预录响应进行契约及快照检查 |
| translation-prompt.ts | 接收调用方传入文本，提取指定模板围栏，替换三个占位符，组装消息及解析响应 |
| 现有测试及验收 | 验证默认/显式选择、协议失败、交付路径及快照，不调用模型服务 |

在现有 i18n 领域复用小型输入选择逻辑及 foundation/workspace 配置代码；固定检查样例仍使用既有明确包根。不新增资源注册表、包发现层、CLI 资源导出命令或模型客户端，诊断/结果路径应报告实际读取文件。

保留模板正文围栏、占位符、三段响应协议、默认术语及默认 golden 请求/响应字节。外围解释链接随归属调整，机器模板内示例路径不能批量替换。显式定制使用独立有效用例验证，不能刷新默认 golden 来取得通过。

<a id="delivery"></a>

## 交付、链接与语言范围

现有[材料读取器](../../packages/repo-seed/src/foundation/adoption/materials.ts)遍历 assets/references、assets/skills 并读取 assets/repo-seed-config.yml，九个参考文件复用共享交付树。init 将其与共享 Skills、所选模块材料一起交付，停止创建宿主 docs/i18n，不默认创建定制目录；保留已有文件保护，init 不成为升级命令或自动宿主 AGENTS 编辑器。

同批更新源文件及采用副本的相对链接，覆盖 Skill 默认入口、maintenance 导航、模板说明、工具 README 和活动入站链接。默认输入均交付到宿主，无需为仅包内存在的 i18n 文件新增链接分流；指向执行源码的链接仍按既有安装包适配，并用真实安装验证。保留语言、query/fragment 及源码 offset 语义，适配 sidecar 对应适配后的字节。

共享参考纳入普通 Markdown/链接检查，但不将全部参考纳入宿主默认双语范围。包维护者负责两个共享三件套的译文，本仓库通过源范围只配对实际资源源文件一次，根共享目录别名读取同一批文件；terminology、translation-prompt、style-samples 继续作为单文件格式豁免。删除失效的 docs/i18n 豁免及旧交付分支；宿主若主动扩大范围，应声明自己的精确例外。

单语宿主会得到九个方法/参考文件，但不增加翻译义务。对任一交付文件的宿主修改都属于更新时需要审查的定制；退出 i18n 后共享规则继续可用，不能把参考目录当作可选检查器独占的资源。

<a id="migration"></a>

## 迁移与生命周期

默认路径变更时，同批在既有 CLI README 给出迁移说明，写明受影响用户、精确前后输入路径、必要配置、有序操作及可观察检查。项目有意保留旧文件时，可以继续显式配置旧路径，无需永久隐式兼容探测。

1. 记录真实旧包/tarball、未提交文件/暂存区、配置、九个旧材料、已采用 Skills、活动入站链接、配对状态、Git 注册及快照 refs；与该版本适配后的交付字节比较，来源不明保留。
2. 审查新的九文件参考交付及选定 Skill 更新，将未改旧材料移到对应新位置，README 三件套映射到 maintenance；修复链接及适配 sidecar，已有定制目标不能覆盖。
3. 定制术语/模板可原位保留并显式配置，也可移至宿主选定新路径；Agent、brief 和 check-prompt 绑定相同输入。定制规范按语义合并，保留无关 YAML 字段/注释及业务范围。
4. 显式更新宿主入口，仅确认受影响且已审查的配对。保留业务正文、Notes、对应 sidecar、Git 对象/refs、driver 注册及冻结历史；只移除已承接消费方/定制的精确旧交付文件，保留 docs/i18n 下无关内容。
5. 演练默认/定制维护、扩展流程读取入口、提示词检查、错误场景、中断合并及退出/再接入。失败时只恢复本次改动，尚未迁移宿主保留原可用组合。

退出 i18n 只按既有恢复规则移除其选定检查/范围及采用拥有的 Git 注册，保留共享参考、有意定制、保留正文和恢复数据；Notes 语言转换及冻结保护仍独立约束。重新接入时，在任何确认前先对照可恢复的确认正文检查保留配对，不能以全量重录替代审查。

<a id="upstream"></a>

## 上游吸收决定

| 上游变化或本地适配 | 决定 | 边界 |
|---|---|---|
| 翻译仅显式调用及模板参考入口 | 保留 | 保留两个调用开关/本地 OpenAI 政策，整篇流程改读选定共享模板 |
| 英文 UI sentence case | 选择性吸收 | 只吸收通用 UI 文案规则，尊重专有名词及宿主明确规范，不依赖 DSH UI 接口/检查 |
| 升级指南方法 | 并入 dsh-doc | 同批说明受影响用户/前后行为/迁移/验证，不新增 Skill、固定 kind/版本树或 500 字词门禁 |
| DSH 持久化模板 | 不引入 | 不增加 Session/存储/发布重建要求 |
| 会话残留清理措辞 | 保留现有方法 | 不单独清扫措辞或现代化历史链接 |
| 已实施机械 Notes 直接删除 | 暂缓政策吸收 | 保留现有保留/归档、单语支持及冻结保护 |
| 按章节记录配对哈希 | 暂缓协议迁移 | 保留整文件 Git blob SHA-1、快照及当前简报/恢复/合并行为 |

已实施决定记录精确上游版本、选定 UI 大小写/迁移方法、适配和真实检查；既有署名及许可保持原样。资产源文件继续作为维护源，根采用副本保留有意链接适配。

<a id="batches"></a>

## 分批实施

0～5 批实施及对应范围提交已经授权。已有可选套件退役与本设计分别保持可独立审查，不把当前全部未提交路径混入资源提交。每批按 PDCA 定义范围、行为及有效正负例，再对最终 diff/调用方进行独立 Fresh Review，修复重验后只提交点名范围。

| 批次 | 范围 | 必须取得的证据 |
|---|---|---|
| 0：基线 | 实际提交、未提交字节/暂存区、旧 tarball、定制、消费方、许可、封存及 refs | 可复现的保留/场景清单，忽略态证据不制造空提交 |
| 1：通用写作方法 | 选定 UI 大小写/迁移方法及真实来源记录，源/采用 Skill 同步 | 文档与调用元数据检查，不新增 Skill 或改变调用政策 |
| 2：统一输入选择 | 共用术语/模板选择及可选 prompt 字段，先保留旧默认路径，更新适用读取规则及选择说明 | Agent/工具选择一致、定制成功、相关非法输入失败、brief 不读无关模板、默认 golden 字节不变 |
| 3：共享材料归位 | 九文件搬迁与默认路径同批切换，同步 Skill/入口链接、采用副本、init、范围/豁免、诊断及 CLI 迁移说明 | 源码/bundle/tarball 链接、适配 sidecar、声明的读取矩阵与元数据；无旧活动默认或新增宿主翻译义务 |
| 4：迁移与生命周期 | 旧默认/定制/未知输入、宿主入口、中断合并、退出/再接入及恢复 | 保留全部基线场景身份、正文/配置、Git 注册/refs 及封存历史，退出保留共享参考 |
| 5：完整验收 | 当前说明与真实决定状态收尾，撤下空旧资产目录和失效分支 | 未过滤 test:all、真实安装包、许可/封存/refs 及明确剩余限制 |

设计提交为 aab73a0，第 1～4 批依次为 859e411、8b64b7e、318a761、802af7d；第 0 批保留忽略态基线证据，不制造空提交。第 5 批未过滤完整验收通过，保留全部 12 个接入及 66 个生命周期身份；已实施决定记录安装包哈希与验证限制。

受影响的现有案例及说明在所属批次修复，不留下破损中间提交等待第 4 批收拾。文档变更运行 test:docs 及差异检查；工具批次增加 lint、test:tools 及适用 package/workspace/adoption/Notes 验收，最终运行未过滤聚合。保留当前 12 个接入身份与 66 个生命周期身份，实施前刷新实际基线，不按新目录删除覆盖。

<a id="acceptance"></a>

## 验收与限制

| 关注点 | 可观察验收 |
|---|---|
| 阅读入口 | 各适用 Skill 直接链接独立参考，整篇翻译明确读模板，简报更新不要求全量语料 |
| 调用边界 | frontmatter 两个开关及本地 OpenAI 政策保留，读取参考不串联手动 Skill |
| 默认输入 | 新接入宿主只有一份选定术语/模板，Agent 指令与 CLI 解析相同路径，包材料检查使用组装后的宿主路径 |
| 定制输入 | 用独有术语/模板标记证明实际消费配置文件，未选默认副本不影响输出，输入缺失失败 |
| 提示词行为 | 默认渲染请求/预录响应逐字节不变，定制另设用例，不增加模型调用 |
| 交付/范围 | 九文件、适配 sidecar/链接通过真实打包及嵌套根验证，单语项目不增加内容配对义务 |
| 历史/生命周期 | 整文件记录、快照及合并失败保留覆盖，冻结正文/出站链接、署名、无关工作及暂存区保留 |

静态链接及调用元数据证明声明路径与政策，不证明真实模型已经阅读或遵守；机械检查不证明翻译忠实度。实际检查、安装包迁移证据及完整验收状态记录在已实施决定中；真实 Agent 执行、在线模型请求、远端 CI、发布及未测平台不在这些证据之内。

<a id="review"></a>

## 取舍与审阅决定

共享交付为 Agent 提供可直接发现的路径，并让工具读取相同宿主输入，代价是九个交付参考文件及更新审查。文件格式或机器消费方本身不构成单独运行目录的理由；将模板放在 src 或仅包内默认目录，会给既有 Agent 阅读入口增加包路径发现；双处复制则产生竞争版本。

已实施决定为：九文件统一共享参考归属；按任务规定 Skill 读取而不新增 Skill；宿主相对默认输入加显式 terminology/prompt 覆盖；保留模板/渲染检查及协议；只吸收上游通用 UI 大小写/迁移方法。实施及范围提交按 0～5 批执行，本次迁移不要求真实 Agent/模型服务执行。

归属记录已转为 implemented；本决定在 [Foundation 边界](../../.agents/notes/implemented/architecture/2026-11-11-foundation-domain-boundaries.zh.md)内细化材料位置及输入选择。另行保留的可选文档退役及[Notes/i18n 独立性](../../.agents/notes/implemented/process/2026-09-22-notes-i18n-decoupling.zh.md)保留各自范围和理由；没有完全替代或归档旧 Note，冻结记录保持原样。

## 开发备注

无。
