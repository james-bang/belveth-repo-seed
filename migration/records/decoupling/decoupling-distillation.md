# DSH 去耦逐项蒸馏

本记录对应变更 D01 与[已验收设计](../../designs/completed/2026_09_16-02-DSH业务去耦与通用方法打磨设计.md)。适配前 seed 基线为 `3f0b351`，业务调研基线为 `0c20819`。前三批完整原文仍对应 `c291e7961a515f6d7af9304e7fd1d257929aef26`；SCHEMA 调研来源 `27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb` 保持独立。既有原文、快照和历史验收没有改写。

[逐文件清单](../../files.json)保留每个目标的 original、原文哈希、目标哈希、精确补丁与 changeHistory。下表补充原要求、目标归属、理由、能力影响与验证方法；代码测试和接入命令的最终实际结果以[本次验收](decoupling-acceptance.md)为准。分领域审查和运行测试分别列明，文字审查不代表真实业务或远端执行。

## 活动文档

| 项 | 原要求/定位 | 新内容 | 理由/能力影响 | 验证 |
|---|---|---|---|---|
| D01 | docs/AGENTS.md 开头依赖 doc-tiers upstream Note | 就近解释一事实一归属、常驻规则链接细节 | 活动规则自包含，原理保留 | docs 来源路径扫描无命中 |
| D02 | docs/AGENTS.md Model Experience 与 Session-format authority | README 保留消费者可见行为，模型行为仅适用时；版本事实链接目标项目权威 | 移除产品章节/版本源，保留消费者契约与避免版本漂移 | 逐条 diff 语义核对 |
| D03 | docs/AGENTS.md Cordis seam 与具体措辞 Note | 使用目标项目定义术语，明确行为主体与事实 | 删除专属架构定义，保留精确表述规则 | 逐条 diff 语义核对 |
| D04 | docs/AGENTS.md Notes 默认归属/其他 DSH budgets | 明确 Notes 可选，未采用则用项目既有决策归属；预算仅列已启用两项 | 不隐式引入 Notes 或上游预算 | verify-doc-budgets 通过 |
| D05 | i18n README 双语链接 DSH URL 及生成页豁免 | 一律相对对侧链接，无文件名豁免；普通外链允许 | 明确能力收缩，仓库内导航保留 | 与工具 agent 协调；运行测试由主 agent 汇总 |
| D06 | i18n README 上游合并 Note 权威 | 本地解释 Git 三方合并/结构确认/不可验证保留冲突与避免 YAML 错确认的理由 | 合并与恢复协议未削弱，不依赖来源快照 | 保留 blob pin refs、确认、恢复与 scoped/corpus 契约 |
| D07 | i18n README python 专属根、Cordis/approval 排除 | 活动 docs/Notes 与 README 范围；真实排除清单 | 去除产品扫描/排除特例，工具最终范围需主 agent 对照 | 静态审查 |
| D08 | i18n README DSH 代码门禁/生成规则 | 生成器由项目负责，生成源先改、独立新鲜度与配对、双侧生成正确 locale/switcher、译文维护声明真实 | 不冒充代码编译功能；保留通用生成维护方法 | 语义审查 |
| D09 | terminology 产品词与 SDK/package/config key 产品定义 | 删除 Cordis/Round/seam/Service Provider/Typert/capability seam/configurable-provider/feature requirement/setup card 等专属定义；通用词恢复目标项目中性含义 | 公共提示词不携带 DSH 业务架构，通用术语协议保留 | prompt 双方向渲染通过；快照待统一刷新 |
| D10 | style-samples DSH 架构/事故/100%覆盖/无限 API 测试 | 独立 hypothetical worker/调度插件案例；阈值从项目配置读；真实服务有凭据验证与无凭据报告边界 | 保留依赖反转、接口归属、完全停稳、异步状态、真实入口测试、mock 限制；不将 DSH 政策当默认 | 语义核对，七种文体保留；不声称模拟 API 是真实项目实现 |
| D11 | translation-prompt 前言声称无渲染器、固定五组 DSH few-shot | 正确描述 renderTranslationRequest examples 显式输入、方向和 basename 校验、无自动读取/删减、无模型调用 | 文档符合现有实现；三占位符/全篇/三 XML/转义/后处理保持完整 | node --experimental-strip-types scripts/i18n/verify-translation-prompt.ts 通过 |
| D12 | prompt seam 与 DEEPSEEK_API_KEY 案例 | mock 术语保护与 SERVICE_API_KEY 注释原样案例；软件开发通用定位 | 保留教学对比，改变可见 prompt，需快照/工具测试 | 渲染及 XML example/round-trip 两向检查通过；无模型质量实验 |

