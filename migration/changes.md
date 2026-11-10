# 第一批迁移差异

当前能力材料归属调整见 [P04](#p04--能力维护材料归属)。

来源固定为 DSH 提交 `c291e7961a515f6d7af9304e7fd1d257929aef26`。本批交付仓库静态骨架、公共文档基础和 i18n，采用完整保留材料、最小适配生效入口的方式。范围及完成条件由[已验收设计](designs/completed/2026_09_15-01-第一批迁移内容与验收设计.md)定义。

## 如何逐项核对

[逐文件清单](files.json)给出目标文件、原文快照、原文与目标 SHA-256、精确补丁和下表的变更编号。补丁包含原行、目标行与上下文；同一编号可以覆盖相同理由的多个位置，但每个文件及其完整差异均独立列出。[接入替换日志](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fbatch-one%2Fadaptations.json#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/batch-one/adaptations.json")补充初次适配的原要求、替换正文、理由和来源链接映射；后续修正以逐文件清单对应的最终补丁为准。[验收记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fbatch-one%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/batch-one/acceptance.md")说明实际结果与未覆盖范围。

`migration/upstream/` 中的 `.txt` 文件逐字节保留来源。移除末尾 `.txt` 后就是源仓库路径；`seed-before/` 保存目标仓库原有文件。快照中的相对引用仍采用原仓库语义，不能当作 seed 运行入口。原文完整保留是为了核对方法、样例、理由与版权，不代表启用了额外模块。活跃文档引用本地快照，不借用 DSH 工作区。三个额外 skills 的完整目录也以 `.txt` 快照保留，不进入技能发现目录。

`pnpm run verify-migration` 校验已登记目标、原文与补丁的哈希，并拒绝迁移工具、skills 或 i18n 目录中的未登记文件。发现差异后应先核对原要求和能力影响、更新精确补丁与对应验证证据，再更新清单中的哈希；不能为消除失败而只重写哈希。清单与证据自身由 Git diff 和审查保护，哈希检查不替代语义审查，也不证明有人没有同时改写清单。

## 适配记录

| 编号 | 原要求与来源 | 目标调整及理由 | 能力影响与承接 | 验证方式 |
|---|---|---|---|---|
| M00 | 原版脚本、测试、许可及部分方法材料 | 保持原始字节，逐文件登记 | 保留解析、配对、Git 恢复、结构判断与失败行为；不重写核心算法 | 原文和目标哈希比较；128 个上游测试；独立工作流 |
| M01 | seed 原根 `AGENTS.md` 仅给 DSH 本地参考路径；DSH 根规则包含产品约束 | 保留原参考条目，补充 seed 项目入口、规则与三个日常 skills 导航、双语约定、差异追溯和验证命令 | 原路径只供来源核对；运行从 seed 自身入口完成，扩展翻译保持显式调用 | 根入口人工逐链核对；链接检查；隔离副本的公开命令 |
| M02 | 原 `docs/AGENTS.md` 要求 Notes、类型示例检查和子系统更新，并包含全部 DSH 领域分类 | 在对应要求处限定模块条件；未启用的架构、子系统、Notes、产品指南、开发指南和生成参考分类移回完整原文快照；保留已验收设计与迁移证据的体裁 | 本批文档归属、完整性、配对、段落、预算与审查规则继续生效；不要求不存在的 Notes 或产品工具 | 逐段原文对照；预算与段落检查；审查确认保留条件、例外和证据 |
| M03 | 四个 skills 及配套参考要求 DSH 聚合命令、`origin/master`、产品包分类和网站流程；部分参考将自动合并、归档封存与精确行数误归给配对检查器 | 保留原名、目录、全部模板与方法；将本批执行步骤接到 `test:docs`、`lint`、`test:tools`；在实际产品分支和参考入口加适用条件，包 kind 明确仅适用 DSH 包 README；迁移比较使用固定来源；修正配对能力说明 | 共享写作、事实核对、必要理由、校准例子与双语方法保留。产品类型、网站、自动合并及归档是独立的延期分支；精确行数仍由审查核对。缺少范围内译文必须报错，不能回退到英文 | 每个文件的完整补丁；三个共享 skills 对根 README 和方法参考的实际审查；链接、结构、逐行对齐与原版测试 |
| M04 | `dsh-translate-docs` 在 SKILL.md 中声明 `disable-model-invocation: true`，无 Codex 产品策略文件 | 新增 `agents/openai.yaml`，设置 `allow_implicit_invocation: false` | 两种产品保持同一显式调用边界，skill 仍可由用户调用；不擅自执行委派流程 | 原版调用元数据检查；将策略改为 true 的外层负例必须被聚合入口拒绝 |
| M05 | i18n 规则引用 DSH `doc-sync`、自动合并、生成源码门禁、归档、提示词渲染和上游历史 | 同步适配英中规则；本批检查改接 `test:docs`；延期流程在相关说明中明确范围；DSH 术语标明语境；来源引用改为本地快照 | 配对、记录、恢复与语义审查不变。两种语言引用同一历史快照以保持语义目标一致；原中英文快照均保留。增加共同锚点保持逐行对齐。提示词模板保留，不启用渲染器 | 双语逐段审查；物理行数核对；链接和配对检查；英中两侧发起修改的外层验证 |
| M06 | 上游 README 说明 DSH 产品，seed 缺少独立使用入口 | 新增英中 README，说明环境、安装、日常维护、公开命令及检查边界 | 读者能在 seed 中开始维护；明确本地 Git 快照引用不随普通 clone 传递，已确认正文和 sidecar 应同提交 | README 两侧独立阅读与逐句比对；所有列出的本批命令实际执行；独立 Git 基线恢复 |
| M07 | 上游 sidecar 引用上游最后确认内容；seed 缺少这些本地确认状态 | 对已审查的 README、i18n README 和翻译规则重新记录；新建根 README sidecar | 在 seed Git 中存储可恢复对象；不把复制的 YAML 当作已确认或可恢复的证据 | `--write` 后普通检查；恢复已提交与未提交的确认内容；旧对象缺失时报错 |
| M08 | 原配对排除清单含 DSH 生成页面、审批规则和 Notes 指令 | 仅保留本批文档指令、双语原生术语/样例、提示词材料，并精确排除两份已验收中文设计记录 | 配对算法与通用发现规则原样保留；没有目录级关闭 i18n，新目录文档仍需完整配对 | 新目录缺件、单侧漂移和结构不一致负例；既有设计保持原体裁 |
| M09 | 原预算清单绑定八个 DSH 文件 | 保留根 `AGENTS.md` 的 1950 与文档规则的 1320 上限；未接入文件随所属模块延期 | 不因缺少 DSH 页面导致失败，不扩大为所有文档预算。文档规则超限时移出延期分类，而非抬高上限 | 实际预算检查；将上限调至 1 的外层负例；核对至少 5% 余量 |
| M10 | 原链接/段落发现包含 DSH packages、Notes、snapshots；段落检查不含 skills | 改为根入口、全部 docs、完整 skills、迁移 Markdown 记录 | 检查本批实际材料；来源 `.txt` 为原始证据，不是待重写的活动 Markdown；AST 判断逻辑不变 | 原链接与发现测试；新目录断链、段落硬换行负例；全部活动链接实际扫描 |
| M11 | 已有总体指南来源索引仍以 DSH 中的旧目录解析 | 只修复失效来源链接到本地原文快照或实际迁入文件；保留指南正文和旧版本快照 | 指南的设计结论、状态及验收说明不改写，来源仍可定位 | 原 seed 文件与最终文件的精确补丁；链接检查 |
| M12 | 原 package、运行配置与 CI 编排依赖 DSH 产品、Host 构建及更多 gates | 创建独立 package、锁文件、TypeScript/Vitest 配置、CI；沿用 Node 范围和 pnpm 11.7.0，保留所需依赖版本范围；仅允许 esbuild 安装构建 | 六项文档检查、工具类型检查、128 个上游测试和外层验收有明确入口；不保留不完整的 doc-sync 别名；不承诺产品 README、生成器、Notes、网站等检查。依赖按原范围重新解析，实际版本由目标锁文件固定 | 冻结锁文件安装；公开命令；隔离副本类型检查与测试；CI 配置审查，远端运行另报 |
| M13 | 上游没有针对独立 seed 的差异清单验证和外层验收入口 | 新增 `verify-migration.ts` 与 `acceptance.ts` | 前者暴露未登记修改；后者复制 seed 工具与依赖到临时 Git 仓库，真实提交基线并执行公开命令及正负例。失败保留临时现场；成功清理；证据写到忽略的 `.artifacts/` | 外层未登记改动负例；英中更新、缺件、断链、格式、预算、调用策略、旧对象丢失和代码围栏机械更新；结束后聚合检查恢复通过 |

M14：根 `LICENSE` 保留 seed 原有 James Bang 版权；新增 `NOTICE` 说明迁入材料的 DeepSeek 版权与 MIT 许可，完整上游许可保留在来源快照中。验证包括根许可与迁移前字节比对，以及原文许可哈希校验；不得用上游版权覆盖宿主版权。

## 按领域整理脚本（M15）

原来 24 个脚本、配置和测试平铺在 `scripts/`。现按 `markdown/`、`i18n/`、`skills/`、`migration/`、`shared/` 划分，测试与配置随所属功能放置；文件名与公开 pnpm 命令保持原样，不增加兼容转发脚本或第二层 cli/lib 目录。

[移动与修改清单](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fbatch-one%2Freorganization.json#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/batch-one/reorganization.json")列出旧路径、新路径、整理前后哈希和该项调整的理由与验证方式；[本次精确补丁](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fbatch-one%2Freorganization.patch#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/batch-one/reorganization.patch")记录相对于整理前 seed 的内容变化。纯移动通过清单记录，即使字节没有变化也不会丢失旧路径。原上游快照不移动、不改写，[逐文件清单](files.json)继续把新的目标路径映射到原始来源；既有适配编号通过 `previousChange` 保留。

必须随移动联动处理的内容包括：跨领域 imports、入口的仓库根目录定位、领域配置读取、package 命令路径、有效文档链接、验收样例定位及迁移清单发现。根目录仍基于脚本位置计算，不依赖当前工作目录。迁移检查由 `scripts/*.ts` 改为 `scripts/**/*.ts`，并通过在 `scripts/shared/` 新增未登记脚本的负例证明它会拒绝遗漏。TypeScript 与 Vitest 已递归发现文件，无需改动其配置。

本次验证要求是公开聚合检查、工具类型检查、128 个上游测试及隔离外层验收继续通过；同时核对原文快照未变、24 个文件全部归位及双语文档同步。实际结果见[验收记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fbatch-one%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/batch-one/acceptance.md")，不能沿用整理前的绿色状态作为本次验证。

## 聚合入口的能力对应

原版 `test:docs` / `doc-sync` 不整体复制为一个永远无法完成的必跑步骤。本批每种必要能力均有承接入口：

| 原版能力 | 本批入口或明确边界 |
|---|---|
| Markdown 链接与锚点 | `verify-md-links`，纳入 `test:docs` |
| 段落格式 | `verify-md-wrap`，纳入 `test:docs` |
| 指定文档预算 | `verify-doc-budgets`，纳入 `test:docs` |
| 跨产品 skill 调用元数据 | `verify-skill-invocation-metadata`，纳入 `test:docs` |
| 双语全量一致性 | `verify-translation-pairing`，纳入 `test:docs` |
| 确认与旧内容恢复 | `verify-translation-pairing --write <pair>` 和 `gen-translation-brief <pair>`；外层正负例验证 |
| 工具自身验证 | `lint` 与 `test:tools`，替代依赖 Host 构建的全仓 lint |
| 迁移差异完整性 | 新增 `verify-migration`，纳入 `test:docs` |
| Notes 分类、格式与冻结历史 | 后续 Notes 批次；本批无活动 Notes，不执行这些 gates |
| DSH 包 README、类型等价、生成目录、Mermaid、网站投影与发布 | 本批不承诺这些产品或发布能力；必要方法和原文引用保留，不宣称对应测试已覆盖 |
| 自动配对合并与提示词渲染 | 已明确延期；不安装 merge driver、不注册渲染命令 |

任何本批必需检查没有接通都应记为未完成，并阻止第一批通过。不能只以“网站暂不支持”概括聚合入口变化，也不能把类型检查或配对哈希通过写成文档含义正确。

## 脚本分层说明与检查覆盖（M16）

| 调整 | 原要求与基线 | 调整理由及能力影响 | 验证方式 |
|---|---|---|---|
| 新增脚本总览及五个模块的双语 README 与确认记录 | M15 已按领域整理脚本，但各目录没有本地说明；要求按层次介绍模块且保持双语同步 | 总览负责导航与依赖说明，模块负责命令、输入输出、副作用、内部关系和验证；规则与迁移历史链接回所属文档，不改变工具依赖 | 审查六组双语含义与行数；配对检查；执行公开命令及隔离验收 |
| 根 README 改为链接脚本总览 | 根入口已有五个领域的职责列表 | 详细职责由 scripts 总览维护，根入口保持简短；中英同步并重新确认 | 根配对检查及链接检查 |
| 链接与段落检查新增 scripts/**/*.md | 原检查范围未覆盖脚本文档，新 README 不应成为检查盲区 | 仅扩大文件发现范围，保持原解析与诊断语义；预算仍只覆盖配置文件，配对工具已有递归 README 发现能力 | 聚合检查通过；隔离副本在 scripts/shared/README.md 注入断链和硬换行，两者必须由对应公开检查拒绝 |
| 隔离验收新增两个脚本 README 负例 | 原外层断链与格式负例只修改 docs 下的样例 | 保留原场景，增加新目录覆盖证明；每次注入后恢复原文 | test:acceptance 完整通过且恢复后的聚合检查通过 |

[逐文件清单](files.json)为本次新增及修改目标登记 M16、最终哈希与原文到当前目标的精确补丁；已有来源快照保持不变，先前适配编号保存在 changeHistory 及 Git 历史中。M15 的整理补丁和验收报告保留为对应版本的历史证据，不冒充本次结果。本次运行证据见[脚本文档验收](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fscripts-readme%2Fscripts-readme-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/scripts-readme/scripts-readme-acceptance.md")。

## Notes 完整生命周期（N01）

第二批依据[已验收设计](designs/completed/2026_09_15-02-第二批Notes迁移内容与验收设计.md)，来源仍为固定提交 c291e7961a515f6d7af9304e7fd1d257929aef26。逐文件目标、原文、精确补丁及哈希见[清单](files.json)中 N01 条目，先前编号保留在 changeHistory 中。以下子项共同解释这些实际差异；实际验收见[Notes 验收报告](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fnotes%2Fnotes-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/notes/notes-acceptance.md")。

| 子项 | 原要求与来源 | 目标调整、理由与能力影响 | 验证方式 |
|---|---|---|---|
| N01.1 完整导入 | 原 Notes README、入口及 implemented/archived 规则，完整 dsh-archive-agent-notes skill | 保留六类、格式、非琐碎政策、替代审查及生命周期；历史引用落到原文快照，同一双语引用指向相同英文快照，中文原文另存；不复制 DSH 历史为 seed 记录 | 原文逐字节、补丁和方法条款审查；规则导航、配对与链接检查 |
| N01.2 脚本布局 | 原平铺分类、格式、结构、归档辅助及测试文件 | 移入 scripts/notes，修复根路径与 imports；原测试不裁剪，复用 shared，不改变依赖 | 类型检查、原版测试、独立克隆与公共命令 |
| N01.3 空目录 | 原归档入口要求六个类别目录齐备 | 仅取消空类别目录必须存在的断言；Git 不保存空目录，不制造历史或占位文件；实际类别和文件仍完整校验 | 新克隆空归档通过；非空非法类别失败 |
| N01.4 聚合与范围 | 第一批 Notes 条件分支未激活，普通 Markdown 未扫描 Notes | 激活根、文档与 skills 入口，test:docs 加入三项检查，活动 Notes 纳入链接/段落；冻结正文继续跳过普通检查，入站链接仍校验 | 活动断链/硬换行负例；归档出站历史链接通过、失效入站锚点失败 |
| N01.5 基线 | 原归档读取 DSH_ARCHIVE_BASE_REF，默认 HEAD；原 CI 分别提供 PR base 与 push before | 保留原参数与失败行为，在 seed 统一 CI 中按事件传入可信基线，保留完整历史；独立验收显式使用自己仓库的 HEAD，不继承宿主 CI SHA | 空/全零/不可读基线失败，有效无清单基线通过；已提交正文加清单篡改对 PR/push-before 基线失败，多提交推送同样失败 |
| N01.6 配对例外 | 原版两个 Notes AGENTS 为英文；第二批中文设计已验收 | 迁入两个精确规则例外，登记第二批设计精确例外；普通 Notes 仍必须双语，归档使用机械 sidecar 与封存验证 | 配对缺件及单侧变化负例；正文恢复，规则与设计例外合法 |
| N01.7 记录与证据 | 上游没有独立 seed Notes 验收和本项目决定 | 新增 scripts/notes/acceptance.ts、双语模块说明、seed 自身真实决定及报告；日常正文与可追加归档清单不锁入迁移目标哈希 | 临时独立 Git 与真实 clone、生命周期与冻结正负例、第一批完整回归；结果及语义审查分别报告 |

活动记录只保存 seed 自身已作出的决定，未引入 DSH 历史记录或已封存样例。归档清单初始化为 version 1 的空 files；它由归档工具和可信 Git 基线保护，日常追加不需修改迁移清单。规则 README 与 AGENTS 属于迁移目标并校验哈希，不能借日常写入绕过规则变更追溯。首次内容封存后的任何正文、sidecar 和 manifest 变更均受归档工具检查。

## 迁移设计归属与任务路由（R01）

| 调整 | 原要求与原位置 | 目标、理由与能力影响 | 验证方式 |
|---|---|---|---|
| 完整迁移设计搬迁 | 三篇 seed 自身迁移设计位于 docs/designs，容易与目标项目采用的材料混淆 | 全文移至 migration/designs，按需修复活动链接，不转换成 Notes，不改写原设计中的历史语境；现行放置规则以 migration/AGENTS.md 为准 | [移动清单](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdesign-routing%2Fdesign-routing.json#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/design-routing/design-routing.json")记录旧新路径及前后哈希；链接、段落检查 |
| 根入口提前分流 | 根规则只要求维护差异清单，没有指定迁移设计位置 | 根 AGENTS 明确迁移任务先读 migration/AGENTS.md，并直接给出 migration/designs；新任务无需先进入迁移目录才能发现规则 | 人工从根入口追踪规则、目标位置和总览，检查链接 |
| 模块规则与双语导航 | migration 缺少本地规则及总览 | 增加 AGENTS 和双语 README，分别维护归属/命名/状态/追溯规则与阅读路径；scripts 继续维护测试说明，Notes 维护当前决定理由 | 双语配对、行数与导航核对 |
| 活动引用及配对例外 | 根说明、活动 Note、迁移报告引用旧设计路径，三个中文设计例外指向旧位置 | 更新活动链接与精确例外；Notes 当前实现路径同步更新并确认；原文快照、既有补丁和原始执行 JSON 保留历史身份 | 全量文档检查、迁移清单；原始证据不以新路径改写 |
| 检查范围 | migration/*.md 仅扫描顶层，无法保护迁入的嵌套设计 | 两个 Markdown 检查器明确新增 migration/designs/**/*.md；不扫描原文和历史补丁 | 隔离验收在迁移设计注入断链及硬换行，公开聚合入口必须拒绝，恢复后通过 |

[逐文件清单](files.json)中 R01 条目保留原始来源和精确补丁；移动的目标保留 previousTarget，既有适配保留 changeHistory。第一、二批设计作为搬迁前 seed 文件另存原样快照；已有总体设计仍关联最初来源。新旧版本的验收结果分开保存，本次运行结果见[路由验收](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdesign-routing%2Fdesign-routing-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/design-routing/design-routing-acceptance.md")。

## F01 — 最后一批与首版接入

依据[已验收设计](designs/completed/2026_09_15-03-最后一批迁移与首版验收设计.md)，每项以下适配均保留原文及目标精确补丁；[最终验收](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Ffirst-release%2Ffinal-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/first-release/final-acceptance.md")与其结果文件记录实际执行，不能将本表的验证要求当作通过证据。

| 项目 | 原要求与来源 | 目标变化与理由 | 能力影响与验证 |
|---|---|---|---|
| F01.1 内容模块 | 原版 architecture/development/testing、subsystems、user、cookbook、postmortem 描述 DSH 实际产品与事故 | 保留来源；在 docs 提供双语规则入口和可填写模板，Guide 采用 docs/guide，DSH 产品目录不作为宿主事实 | 保留职责、前提、失败、证据与维护方法；Python 宿主逐模块填写并核对源码及执行步骤 |
| F01.2 开发方法 | 三个原版 skills 要求 DSH 架构、命令、hooks、PR stack 及其他 skill 方法 | 保留三个完整目录和方法，增加明确宿主适用边界、活动共享规则与完整原文引用；业务命令由宿主声明 | 不隐式安装产品依赖；精简候选调用核对、检查选择和预设缺陷审查分别验证；无 Notes 组合不强制 Notes |
| F01.3 合并工具 | 原版核心、入口、Shell driver 与测试使用 scripts 平铺路径，注册附属于 Lefthook 安装 | 放入 scripts/i18n；根定位、清单及真实 Git 测试路径适配；改为清单式显式注册 | 保留正常合并、无法确认时冲突、运行时缺失和显式恢复；原版 23 个合并测试验证；不添加 Lefthook 依赖 |
| F01.4 提示词工具 | 原版双向渲染、响应解析及快照依赖原术语与 scripts/fixtures | 保留核心、检查器、两套测试和全部样例，按领域重定位；快照按 seed 既有术语说明及 test:docs 词条再生成 | 渲染文本只随明确术语适配变化，解析响应不变；18 项测试及公开检查验证；不增加模型调用 |
| F01.5 迁移归属 | scripts/migration 维护 seed 来源和隔离验收 | 整体搬入 migration/scripts，修复活动链接、命令、类型和测试范围；旧来源与历史补丁保持原样 | 公开旧命令名不变，第一批与 Notes 验收回归；历史报告仅修复有效入链，不改旧运行证据 |
| F01.6 接入与配对范围 | 早期整仓验证未证明可选内容组合；普通 migration/scripts 说明不在配对范围 | modules.json 说明选择与依赖，双语接入清单明确配置合并；adoption 与 merge-setup 三件套精确纳入配对范围 | 不增加安装器；Notes、无 Notes Guide、完整 Python 宿主验证独立安装、命令保留及扫描正负例 |
| F01.7 持续防护 | 多个独立入口需要维护者逐个调用，不能证明业务正确或检查器没被禁用 | test:all 编排实际检查与全部验收，CI 复用；隔离宿主增加业务缺陷和禁用检查器负例 | 核对预期诊断与恢复；文档通过而业务失败必须可观察；远端 CI 和分支保护另报 |
| F01.8 首版范围 | 原版类型检查、产品生成器、网站及批次延期说明 | 首版排除语言/产品专用执行链，保留来源，活动规则写明适用范围；合并与提示词已启用 | 不把 DSH 依赖强加非 TS 宿主；文档工具类型检查与业务测试分开；依赖版本范围不变 |

普通宿主正文及活动 Notes 由文档、配对和生命周期保护，不随日常更新锁进迁移哈希清单。模板、工具、模块清单及适配规则仍逐文件登记。新增来源快照按固定提交比对；新增 seed 自有材料以新增补丁记录，不伪造上游原文件。

## G01 — 本地产物忽略规则

| 原要求 | 调整与理由 | 能力影响与验证方式 |
|---|---|---|
| 原 .gitignore 仅忽略 node_modules/ 与 .artifacts/；最后一批新增 Python 宿主样例 | 保留原有规则并按用途分组，补充 __pycache__/、*.pyc 和 *.pyo，避免本地执行样例后的字节码进入版本管理 | 不忽略源码、锁文件、配对 sidecar、测试快照或迁移证据；使用 git check-ignore 正反例、迁移哈希及文档检查验证 |

本次仅调整忽略规则及其追溯材料。最后一批完整验收报告仍对应报告内记录的清单哈希，不作为此次调整后重新执行完整验收的证据。

## S01 — 四类文档 SCHEMA 与方法蒸馏

依据[已验收设计](designs/completed/2026_09_16-01-四类文档SCHEMA与方法蒸馏设计.md)，为四个模块新增双语 SCHEMA、Guide 参考模板，调整公共路由、模块 README 与模板提示。方法条款逐项记录在[蒸馏表](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fschema%2Fschema-distillation.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/schema/schema-distillation.md")：每项列出上游原要求和出处、通用化结果、调整理由、能力边界及验证。实际运行与语义审查分别见[验收](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fschema%2Fschema-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/schema/schema-acceptance.md")，不以“暂不支持”代替本次必需能力。

本次方法来源是 `27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb`，20 份完整原文保存在按该版本命名的独立来源目录。清单 references 记录 sourceCommit、sourcePath 和哈希；顶层 sourceCommit 仍标识前三批原始基线 `c291e7961a515f6d7af9304e7fd1d257929aef26`。既有目标的 original 不换成新版本，原始快照不变；新增通用文件没有一对一上游原件，使用 null 原件和新增文件补丁，并由方法条款建立多来源关系。

| 调整 | 原要求与目标变化 | 理由及能力影响 | 验证 |
|---|---|---|---|
| 路由与分工 | 原 README 和模板提示展开为 SCHEMA；docs/AGENTS 路由，README 维护用途与导航 | 方法就地可发现，公共规则仍复用；不增加公共 SCHEMA 或专用检查器 | 四类入口追踪、五类填写/负例审查、链接与双语检查 |
| 模板 | 保留教程起点，新增 Guide 参考；补足子系统条件约定、配方前提/复跑、复盘防护/状态 | 模板遵循方法约定，不维护独立且冲突的方法规则；不填入 DSH 产品历史 | 模板与 SCHEMA 对照、隔离 Python 样例和既有组合验收 |
| 来源与证据 | 新版本来源单列，条款区分规则/归纳/新增约定；验收不覆盖旧报告 | 差异和能力边界可追溯；清单新增哈希及精确补丁，原条目保留 changeHistory | 来源逐字节核对、补丁重放与 verify-migration；当前结果单独记录 |
| 决定记录 | 增加模块方法约定 Note；保留接入与 Notes 生命周期记录 | 原两项决定未被替代，各自理由仍有效，无归档变更 | 替代关系语义审查、Notes 格式与分类及冻结检查 |

## D01：DSH 业务去耦与独立采用

本项按[已验收设计](designs/completed/2026_09_16-02-DSH业务去耦与通用方法打磨设计.md)将活动规则与方法蒸馏为可独立采用的材料，保留全部上游快照、既有 original 身份与历史验收报告。逐项原要求、目标处理、理由、能力变化及验证见[蒸馏记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdecoupling%2Fdecoupling-distillation.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/decoupling/decoupling-distillation.md")，本次实际结果见[验收记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdecoupling%2Fdecoupling-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/decoupling/decoupling-acceptance.md")。

活动材料不再要求阅读上游产品规范；目标项目使用自己的代码、命令、分支、hooks、测试政策和决策归属。相对语言链接取代 DSH 绝对地址特例，生成文件名豁免、产品扫描假设、RFC 禁令和上游日期豁免移除。中性案例保留原判断条件；兼容命名、双语与冻结能力、工具依赖保持。

目标项目不携带 migration/upstream，LICENSE 与自含完整上游许可的 NOTICE 随基础模块保留。已有项目合并通知并保留原许可。接入验收覆盖四组合的新建与已有两条路径，含真实文档修改/恢复、Notes 生命周期与冻结、业务检查及禁用检查器负对照。逐文件精确补丁与目标哈希同步更新，changeHistory 保留前序适配编号。

## 迁移材料按主题归集（O01）

原目录将接入入口、跨批次总账与专题蒸馏、演练和验收材料共同放在 migration 根目录。按[已验收设计](designs/completed/2026_09_17-01-迁移材料归纳整理设计.md)，根目录保留 10 个公共文件，26 份专题材料保留文件名并移入 records 的七个主题目录；[移动清单](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmaterial-organization%2Fmoves.json#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/material-organization/moves.json")保存旧路径、新路径及移动前后哈希。

调整理由是让同一主题的说明与原始证据相邻，并将接入入口和历史材料分开。原始 JSON、日志、历史整理补丁与来源快照不改写；非冻结 Markdown 仅修复必要导航，活动 Notes 保留原决定并同步链接。根目录 files.json 与 modules.json 的工具读取路径不变，公开命令和迁移能力不变。

[目录规则](AGENTS.md)约束新增材料的位置、主题命名及证据保存。链接和段落检查增加 records 范围，[隔离验收](../packages/cli/tests/workspace-acceptance.ts)注入该目录中的断链与硬换行，确认公开聚合命令拒绝两者。当前目标的精确补丁与清单同步更新，原来源身份和历史 changeHistory 保留；实际运行结果与未覆盖范围见[本次验收](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmaterial-organization%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/material-organization/acceptance.md")。

## P01 — 最小能力组合

依据[已验收设计](designs/completed/2026_09_18-01-最小能力组合接入与验收设计.md)，本批实现公共文档独立、单语 Guide、Guide 与 i18n。逐文件原要求由保留的 original 与精确补丁关联，changeHistory 保留前序适配；新增文件以无原件补丁登记。实际结果与边界见[验收记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fminimal-capabilities%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/minimal-capabilities/acceptance.md")。

| 原要求与位置 | 新归属与调整 | 理由、能力影响与验证 |
|---|---|---|
| docs/AGENTS、公共 skills 主文件及 references/templates 强制 Notes、内容模块、i18n 或开发方法 | 公共规则保留通用方法；根入口声明已选规则、事实、命令和保护范围 | 公共文档独立使用；完整引用审查与隔离材料比较防止隐藏义务 |
| dsh-doc 的双语行对齐、最小修改、sidecar 恢复、语义确认、导航和网站语言映射；prose/trim 的两侧围栏与源码先修 | docs/i18n/README 的日常更新与审查，translation-rules 的结构与验证要求 | 保留双语同权、条件、例外、后果及校准示例；不让单语项目承担翻译；语义对照与配对检查 |
| Guide README 维护宿主目录，SCHEMA/template 要求 i18n 及其他内容模块 | README 成为稳定模块入口，宿主 README 维护项目目录；内容约定仅依赖公共方法 | 教程/参考、前提、实际操作、失败恢复、维护与无法验证时的责任不变；真实 CLI 新建/修改与语义负例 |
| Markdown 两检查器各自写死 seed 路径，shared 拥有 Notes 冻结路径 | markdown-scope.manifest.json 共用 include/ignore；Notes 保护由宿主配置和 Notes 生命周期拥有 | seed 原扫描覆盖继续保留；不同宿主路径、无效配置及冻结历史入站锚点测试 |
| i18n 硬编码文档根，manifest 仅 excluded；合并再次硬编码范围 | 既有 manifest 增加 include/ignore；检查、确认、简报、locale、合并共用判定 | 保留所有 seed 活动路径；自定义子树、任一残留配对文件、范围外单语、索引配置、恢复与合并测试 |
| shared 文件发现只支持 */?，README 大小写发现由 i18n 硬编码 | 通用 glob 支持正向字符类，调用方提供目录剪枝 | manifest 显式表达不区分大小写 README；保留符号链接发现与坏链快速失败测试 |
| foundation 强制全部双语工具，metadata 检查无条件装配 | 模块清单将 i18n 独立，metadata 支撑随实际翻译 skill 消费者交付 | Guide 可单语；Notes 与旧内容组合保留必要 i18n 依赖；不宣称其他模块完成独立化 |
| 模块说明绑定宿主 lint/test 别名与 seed migration 导航；翻译 skill 反向依赖开发方法 | 稳定 node 工具入口与宿主命令归属；移除翻译 skill 的开发方法依赖并保留评审责任 | 不复制迁移材料，不通过替换正文适配别名；宿主命令保真与工具测试 |
| 接入验收批量改正文和降级缺失链接 | 新增六个稳定宿主，只填项目入口、配置和新文档，规则/技能/工具/说明逐字节比较 | 正反例均核对状态和原因；旧六个组合独立标识为 legacy，不冒充其他能力独立验收 |
| 活动决定将内容模块与双语绑定 | 新最小组合 Note 部分替代接入组合约束；总体提案仍 proposed | 来源独立、许可、宿主验证、SCHEMA 与冻结保护继续有效，无历史归档改写 |

范围配置属于宿主输入，不能以缩小范围代替修复。`ignore` 可保留三件套与所属保护，`excluded` 继续禁止配对文件；本批未把冻结历史塞入 `excluded`。完整工具链与历史来源继续保留，不增加自动安装/卸载、插件运行时、配置继承或语言裁剪。

## P02 — 其余能力原样推广

依据[第二批实施计划](designs/completed/2026_09_18-03-第二批能力推广实施计划.md)，扩展原样材料接入，保留首批未提交成果、原文身份和历史证据。逐段职责对照、方法演练及反例判断见[语义审查](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-rollout%2Fsemantic-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-rollout/semantic-review.md")；当前运行结果见[实施验收](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-rollout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-rollout/acceptance.md")，不覆盖既有报告。

| 原要求与位置 | 新归属与调整 | 理由、能力影响与验证方式 |
|---|---|---|
| Subsystems README 将内容目录与模块入口混用，SCHEMA 强制双语 | 模块入口保持稳定，宿主 README 导航；语言义务由项目范围决定 | 保留声明方归属、输入输出、失败／副作用／所有权与新增公开行为责任；新旧宿主单语及双语接口维护 |
| Cookbook README/SCHEMA 强制 i18n，并在维护要求中无条件同步双语 | 公共方法不变，按声明范围维护语言版本；操作事实与决定归属从项目入口读取 | 保留起点、真实操作、观察、复跑和匹配副作用的恢复；提取并执行配方命令、核对拒绝诊断和无文件影响 |
| Postmortem README/SCHEMA 强制双语 | 双语仅在已选范围生效；复盘方法仍完整且独立于 Notes | 保留事故／演练区别、观察／假设、因果／漏检、实际防护与未验证限制；布尔值注入和恢复对照 |
| base-docs 默认依赖 i18n，architecture 固定链接可选 Subsystems；模板身份与事实位置混用 | 原模板逐字节保留，填写结果属于宿主并逐文档记录来源与事实；AGENTS 绑定实际位置 | 不覆盖已有事实；单语结果无新增 sidecar 义务，双语结果受范围保护；生成页检查及业务命令证据 |
| 三个开发 skills 固定 architecture/development/testing 位置，并内嵌 Notes 与双语细则 | AGENTS 指向实际架构、贡献、测试及决定归属；格式、生命周期及翻译细则归已选能力 | 保留消费者、兼容、证据选择、行为／生命周期／语义审查标准；独立及组合使用同一 skill 原文，在非模板位置演练 |
| 精简 skill 维护 Notes 分类、模板与封存操作 | 通用完整／部分替代判断保留；Notes 细节由其 README 与归档 skill 拥有 | 不创建另一套决定系统，不丢独立理由、备选方案、兼容义务、负保证与覆盖缺口；条款对照与方法样例 |
| Notes 归档 skill 反向要求开发方法；工具说明依赖 seed README 锚点与 migration | 归档方法自行要求适用检查；工具从项目入口定位 setup、聚合、类型和测试命令 | 最小 Notes+i18n 无开发方法、模板包或 migration；同一生命周期工具在实际宿主执行 |
| Notes 验收复制整仓、原始工具说明隐含 seed 布局 | 仅复制 Notes 所需工具与稳定规则，生成自身入口和两个范围清单；真实独立 Git 基线 | 保留正文／配对／位置／追加清单、已提交联合伪造和入站锚点保护；不更名环境变量，不重做封存协议 |
| modules.json 只表述旧依赖，verify-migration 只验证来源身份 | 更新真实依赖，新增 verify-capabilities 读取同一模块清单及 package；复用文件发现 | 拒绝未知依赖、循环、缺失路径、展开后重复归属、未知检查与闭包外入口；真实 CLI 负例核对状态及原因，保留来源验证独立职责 |
| Notes/methods/full 接入靠正文替换及缺失链接转文字 | 删除旧适配循环，全部采用组合复用稳定文件比较；项目入口、配置、生成内容和历史状态分别核对 | 业务注入、模板填写、生命周期移动仍是合法演练；所有组合的新旧宿主验证，未采用文件及命令缺席 |
| 仅完整 seed 或旧组合通过即可被误作独立能力证据 | 增加最小组合、语义反例、禁用检查器负对照、原始命令与生成来源记录 | 文档、业务、清单、来源和语义分别报告；首批组合回归，退出及保留保护继续归第三批 |

双语参考材料与现有工具依赖完整保留；没有安装器、插件运行时、配置继承、语言裁剪、单语 Notes 或依赖瘦身。历史原件、原始 JSON、日志和冻结材料不随本次当前规则变化改写。逐文件清单保留 previousChange/changeHistory，新增工具与样例以无上游原件补丁登记。

## P03 — 能力退出、具体替换与持续保护

依据[第三批设计](designs/completed/2026_09_20-01-第三批能力退出替换与整体验收设计.md)，补齐退出前提、保留内容与历史责任、具体替换以及总体架构的可识别关系检查。逐项语义判断见[审查记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-lifecycle%2Fsemantic-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-lifecycle/semantic-review.md")，当前执行及版本边界见[实施验收](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-lifecycle%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-lifecycle/acceptance.md")。前两批原始结果继续对应原版本，来源快照与冻结材料保持不变。

| 原要求与位置 | 新归属与调整 | 理由、能力影响与验证方式 |
|---|---|---|
| modules.json 声明的文件并集不能发现漏项；能力检查不分析源码与规则引用 | 同一清单增加独立 managed 范围与有限例外；现有检查用 TypeScript AST 和 Markdown 解析器核对真实归属及必需链 | 不引入第二份台账；拒绝未归属材料、foundation 上层依赖、跨模块或 migration 引用及缺失目标；真实 CLI 分别验证诊断与误报边界 |
| 采用时自动补依赖，缺少退出前目标与历史判断 | 现有 verify-capabilities CLI 增加显式宿主根、保留集合、可信 SHA；Notes 纯归档函数复用于退出预检 | 目标依赖缺失直接拒绝，不自动补回；直接枚举活动残片和当前／基线封存，scope 隐藏、删档及清单、联合伪造不能解除义务；整个宿主无写入比较 |
| 非琐碎改动与不同决定无条件要求新增 Notes | Notes README、任务入口与归档方法在源头补启用及停止新增条件，implemented 指令与旧决定同步事实 | 外部 owner 承接新决定，既有兼容保证、部分替代、rejected 防误及冻结保护继续；不扩大跨格式完整合并删除规则；双语规则及反例语义审查 |
| i18n 范围、语言链接及 Git 配置分别有职责，但缺少退出闭环 | i18n 与 merge-setup 说明局部权威目标、属性收窄、原值恢复、历史数据保留和重新采用 | 不靠 sibling 推断活动配对，不顺手删除 refs、hooks 或其他 driver；真实 merge、单侧漂移、简报、恢复、清洁 clone 及已注册／未注册／已有原值宿主验证 |
| 内容目录含稳定材料及项目产物；退出不能等同递归删除目录 | 接入规则明确逐文件审查、内容 owner、有效入链与恢复顺序；样例按交付身份移除，独立保留内容、事实及许可 | 六类能力分别退出、公共基础完全退出，剩余材料原样；宿主 Guide 方法承担前提、结果、失败恢复和维护，并真实完成任务；绑定替换另行验证 |
| 原采用验收只证明进入及维护，没有退出后的保护和残余身份 | 复用装配检查点增加 lifecycle-host 与三个领域演练，空记录 Notes 从未有历史的真实起点开始 | 新旧宿主覆盖保留集合、文件、命令、配置、可信基线、拒绝及恢复；必需检查分别注入违规，空 checker 和删除聚合项两种负控均执行；代表状态重新 clone 按锁文件安装 |
| 基础隔离样例在未归属 docs/acceptance 下生成文档 | 样例放到 Guide 所属的新子目录，继续测试新目录配对、公共检查和恢复 | 新架构检查保持严格，样例具有真实内容 owner；不扩大例外或缩小扫描范围；基础隔离流程整体回归 |
| 来源检查验证哈希，不执行补丁重放 | 本专题保留独立 replay.py 与正式原始结果；总账为新工具增加无原件补丁，既有目标保留原件和 changeHistory | patch 零模糊、零偏移、正确方向重放并逐字节比较，校验受保护历史；来源身份和实际可重放能力分别证明 |

本批不将预检提升为守护程序或自动卸载器，也不认证任意替代实现。静态关系、自然语言保证与实际运行分别有证据归属；不以测试通过推断动态调用、其他操作系统、远端 CI 或任意宿主依赖兼容。完整 Notes＋i18n 材料在持续保护状态继续保留，不拆归档专用模块。

## P04 — 能力维护材料归属

依据：[能力维护材料归属决定](../.agents/notes/implemented/process/2026-09-21-capability-maintenance-ownership.zh.md)；实际执行与边界见[验证记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-ownership%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-ownership/acceptance.md")。本轮仅调整长期能力维护的归属及其必要调用、导航和保护，不改变已声明的能力依赖与宿主交付契约。

| 原位置与要求 | 当前归属与调整理由 | 能力影响与验证 |
|---|---|---|
| migration/modules.json 同时作为迁移清单与长期能力关系源 | 根目录 modules.json 继续作为唯一关系源，调用方直接读取 | 能力集合与依赖不变；架构 CLI 和退出测试验证根入口 |
| migration/adoption 三件套说明长期接入、替换及退出 | 根目录 adoption 三件套，修复相对链接与扫描范围 | 接入流程不变；双语、链接及独立宿主验收验证 |
| migration/scripts 中能力检查、退出预检、采用与生命周期验收及样例 | scripts/capabilities 集中维护；来源验证与迁移维护验收留在原目录 | 命令名不变；更新测试夹具、源码调用和隔离复制清单，运行工具及外层验收 |
| scripts 受管理范围内材料必须有归属，交付模块不能依赖 seed 维护材料 | 新工具目录逐文件声明维护例外，拒绝直接和符号链接引用该目录 | 不增加通配豁免或宿主能力；回归反向引用拒绝，并断言宿主不携带能力工具和模块清单 |
| 历史设计、报告、原始结果与来源身份需保留 | 历史 Markdown 仅修复导航；原始 JSON、日志、来源和冻结材料原样保留；当前清单和补丁追踪新目标 | 逐文件哈希及零模糊补丁重放；新旧决定交叉引用，保留部分替代记录 |

## U01 — Markdown 模块组合与内容归属

依据[已验收设计](designs/2026_09_22-01-Markdown模块引入与渐进式披露设计.md)，公共基础纳入全部既有 skills；可选模块归并为 Reference、Guide、Testing、Notes、Postmortem、i18n。项目通过 AGENTS 引用入口，内部 modules.json 继续维护归属与交付。Architecture、Subsystems 和纯查阅材料归 Reference；Cookbook、教程与开发操作归 Guide；测试政策归 Testing。所有独有条件、实例、恢复与历史要求保留，逐项落点见[实施记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmarkdown-modules%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/markdown-modules/acceptance.md")。

工具仅对两个专用 skill 的精确目标设置有前提的引用规则，保留其他链接、归属、代码依赖和循环检查；调用元数据检查归公共基础。接入与退出样例按六模块调整，Notes 依赖显式声明，不自动启用。双语、当前来源补丁与逐文件总账同步；历史原始证据与冻结内容不改写。静态通过与真实 Agent 行为分别报告。

## N02 — Notes 与 i18n 解耦设计记录

现有 Notes 要求 i18n、活动双语三件套及双语归档。[解耦设计](designs/completed/2026_09_22-02-Notes与i18n解耦设计.md)提出 Notes 独立采用，双语时同权、退出后只维护英文，旧译文保存在 Git 历史，冻结归档继续原样保护。新增[提案记录](../.agents/notes/implemented/process/2026-09-22-notes-i18n-decoupling.zh.md)并在迁移入口提供导航；旧 implemented 决定仍描述当前实现，保留活动状态。

本项只登记设计、提案及导航材料，未修改模块依赖、工具或活动维护规则。对应入口和提案的精确补丁、哈希由[逐文件清单](files.json)维护。文档与配对检查用于核对这些材料；解耦功能、退出操作及冻结保护的行为验收仍是后续实施要求。

## N03 — Notes 独立采用与双语退出

依据[已验收设计](designs/completed/2026_09_22-02-Notes与i18n解耦设计.md)及[实施决定](../.agents/notes/implemented/process/2026-09-22-notes-i18n-decoupling.zh.md)，Notes 只依赖公共基础；双语时两语同权，单语时英文为真源。具体命令、验收结果和覆盖缺口见[实施记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fnotes-i18n-decoupling%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/notes-i18n-decoupling/acceptance.md")。

| 原要求 | 调整与理由 | 能力影响与验证 |
|---|---|---|
| Notes 强制依赖 i18n，稳定规则直接引用其材料 | 移除必需依赖，项目入口绑定可选双语范围 | 无 i18n 材料的宿主运行 Notes 基础检查及自身生命周期流程；交付关系与链接继续检查 |
| 活动扫描跳过中文和 sidecar，完整性依靠配对工具 | 从实际文件建立英文记录及伴随文件集合，拒绝残缺组合 | 孤立译文、sidecar 及半套配对不因范围缩小而消失；双语范围内缺少全部伴随物仍由 i18n 拒绝 |
| 归档只接受双语三件套 | 增加英文单文件，保留原双语日期、切换行与哈希检查 | 不增加格式字段或清单版本；混合归档及新旧冻结删改负例覆盖持续保护 |
| 活动记录或冻结历史都强制保留 i18n | Notes 与公共基础承担持续保护；活动双语残片另要求 i18n | 退出预检保持只读，按实际文件和可信基线拒绝缺失保护；冻结双语历史可独立保留 |
| 活动 Notes 双语材料始终一起维护 | 同步确认并提交后，显式移除活动译文及 sidecar，修复链接 | 旧译文留在可恢复 Git 历史；单语维护后从当前英文建立新配对；不改变普通文档保留旧译文的规则 |
| 验收只覆盖 Notes 加 i18n 的宿主 | 增加单语新建与已有宿主、完整退出、部分退出、重新采用及干净 clone | 实际移除 i18n 工具并运行剩余检查；负对照验证检查没有被空命令或范围修改绕过 |

原 proposed 记录移入 implemented，保留最初日期与决定理由；五份被局部替代的旧记录增加当前决定引用并继续活动。旧冻结正文、源快照和历史原始证据保持不变，归档入口规则随受支持格式更新。当前目标、原文与精确补丁由逐文件清单维护，不用旧验收证明本轮行为。

## O02 — 已完成设计归集

13 份已有实施与必需验收证据的设计移入 [completed](designs/completed/)，未完成设计留在 designs 根目录；[Markdown 模块设计](designs/2026_09_22-01-Markdown模块引入与渐进式披露设计.md)仍缺少其要求的真实 Agent 行为验收。归类依据现有实施记录，不把设计确认等同于实施完成。文件名和正文结论保留，仅修复移动所需的相对链接及入站引用；[迁移规则](AGENTS.md)与[材料归属决定](../.agents/notes/implemented/process/2026-09-17-migration-material-organization.zh.md)维护放置约定。

双语排除项、外层验收选页和已登记目标的当前哈希与精确补丁跟随新路径；Markdown 递归检查范围继续覆盖 completed。来源原件、原始结果、日志、历史补丁和冻结材料保持字节不变；活动文档、双语确认、来源检查及迁移设计的断链和硬换行负例验证此次整理。

## K01 — OpenKnowledge 无服务借鉴设计

[设计](designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md)将借鉴范围限定为 OKF、按需扩展的 JSON Schema、静态骨架、动态方法及 seed/lint 职责。上游方法依赖项目服务，不能原样用于原生文件工作流；设计要求保留调查与刷新方法，并适配工具调用和间接服务前提。现有模块写作契约、Notes 生命周期、双语和冻结历史保护继续由其原归属维护。

本项新增[提案](../.agents/notes/proposed/process/2026-09-22-open-knowledge-headless-reuse.zh.md)、设计入口和[来源调研](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fsource-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/source-review.md")，只记录设计及上游实验，没有交付目标工具或适配后的 Skill。已有模块组合与写作契约决定继续有效，没有决定被替代或归档。入口与提案由逐文件清单及精确补丁追踪，既有变更历史保留；调研 JSON 保持原始字节。文档检查只验证此次材料，真实宿主初始化、生成与刷新仍按设计另行验收。

## K02 — 独立 seed/lint CLI 架构

在[已有设计](designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md)中固定单 npm 包、`bv seed` 与 `bv lint` 两个命令、项目配置、Pack 资源及文件处理与文档规则的边界。可执行名称取自 BelVeth，项目名保留 `belveth-repo-seed`，npm 发布包名单独确定。上游 seed 的初始化前提、Skill 安装耦合及 lint 的报告语义需要明确适配：新项目由 seed 创建最小配置，已有材料保留；lint 只读，以 `0/1/2` 区分通过、文档问题和未完成检查。完整配置兼容、自动修复、服务配置与动态插件不进入首版接口。

本项更新原提案及其双语配对，保留模块写作契约和既有能力归属，没有新增或归档 Note。来源清单保留 K01 并更新提案的当前精确补丁；原始调研证据不改写。架构、包布局和验收要求均为待实施内容，文档检查不证明独立包已构建或真实安装成功。

## P05 — 接入说明归并

独立 adoption 三件套的说明合入现有使用入口，移除该文件及其扫描配置、验收复制项和当前精确补丁；接入、退出、替换及历史保护能力保留。文件归属依据[能力维护决定](../.agents/notes/implemented/process/2026-09-21-capability-maintenance-ownership.zh.md)，当前目标哈希和补丁由逐文件清单维护。既有设计与报告只修复必要导航，来源、原始运行结果、日志及冻结材料保持原字节。

| 原说明 | 当前归属与保留要求 |
|---|---|
| 选择能力、首次复制 | [根 README](../README.zh.md#adopt-modules)：项目入口引入模块，稳定材料原样交付，保留许可与宿主记录 |
| 合并宿主配置、绑定事实与任务路由 | [宿主配置](../packages/cli/README.zh.md#adopt-modules)：新旧项目分别处理依赖、锁文件、工程配置、业务命令及真实事实，不用模板覆盖既有内容 |
| 配置范围与检查 | [宿主检查](../packages/cli/README.zh.md#configure-checks)：按已选能力装配检查，不将 seed 专用检查交给宿主；专项范围语义引用原有规则 |
| 初始化与验证 | [宿主验证](../packages/cli/README.zh.md#configure-checks)：实际执行文档操作、比较交付材料，分别报告文档与业务结果；双语及封存验证按所属规则执行 |
| 退出与替换 | [能力工具](../scripts/maintenance/README.zh.md#exit)：显式保留集合、可信基线预检、内容归属、保护验证和局部恢复；替代方法须实际承担消费方保证 |
| 验收覆盖范围 | [独立采用验收](../packages/cli/tests/adoption/README.zh.md#adoption)：实际宿主、负例、生命周期及未覆盖范围，脚本演练不冒充 Agent 行为证据 |

双语发现测试将被删除的根文件移到范围外样例，保留断言数量；迁移外层验收从实际剩余入口复制材料。文档聚合、类型与工具检查及迁移外层验收验证新的归属和入口，不改能力工具的行为或重放历史业务结论。

## E01 — 删除无消费材料

依据[清理决定](../.agents/notes/implemented/simplification/2026-09-22-remove-unconsumed-material.zh.md)，从 AGENTS 静态入口和 SKILL 动态方法追踪实际命令、导入与样例读取，删除无消费代码和重复导航。完整范围、证据与实际检查见[审计记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fentropy-reduction%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/entropy-reduction/acceptance.md")。

| 原材料与要求 | 调整及理由 | 能力影响与验证 |
|---|---|---|
| Guide 配方导航重复现有入口，无活动入站引用 | 删除两语正文与 sidecar；当前清单及三个对应补丁同步撤下，历史 Markdown 入站仅修复目标 | Guide 入口直接维护规则、模板与宿主导航；保留来源原文和既有证据 |
| 共享解析与配对库保留无调用 API，简报重复实现记录解析 | 删除闲置扫描器、配对原语和链接改写 API；实际调用直接使用公共 GFM 和正式 sidecar 解析器 | 保留消费者覆盖；简报显式及自动发现都拒绝畸形记录，不静默跳过 |
| Notes 返回无人读取的日期，迁移工具暴露无外部消费的声明 | 删除重复派生字段、多余导出及未读类型字段 | 保留文件名校验、实际 CLI 和来源 JSON 元数据 |
| 接入验收反复输出固定人工评审判词 | 删除固定数组和专用输出字段，历史判定保留在原语义审查 | 继续执行真实 Guide 命令、业务保护、状态检查和生命周期记录 |

补丁与哈希按当前目标更新，保留原来源和 changeHistory。测试支持、脚本加载的样例、入口可达的规则与方法以及历史保护材料继续服务当前工作流；原始来源、日志与 JSON 保持原样。已有 OpenKnowledge 改动由其原任务维护。

## K03 — 统一知识框架与可选插件

[框架设计](designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md)以 OpenKnowledge 抽取的能力为基础，将现有 seed 能力选择性地作为插件接入。插件按需提供骨架、方法与单文档／多文档检查；项目 `.belveth/config.yml` 的插件配置同时驱动 seed 和 lint，OKF 成为纳入管理知识的基础约束，配置与 Skill 资源保持自身格式。工具目录从上游 `.ok/` 适配为 `.belveth/`，Skill 默认位置保持 `.agents/skills/`。

`codebase-wiki` 承担首个领域场景，Reference 与 Guide 方法增强对应页面，Notes 和 Postmortem 保留独立记录职责，i18n 与链接检查作为专项能力。拟调整的是未来接入和执行方式；既有模块组合决定仍记录已实现行为，不因设计方向确认而归档历史或删除旧工具。各插件字段、首批交付集合与命令边界中尚未确认的细节列为开放事项。

本项更新原提案及双语配对，保留 K01、K02 历史和当前精确补丁；新增[源码与依赖分析](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-source-map.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-source-map.md")及[静态导入原始结果](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-rule-imports.json#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-rule-imports.json")。分析区分规则所需依赖、产品集成、构建交付和目标适配；19 个源码文件、14 个直接包的统计只针对标明的规则 import 范围。既有实验 JSON 不变，文档与来源检查不构成目标 CLI、插件或真实 Agent 验收。

## L01 — 脚本职责归位

依据已确认的职责划分，将模块交付检查和宿主只读退出预检归入 `scripts/module-checks/`，将独立接入、生命周期演练及样例归入 `tests/adoption/`。公共 Markdown 解析与条件引用归入 `scripts/markdown/`，仓库文件发现归入 `scripts/repository/`，仅由 i18n 测试使用的清理工具归入 `scripts/i18n/`；撤销原 capabilities 与 shared 目录。公开命令、模块依赖、工具行为和历史保护契约保持不变。

交付清单明确 foundation 与 i18n 的新文件归属，受管理范围、TypeScript 检查和来源发现纳入验收新位置；交付材料不得依赖 seed 专用检查或验收目录。导入、临时宿主复制、退出处理和错误注入同步调整，以独立宿主的真实流程验证交付完整性。文档说明分别归入[模块检查](../scripts/maintenance/README.zh.md)、[接入验收](../packages/cli/tests/adoption/README.zh.md)与各领域入口。原 shared 说明的解析、发现、条件引用、清理职责和调用方验证要求全部迁入相应说明。

当前来源条目保留 original、历史变更和移动前目标，新目标及精确补丁按字节更新；被拆分的说明保留原历史来源，新的验收说明单独记录。历史 Markdown 只修复有效链接，来源快照、原始输出和冻结 Notes 不改写。本次已有 OpenKnowledge 改动保持原样。实际命令、结果与覆盖限制由[本轮实施记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fscript-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/script-layout/acceptance.md")维护。

## K04 — 先抽取独立 CLI，再整合现有能力

[第一阶段设计](designs/completed/2026_09_23-01-OpenKnowledge独立CLI抽取设计.md)收敛为上游 seed、lint、codebase-wiki 和 Wiki／OKF Skills 的独立抽取与必要适配。保留 `bv`、`.belveth/`、OKF 基础约束和成熟规则栈；Pack 为普通数据，规则为普通函数。现有能力归属、通用插件注册与生命周期后置，总体方向仍由 K03 保留。

第一阶段以 `content.dir`、`pack` 和可选 `schemas` 取代尚未交付的插件配置；明确首次 seed 选择、配置冲突、`.belvethignore` 和 `project-no-mdx` 接入。验收分独立安装、命令行为、真实 Agent 生成与刷新三层。既有工具与历史不变，不宣称已替代原能力。提案同步阶段边界，保留 K01 至 K03 的追溯；本项只形成待验收设计，不包含产品实现或运行验收结果。

## K05 — 独立 CLI 抽取与无服务验收

在 `packages/cli/` 交付 `@belveth/cli`：`bv seed` 读取内置 codebase-wiki 数据，计划后排他写入；`bv lint` 直接调用上游 OKF、Frontmatter 和 Markdown 规则，另接 MDX 项目规则。目录与配置改用 `.belveth/`，Skills 使用原生文件工具。保留单包 TypeScript 源码、GPL-3.0-or-later 许可与 NOTICE，不变更原仓库许可；移除无消费者的 Skill 分发 plugin.json，不引入运行时插件机制。

| 上游要求或行为 | 目标适配与理由 | 验证 |
|---|---|---|
| server 中的 seed 与宿主探测、服务配置及安装上报耦合 | 保留 Pack、模板与 YAML 生成，外层改为普通项目文件计划、创建和保留；写入失败立即停止并报告已完成部分 | 预览、首次创建、重复运行、路径冲突、部分失败恢复 |
| Wiki 路径含 wiki 前缀，首页缺类型；根占位页的 title 与一级标题重复 | 路径相对内容根，补充 Overview 类型，保留 title 并去掉重复标题 | 新骨架直接 lint 通过，无 wiki/wiki |
| 上游规则包装吞掉异常，unified-lint-rule 还会将异常转成普通诊断 | 单独保留规则执行错误并在解析管线后抛出，入口归入失败；无效 Schema 显式报告 | 故障注入、缺失及不可编译 Schema 返回失败 |
| 无效文档 YAML 可被当作空对象 | 先检查 YAML 语法、重复键与映射类型，作为文档问题报告 | 文档语法负例退出 1，工具配置错误退出 2 |
| 产品配置支持多层覆盖，完整 lint 与产品扫描范围不同 | 单项目严格配置，共用显式文件与目录的范围，项目 ignore 与 MDX 检查明确执行 | 路径、空范围、映射覆盖、ignore 继承与 MDX 正反例 |
| Skill 依赖 MCP、服务预览与链接索引 | 保留调查、范围及页面确认、来源、profile、刷新和日志方法；改用原生文件与 bv lint，声明图谱和事实核对限度 | 格式检查、隔离宿主生成和真实代码变更刷新 |

逐文件上游原文、目标、哈希和补丁进入清单，来源基线固定为 `d167c0252601810781c408417c65b215ccee846f`。原有代码和历史不改写；工作区新增包入口与检查接入不改变既有工具职责。具体版本、操作和覆盖限度见[本轮验收记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-acceptance-20260923%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-acceptance-20260923/acceptance.md")。

## K06 — 内置 Pack 文件树解耦设计

[文件树设计](designs/completed/2026_09_23-02-内置Pack文件树解耦设计.md)将 codebase-wiki 的维护入口从 TypeScript 内容常量调整为拟交付的 Markdown／YAML 资源树，资源相对路径直接对应 content.dir 内的目标。选择文件树而非额外 pack.yml 映射，减少当前一一对应资源的重复维护；配置仍按参数生成，Skills 安装保持原样。

本项只形成待验收设计并同步提案，未修改产品代码或创建 Pack 资源。实施须证明迁移前后输出字节一致、资源修改可生效、预览及文件保护不变，以及仓库外安装包含隐藏目录资源。不引入本地自定义 Pack、模板引擎、自动升级或 AGENTS.md 知识入口。

## K07 — 内置 Pack 文件树实施

按[文件树设计](designs/completed/2026_09_23-02-内置Pack文件树解耦设计.md)，将现有 TypeScript 常量实际生成的 12 份 Wiki 文件原样迁入 `packages/cli/assets/packs/codebase-wiki/`，包括 5 份目录说明、5 份模板、首页与日志。`pack.ts` 改为读取普通文件树，包含隐藏目录并保留 Buffer 字节；拒绝符号链接与非普通文件。seed 将相对路径放到 content.dir 下，先完成资源读取和路径计划，再沿用原有创建／保留逻辑。

迁移前后的 16 份生成文件（含配置和 Skills）路径及 SHA-256 一致。独立安装实际包含 12 份 Pack 文件，其中 10 份位于隐藏目录；安装后的输出再次与基线一致。隔离测试修改资源、新增模板后无需重新构建即可改变新项目结果，不可读资源在写入前失败。预览、重跑、配置和 Skills 行为继续由原测试验证，详见[验收记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fpack-tree-20260923%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/pack-tree-20260923/acceptance.md")。

本次没有改写 Pack 正文，没有增加自定义 Pack、变量替换、自动升级或 AGENTS.md 入口。历史上游 starter.ts、第一阶段映射与验收记录不变；新的资源条目以本次迁移前生成文件为字节来源，关联原 Pack 实现快照及既有 OpenKnowledge 来源。当前 pack.ts 的补丁保留从原常量到读取器的演进，不能将读取器误认为上游原样实现。

## L02 — Legacy 独立包与手动接入设计

[独立包设计](designs/completed/2026_09_23-03-Legacy独立包与手动接入设计.md)定义工具留在安装包、规则与模板手动接入的交付方式。工具安装位置与宿主项目分离，保留旧配置和行为，仓库记录及迁移证据不作为运行依赖。相较向宿主复制整套工具源码，依赖包承担工具升级，宿主仍维护自己的材料和配置。

本项仅新增待验收设计、双语提案和迁移导航，保留现有实现及历史记录。未来实施必须覆盖仓库外 tarball 安装、手动接入、Git 配对与冻结历史、显式项目选择和失败场景；文档检查不能证明独立包已可运行。

## K08 — CLI 测试承接与独立安装验收修订设计

[测试修订设计](designs/completed/2026_09_23-04-CLI测试承接与独立安装验收修订设计.md)将当前主要流程测试补充为上游行为承接、CLI 适配契约与独立安装验收三层。相关上游案例逐项记录保留、适配或不适用；新增目标契约单列本地补充。保留 node:test，不引入完整服务测试环境，避免将源码复用等同于测试语义完整继承。

包内 test 拟先构建，规则异常需贯通到最终失败结果、退出码和实际覆盖统计；权限用例缺少非 root Linux 条件时报告未覆盖。真实 tarball 安装验收不得链接工作区依赖，失败与依赖获取受阻需如实报告。常规测试和安装验收分别提供入口，完整验收串联两者。本项仅形成待验收设计、同步提案与追溯，不修改测试或产品实现；历史验收证据保持原样。

## L03 — Legacy 独立包实现与安装验收

按[独立包设计](designs/completed/2026_09_23-03-Legacy独立包与手动接入设计.md)，旧工具、规则源文件、模块清单和接入测试归 `packages/cli`；根目录维护宿主配置、仓库记录和来源证据。`bv-legacy` 选择目标项目后执行包内编译产物，源码位置不再决定宿主位置。运行依赖随包声明，检查缺少配置时失败，不使用示例回退。

模块清单分别声明源码归属与手动接入材料。构建从规则源生成材料，机械调整工具源码链接和对应配对哈希；宿主复制材料并调用已安装工具，不复制执行源码。合并驱动由用户显式通过 `sh` 注册，避免依赖包归档中的执行位。Git 配对、索引、快照和归档仍属于目标工作树，普通检查不写安装目录。

旧源码路径的调用改为包入口，根维护命令保持职责；Notes 隔离验收归包内接入测试，运行工具不导入验收设施。原有单元测试保留，接入和生命周期演练改用独立 tarball；另行验证 npm 无安装脚本安装、跨目录调用、worktree、参数错误及包目录不变。根规则目录保留普通文件，手动同步包内材料并逐字节核对，不删除目录或替换 symlink；实际结果分别记录，历史日志、来源原文和冻结 Notes 不改写。

## K09 — 公共契约与 Pack 静态规则规范设计

[静态规则规范](designs/completed/2026_09_23-05-公共契约与Pack静态规则规范设计.md)将框架公共 OKF 契约与 Pack 专属方法分离：项目 .belveth/SCHEMA.md 承载公共规则，内容根及各级 .belveth/SCHEMA.md 承载 Pack 与目录要求，具体任务流程按需链接。规则与方法不再以 Wiki／OKF Skill 交付，逐项映射原内容归属，取消安装与 --skills-dir；知识查阅和知识维护使用不同阅读路径。

content.dir 限定为项目内的非根内容子目录，以隔离公共与 Pack 契约；现有根目录配置报错并明确迁移要求，不自动搬迁。根 AGENTS 本轮手动接入，自动接入保留 TODO；已有规则、正文和旧 Skill 不自动覆盖或删除。隐藏目录资源不参与知识 lint，但需验证链接、完整交付与实际 Agent 阅读路径。本项仅形成待验收设计和提案说明，没有修改产品实现或已有验收证据。

## L04 — Legacy 生成别名范围与真实 clone 恢复

根 `docs/` 与 `scripts/` 的生成文档别名退出双语维护，包内真实源文件继续完整检查，Markdown 链接检查保留原范围。源文件的配对确认进入正常 Git 历史，避免将未跟踪生成副本作为恢复基线。已批准的范围补丁与实际结果见[最终验收](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-package%2F20260923-final-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-package/20260923-final-acceptance.md")。

隔离仓库验收保留 symlink，使用 `git clone --no-local` 创建不含私有配对快照 refs 的新 clone，重新安装和构建后验证源文件索引、历史恢复及生成别名确认拒绝。50 次命令验证通过；设计归入 completed，相关 Note 转为 implemented，独立理由仍有效的旧记录保留。

## L05 — Legacy 指引与材料路径一致性

可复用 Skills 与 Notes 规则以 `bv-legacy` 调用工具，项目组合检查仍由项目入口绑定。配置引用保留宿主路径；源码链接在构建交付材料时指向安装包，仓库实施记录引用当前源码归属。活动配对注释移除已失效的根脚本命令，交付侧的配对示例改为宿主副本路径，防止把包内维护路径带入独立宿主。

修改先落在包内规则源文件，再构建并手动同步根材料。安装包验收检查交付的配对命令和类别源码链接；活动 Notes 保留决定理由并修正路径，冻结归档及既有历史证据保持原文。

## L06 — 迁移验收输出归属

仓库迁移验收将临时结果写入 `migration/.artifacts/acceptance.json`，与维护脚本归属一致；Legacy 包的验收结果仍归 `packages/cli/.artifacts/`。调整仅改变输出路径，不改变验收流程与结果格式，既有历史记录保留当时路径。

## L07 — Legacy 宿主配置与根 scripts 移除

三个宿主清单迁至 `.belveth/legacy/`，保留内容格式与宿主根相对路径，不读取旧位置或包内示例。包内同结构示例归入能力清单；工具、合并驱动及配对的工作区、索引和历史读取采用同一新位置，CLI 配置独立。

手动接入材料不再包含 `scripts/`。宿主规则链接安装包内的工具说明，包内说明链接源码或相邻说明，并以 `<host>/` 明示宿主路径。内部翻译样例仍由安装包读取。本仓库根脚本材料别名移除，活动配置与引用同步，历史来源及冻结记录保持原文。已有接入验收使用新清单和无根脚本目录的宿主，不提供自动迁移或旧路径回退。

## L08 — 根工作区依赖与命令收敛

根目录移除七项仅由包内代码消费的解析、类型及测试依赖声明，保留 `@belveth/legacy`、`tsx`、`typescript` 和 `@types/node`。包内依赖声明保持原归属；共享工作区安装目录保留。根 TypeScript 配置独立声明现有编译选项，只选择迁移脚本作为入口，避免继承产品包配置。

Notes 与独立安装验收的根命令转发给 legacy 包已有命令。能力退出预检继续在调用者工作目录运行，保留 `--host .` 语义；仓库迁移命令仍归根工作区。本调整不改变检查或验收业务逻辑。

## L09 — 根 README 产品与开发入口

根 README 先按用途并列引导 CLI 与 legacy 的独立采用，再说明本仓库开发。安装与使用细节继续归包内入口；宿主业务语言与工作区工具链分开说明，保留本地 tarball 安装事实及各包许可。文档维护区分可复用规则源、生成别名和根 README、CLI 文档、实际 Notes 的各自归属；检查表补齐现有 CLI 构建和 legacy 独立安装验收入口。原有导航锚点保留，不改变命令实现。

## L10 — 结束 DSH 持续目标追溯

DSH/legacy 引入收束为冻结历史，保留来源提交、许可、快照、补丁及验收证据。旧条目原样归入 `historicalFiles`，停止比较当前目标和要求新增 legacy 文件登记；CLI/OpenKnowledge 活动条目保持原检查。普通 legacy 与工作区开发不再刷新 DSH 补丁、目标哈希或本总账。未来主动引入上游改动时单独记录该次来源；边界见[收束记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-package%2F20260923-dsh-provenance-closure.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-package/20260923-dsh-provenance-closure.md")。

## K10 — CLI 测试承接与独立安装验收

按[测试修订设计](designs/completed/2026_09_23-04-CLI测试承接与独立安装验收修订设计.md)承接固定 OpenKnowledge 基线的相关行为断言，沿用 node:test。配置发现保留原输入与预期；HTTP Schema 案例提取纯校验，CLI 的执行失败、范围及文件保护按既有抽取约定适配。[逐案例表](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-tests-20260923%2Fupstream-cases.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-tests-20260923/upstream-cases.md")记录每项去向及理由；未找到上游直接规则用例的边界明确标为本地补充。

包内 test 先构建，根 test:tools 移除重复构建。新增真实 tarball 安装验收与完整入口；产物、日志归 packages/cli/.artifacts，权限条件不足报告 uncovered。故障注入仅存在于测试构建；未新增运行参数、生产插件机制或服务依赖。活动 CLI 目标与补丁按本条更新，DSH historicalFiles、旧上游快照及历史验收原件保持不变。[验收记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-tests-20260923%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-tests-20260923/acceptance.md")维护本轮结果。

## K11 — 公共契约与 Pack 静态规则实施

框架单独交付公共 OKF 契约，Pack 文件树交付入口、首次生成与刷新流程及五类目录契约。旧 Skill 和参考文件的逐项去向、去重与歧义处理见[来源映射](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fstatic-contracts%2Fsource-mapping.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/static-contracts/source-mapping.md")。普通页面审查与整库完成标记分开；profile 改变触发重新调查覆盖。

seed 取消 Skill 安装及 --skills-dir，按文件保护项目公共契约和 Pack 资源；配置边界拒绝解析到项目根或既有 lint 排除的工具目录。根 AGENTS 只提供手动接入指引，不自动写入。知识 lint 不解析 Markdown 契约；独立安装验收单独检查资源路径、字节和链接。实际检查、Agent 演练及未覆盖范围见[实施记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fstatic-contracts%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/static-contracts/acceptance.md")。

活动 CLI 清单继续维护当前源文件及差异；退出交付的三份 Skill/参考条目转为 historicalFiles，保留其上游原文、旧补丁和退出前目标哈希。该处理只冻结已删除的交付文件，不结束其余 CLI 追溯。新增契约与方法记录原适配版快照及固定上游关联；本轮之前的快照、历史输出与冻结 Notes 不改写。现有 proposed Note 仍拥有后续能力整合的独立理由，本轮只更新其中静态交付实现，无完整替代或归档。

## K12 — Pack 入口片段归属

codebase-wiki 在 `.belveth/entrance-snippet.md` 维护合入宿主根 AGENTS.md 的入口文字及路径调整规则。CLI README 保留通用手动接入操作并链接 Pack 归属，Pack SCHEMA 的接入路由指向片段；原入口正文原样迁移，避免多个 Pack 的专属文字集中在 CLI README。seed 继续原样复制资源并保护已有文件，不增加合并机制、语言选择或多 Pack 同时启用。

独立安装验收增加默认、非默认与嵌套内容根的片段合入和链接核对，验证重跑保留宿主根指令及已编辑片段。来源对应、实际验证和覆盖边界见[入口修订记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fstatic-contracts%2Fentrance-snippet-20260924%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/static-contracts/entrance-snippet-20260924/acceptance.md")。本轮不调整 i18n 清单，仅同步原有双语文档；前序验收输出保留原版本结果。

## K13 — 固定 MVP 知识维护设计

[MVP 设计](../docs/designs/2026_10_16-01-BelVeth-MVP知识维护设计.md)将当前集成范围限定为 Wiki、Notes 与 i18n 的固定组合，明确分层 CLI、五类知识正文、宿主配置及维护验收要求。插件接口与通用组合后置，文档维护详情归提交信息，log.md 作为可重建索引。本文及[新提案](../.agents/notes/proposed/architecture/2026-10-16-belveth-mvp-integration.zh.md)记录目标设计，不代表产品实现或运行验收已完成。

原无服务框架提案增加当前 MVP 方向的双语交叉引用，保留此前动机、交付证据及原有未提交内容。该提案仍在 CLI/OpenKnowledge 活动追溯清单内，因此同步正文补丁与目标哈希；不修改 DSH 冻结追溯、已封存 Notes 或产品实现。

## K14 — Legacy 能力直接并入 CLI

[统一 CLI 决定](../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.zh.md)将公共文档、Notes 和 i18n 接入同一可执行包。CLI 解析参数并呈现结构化结果；领域函数显式接收宿主路径。有限 `checks` 选择保留原宿主范围，旧配置仍为 Wiki-only；全量检查只执行一次，保留独立失败和实际覆盖范围。

Wiki 实现从 lint 聚合中分离到 `wiki-lint.ts`，规则行为保持；新聚合不把公共 Markdown 或 Notes 误当成 OKF 内容。静态资源只有 assets 一份可编辑源，运行时只适配真实 Markdown 链接。安装后链接、字节和历史行为验证接替旧包生成链与通用模块登记。配置路径、确认与归档格式、来源许可保留，旧包源码和产物取得方式见[实施记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md")。

原有 OpenKnowledge 活动条目随代码及说明更新，拆出的 Wiki 实现登记整合前原文；DSH historicalFiles、历史补丁和固定上游快照保持不变。完整 Wiki 内容、维护索引和通用插件继续由各自提案拥有，工具整合不等于它们已经验收。

## K15 — 测试入口与维护工具归位

[测试与维护目录决定](../.agents/notes/implemented/process/2026-11-09-test-and-maintenance-layout.zh.md)将可执行测试与整仓恢复验收集中到 packages/cli/tests，仓库维护程序归入 scripts/maintenance。工作区和包使用相同的 workspace、wiki-package、host-package 验收名称，保留各自断言、输出位置及覆盖状态，不增加旧名转发。领域单元测试保持原位。

活动 OpenKnowledge 条目保留来源身份，移动目标登记 previousTarget，补丁与目标哈希按当前路径更新。历史原文、historicalFiles 和历史补丁保持不变；历史 Markdown 仅修复指向当前目标的导航，已登记导航参考随之更新哈希。[实施记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Ftest-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/test-layout/acceptance.md")维护 PDCA、独立审查及实际验证边界。

## K16 — 项目文档与交付规则分离

[项目文档归属决定](../.agents/notes/implemented/process/2026-11-09-project-documentation-ownership.zh.md)将根 docs 改为实际项目文档目录，交付规则继续由 packages/cli/assets 维护。MVP 产品设计移入 docs/designs，保留正文、状态和实施边界，只修必要链接；来源引入设计与历史证据继续归 migration。当前说明与包内规则分别声明扫描和双语范围，既有中文设计具有明确格式例外。

配对清单的可选 terminology 只选择简报术语输入，默认宿主路径及 seed 交付保持原样。仓库提示词检查通过已有项目选择参数读取包内资源。新生成记录和当前诊断不再引用固定的规则目录。活动 OpenKnowledge 条目按本轮正文与链接更新补丁及哈希，冻结来源、历史补丁和原始结果不改写。[实施记录](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdocumentation-ownership%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/documentation-ownership/acceptance.md")维护实际验收与独立审查。