## 写作方法

| ID | Original requirement | New owner / treatment | Reason and capability effect | Validation |
|---|---|---|---|---|
| W01 | dsh-doc main workflow names DSH and imports Session example as format authority | Same SKILL plus references/review.md neutral hypothetical audit-log example | All reader outcome, depth, evidence, bilateral structure, ownership and review steps retained; no need to read source snapshots | Link review; semantic compare classification, exact operation execution, unavailable-key owner, baseline, pair confirmation |
| W02 | Classify package by dsh.bundle.patch / Cordis apply or default export; invoke dsh plugin / cordis.yml | Main fact-check procedure, metadata reference, review reference | Read actual manifest, entry, loader and calls; distinguish dependency install from activation; retain library vs loaded component vs configuration collection distinctions without product commands | Neutral library/template inspection; host must execute its own actual entry path |
| W03 | Four templates impose exact package kinds and dedicated Summary / Model Experience / limitations gates | Same 4 template paths, rewritten as optional usable shapes | Preserve group-map direct-child ownership; library return/failure/ownership/timing; component config/defaults/setup; collection install/activation/removal/override/platform/conflict semantics. Remove unimplemented automatic classification, product headings, numeric 100-word gate, and allowlist requirements; existing format governs metadata | Review each template against original; doc links and wrap; no runtime gate claim remains |
| W04 | DSH docs/learn/cordis, user/developer/scratch target tree | structure-hierarchy.md | Selected module ownership and actual navigation govern placement; atomic moves, public aliases when applicable, independently searchable rules, optional expiring scratch retain their conditions | Review canonical module links and no imposed empty tree |
| W05 | DSH website DocsPage/pairedPages/mirroredPages fields, projector, VitePress paths and docs:* commands | website-sync.md and main website branch | Complete generic website method conditional on an existing site: actual mapping/schema, explicit publication scope, canonical content, derivatives, source aliases vs redirects, locale fallback, published/unpublished/missing targets, assets, anchors, preview watch/restart and deployment authorization. No website implementation imported | Review remains independently comprehensible; target commands explicitly discovered rather than claimed present |
| W06 | Prose READMEs Follow upstream adding-a-package; UI typed dictionaries / Cordis-free props / verify-client-ui-i18n | prose SKILL and local consumer review | Full consumer contract and owned visible text retained; localization interfaces and commands verified in target; model/user text still needs runnable behavior evidence or deferral | Propositions review; zero upstream links |
| W07 | Prose examples assume model request pre-step, ctx.shell, gate terms | examples.md | Independent request-context validation ordering, unrestricted executor privilege and authorization-before-write examples retain actors, timings, implications; local decision-owner links described without fabricated paths | Clause comparison; examples are illustrations, no implementation claims |
| W08 | Leakage skill relies on committed-artifact-citations snapshot and verify-type-equiv | Same SKILL, examples, recall batteries | HEAD-resolvability rationale inline; source-derived fences updated from owner with real target checker if present; preserves all 8 taxonomy classes and keep/overcorrection cases; archive/vendor exclusions unchanged | Distilled examples retain obligations/hypothetical/measured provenance; probes remain semantic recall tools, not false zero-hit proof |
| W09 | Trim examples cite upstream web-input Note and historical purge as target context | examples.md / recall-batteries.md | Standalone corrected clause and only real committed owner links; remove purge-date/history assumption; keep positive/near-miss calibration and sanctioned evidence quotations | No migration/upstream links or DSH identity prerequisites |
| W10 | Extended translation cites upstream benchmark and generated English switcher exemption | translate SKILL | Independent minimal-update rationale; generated pages must satisfy same switcher contract via generator; all explicit-invocation, delegation, briefing granularity, mechanical-only apply, whole-doc escalation, minimal diff and semantic verification obligations retained | Metadata file unchanged, user-only invocation intact; generated-switcher rule aligns planned tool behavior |
| W11 | dsh-doc current-state rule says no compatibility/migration text outside Dev Note | main voice rule | Clarifies current supported migration procedures/compatibility obligations stay where needed, repo change stories go to decision/postmortem owners; prevents removal of live obligations | Proposition-preservation review |

## 开发方法

| 项 | 原要求及来源 | 新归属／处理 | 理由与能力变化 | 验证建议／实际结果 |
|---|---|---|---|---|
| DEV01 | 三文件 Seed applicability 引用 migration/adoption 和 migration/upstream 作为完整方法；DSH 产品分支仅总括免责 | 每个 Project context 指向当前项目规则与真实配置；正文去掉产品假设；不再依赖 migration | 目标项目无需携带来源；通用方法就地完整，非只删链接 | 实际 3 文件扫描无 migration/；20 个本地 Markdown 目标路径均存在；最终无快照接入由主流程验证 |
| DEV02 | code-review Sources of truth：packages/AGENTS、defensive-patterns、ci-test-reliability、quality-gates 与上游 i18n | 当前 AGENTS／源代码／CI；活动 translation-rules 与 terminology；Lifecycle and test reliability 蒸馏完整风险方法 | 原有来源权威转成当前事实；生命周期、同步、独立结果、动态入口、真实失败等保留 | 人工逐段对照两个来源全文（defensive-patterns 与 ci-test-reliability）；最终语义审查 |
| DEV03 | code-review Blocking 3–5：spine/seam、type-equiv、./invariant 及 Cordis 生命周期 | 公共声明对照所属参考；按实际生成/等价工具；资源 acquisition→release；独立观察才有运行一致性价值 | 删除产品命名与强制伴生文件，不削弱真实接口、清理和独立关系要求 | 人工确认无效 checker 清理 wiring，保留 meaningful relationship；动态入口必须真正加载 |
| DEV04 | code-review Blocking 7：typed locale dictionary、t、JSX、verify-client-ui-i18n | 有国际化产品按真实 locale 归属及受影响语言行为验证；保留 accessibility/placeholders/defaults/data tokens | 不强制具体框架；不能直接删除 UI 验证方法 | 对照字段列表完整；最终采用者任务审查 |
| DEV05 | code-review manual Loader named export、Session/HMR | 真实 CLI/dynamic loader/worker/protocol/subprocess；持久状态晚挂接/支持的 reload 重建 | 删除产品导出形式；保留直接构造无法验证包装、配置发现的条件与后果 | 文档审查：真实入口及正确失败仍明确 |
| DEV06 | pre-push 假定 pre-commit fixer 与 pre-push typecheck 已安装；CI exhaustive | Project context、Select evidence、Push procedure 核实安装、覆盖版本、实际执行；不重复有效证据，hook 修改后重验失效证据 | 无虚构保障；已声明未执行 hook 不算通过 | 文档审查；无固定 hook 能力叙述 |
| DEV07 | pre-push Vitest paths/100%/Remote any/test proxy/Session naming/profile lanes | 风险分类保留类型、生成声明、mock 隔离、持久回放与 unit snapshot 区分、组成配置、构建入口、外部服务；命令阈值来自当前配置 | 保留选择逻辑与明确外部环境缺口；移除固定 DSH 测试目录和运行语言 | 文档审查：测试选择 vs source coverage、动态漏检、禁止空测试/降阈值均保留 |
| DEV08 | pre-push gh stack 的 lease 保证、origin tracking ref、GitHub 无 CI 单因果 | 精确 observed OID lease 保留；stack 工具先核实保护与组合发布语义；用实际 remote branch 查询；缺 CI 查冲突、trigger/filter/permission | 不假定扩展工具存在或某一故障唯一原因；同步后逐层验证、未通过不 merge 保留 | 未执行 push/remote；方法静态核对，不声称远端验收 |
| DEV09 | find-simplifications 默认 pre-release、双 LLM adapters、JSONL/session seam 保护、上游 note 例子 | Project context 核实兼容/发布事实，保留真实已记录架构理由与外部消费者；保护区内 unused method 可独立审视 | 不把 DSH 架构保护区强加目标；也不把未见本地消费者当成可删除证明 | 人工对照保留证据推翻设计要求与边界内精简区分 |
| DEV10 | find-simplifications runtime corpus 固定 packages/examples/Cordis；依赖政策为上游 note | 真实 build/runtime/config/export/dynamic entry 定义生产范围；依赖方法包含残余语义、维护/许可/安全/传递成本/版本/平台/net deletion | 通用消费者证明完整；不默认 npm/Node；依赖变更按当前项目政策 | 人工审查；无固定目录匹配 |
| DEV11 | find-simplifications origin/master sibling diff | 核实真实 PR base/branch point/stack parent 并 fetch，比较 merge-base | 保留独立贡献审查，适用于非 master 和 stacked PR | 静态文字验证；未操作用户分支 |
| DEV12 | 三文件 Notes 条件化但正文有隐式必须 Notes | 项目已有决定归属优先；未采用 Notes 不读取/创建/检查；Notes 专属段落明确条件，现行模板优先 | Notes 可选；完整替代必须转移 rationale/alternatives/consequences/evidence/gaps、修复引用、triplet 删除、partial 保留；归档冻结原样保留 | 最终 no-Notes 接入验证由主流程；本次审查替代方法未删 |

## Notes 与历史边界

| 原要求／来源 | 调整与理由 | 保留能力与影响 | 验证 |
|---|---|---|---|
| scripts/notes/verify-agent-note-classification.ts 禁止 docs/rfc 与 docs/rfcs | 删除仓库外部目录禁令；Notes 检查只约束 .agents/notes 自己的树 | 已有项目 RFC 可共存，封闭生命周期、分类、文件名、深度以及根 INDEX 限制保持 | 4例独立临时仓库检查包含 RFC共存通过 + 非法Notes分类失败；对应固定到 acceptance.ts |
| verify-agent-note-format.ts 的 FORMAT_ADOPTED=2026-07-05 与 GRANDFATHER | 删除日期和历史注释豁免；任意日期都必须有 Alternatives considered | 明确收缩 DSH旧记录特权，不制造 seed 替代日期；真实历史可留在原 ADR/RFC，不编造替代方案 | 2020日期完整格式通过；旧注释替代必需章节被拒绝；固定到 acceptance.ts |
| verify-agent-note-format.ts LEGACY_MARKERS 两个 DSH债务标记 | 删除历史字串禁令，README无当前此项契约 | 当前完整格式仍约束；不因记录引用旧字串就拒绝 | acceptance 新增完整记录引用标记通过；整体类型检查通过，完整 acceptance 留待整合 |
| .agents/notes/README.md 与 zh.md 三处 upstream权威链接 | 就近内联无索引、统一格式、冻结档案的理由和必要替代方案 | 保留根索引禁令、定制技术章节自由、完整格式、生命周期和冻结边界；宿主阅读不需快照 | 人工双语语义核对；章节/段落一一对应；等待主Agent重录sidecar与全仓test:docs |
| dsh-archive-agent-notes/SKILL.md DSH产品案例 | 假设案例中性化，删除来源、产品命令适用性绕行段落 | 保留9类例子对应未来决策价值：UI/适配器/生成器归档，日志权威/公共根目录/持久身份/调度/重引入保留，否决合并保留与前提消失删除；前提、边界和例外完整 | 人工对照原案例功能；没有修改生命周期决策、归档步骤、冻结规则和报告要求 |

## 工具行为

| 编号 | 原要求与位置 | 调整、理由与能力影响 | 验证 |
|---|---|---|---|
| T01 | scripts/i18n/translation-pairing.ts 的 PUBLIC_REPOSITORY_BLOB_ROOT | languageSwitcherTargets 只返回相对对侧 basename；明确移除 DSH 绝对地址能力，无仓库地址配置；正文普通外链不受影响 | 真实 CLI 相对链接通过与绝对 DSH URL 拒绝；结构与合并测试 |
| T02 | requiresSourceLanguageSwitcher 的 15 个 DSH 生成路径豁免；verifier 与 merge 消费它 | 删除豁免，所有在检源文档遵循相同切换契约；同名手写文档不再意外免检 | 前生成路径缺链接失败、有链接通过及 merge 正反例 |
| T03 | source scope 的 python/ 全包含、lib 排除及 DSH SDK/业务路径排除 | 任意语言 README 同等纳入；docs、活动 Notes 和既有明确根文件范围保留；python 下非 README 不再特殊纳入；lib 不再默认生成；项目扩展范围需按实际目录维护 | 多语言 README/普通文件对照、lib 缺配对负例及原产品路径发现测试；这是范围变化，不宣称扫描所有 Markdown |
| T04 | merge 和 brief 的生成区域、Git 恢复及结构协议 | 通用区域与 Git 快照能力保留；产品 marker 样例中性化；兼容 Git refs 与环境开关名称不改 | 合并、结构、translation-links 测试与独立文档恢复演练 |
| T05 | 提示词旧快照与内嵌示例断言包含 DSH 术语和产品场景 | 由当前 prompt、术语和固定请求/响应样例重新生成，保留双方向、三段协议、转义及目标路径校验 | keyless 可运行快照；不声称模型译文质量评测 |

## 采用与来源边界

| 编号 | 原要求与位置 | 调整、理由与能力影响 | 验证 |
|---|---|---|---|
| A01 | migration/adoption 与验收要求复制 migration/upstream，并以缺来源链接负例证明依赖 | 活动方法完整独立；不复制来源语料，适配前发现上游依赖即失败；仍允许裁剪已明确未选模块的导航 | 无快照的新建/已有项目接入；不把未知失效链接变成普通文字 |
| A02 | 原验收仅用三个初始化样例验证模块组合 | 保留 Notes、Guide 无 Notes、全模块，增加开发方法无 Notes；每个组合覆盖新建和已有项目 | 八个隔离 Git 项目；已有 README、AGENTS、业务命令与历史先提交再合并验证 |
| A03 | 原 NOTICE 的完整上游许可依赖 migration/upstream/LICENSE.txt | NOTICE 内嵌完整上游 MIT 许可；模块基础清单携带 LICENSE 与 NOTICE；已有项目合并版权声明，保留自己的许可文件 | 无来源目录情况下许可完整；已有许可与声明不被覆盖 |
| A04 | 原组合验收偏重初始化成功、业务样例与检查器负对照 | 增加每个项目双语修改/确认/旧内容恢复；采用 Notes 的项目执行 proposed→implemented→archived 与冻结修改拒绝 | 公开命令结果、真实 Git 记录、原始 JSON；保留业务回归与禁用检查器负对照 |
| A05 | 原活动决定分别拥有接入、Notes 生命周期、模块 SCHEMA | 新独立方法 Note 保存本次取舍，与三篇记录交叉关联；接入 Note 更新当前来源归属 | 没有完整替代的记录，不归档或删除；冻结清单不变 |

## 独立语义审查修正

两位未承担对应修改的 Agent 分别审查文档/开发/Notes 方法与四个写作 skills，并对照适配前正文及被引用的完整来源。发现的两项条件丢失或越界已修复并复核：代码审查补回“资源取得后立即注册清理，后续 setup 或断言失败也释放资源”；组件族导航模板移除误加的生命周期和运行限制章节，明确详细契约归子组件。前者保留失败时序，后者保持一事实一归属。

双语检查的 scoped 成功诊断同时从不存在的 doc-sync 改为真实的全语料检查入口；段落检查注释同步实际发现范围。诊断变更不增加命令，也不改变 scoped 与 corpus 检查分工。

## 保留边界

保留 skill 标识、快照 refs、DSH_ARCHIVE_BASE_REF、merge driver 和快照刷新开关，不把名称调整混入业务去耦。Node/TypeScript 仅承载文档工具，依赖未减少或增加。四类 SCHEMA 的职责不变；四份原包模板保留差异化通用写作形态，不再声称拥有产品类型判定器或专属检查器。

方法蒸馏保留来源事实归属、必要理由、条件与例外、动态入口、独立观察、故障因果和精确验证等义务。上游保留的具体架构、目录、数字阈值和历史日期不再是目标项目默认规则。真实目标项目缺少命令、配置、凭据或事实时明确报告缺口，不以样例替代。
