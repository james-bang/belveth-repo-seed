# 四类 SCHEMA 方法蒸馏与来源

- 日期：2026-09-16
- 调研来源：`27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb`。前三批来源 `c291e7961a515f6d7af9304e7fd1d257929aef26` 保持原身份。
- 变更编号：S01；[已验收设计](../../designs/completed/2026_09_16-01-四类文档SCHEMA与方法蒸馏设计.md)、[逐文件清单](../../files.json)、[实际验收](schema-acceptance.md)。

## 来源保存

以下 20 份原文通过 Git 按固定提交完整导出，路径保留在独立版本目录。它们是只读证据，不是 seed 或宿主的活动指令。清单 references 的 sourceCommit、sourcePath 与 hash 记录每份来源；旧快照、旧来源身份和既有验收报告均不覆盖。DSH 没有可直接复制的完整模块 SCHEMA，新增 SCHEMA 的 original 为 null，方法级派生关系由下表维护。

- [文档规则](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/AGENTS.md.txt)
- [文档工作流](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/skills/dsh-doc/SKILL.md.txt)
- [证据审查](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/skills/dsh-doc/references/review.md.txt)
- [页面层次](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/skills/dsh-doc/references/structure-hierarchy.md.txt)
- [文字完整性](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/skills/dsh-prose-standard/SKILL.md.txt)
- [声明归属决定](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/notes/implemented/process/2026-08-03-package-anchored-subsystem-pages.md.txt)
- [存储参考](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/subsystems/storage.md.txt)
- [类型摘录检查](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/scripts/verify-type-equiv.ts.txt)
- [生成区维护](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/scripts/gen-cordis-catalog.ts.txt)
- [扩展教程](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/user/develop/basic/tool.md.txt)
- [代理参考](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/user/guide/network-proxy.md.txt)
- [示例类型检查](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/scripts/doc-typecheck.ts.txt)
- [新增包配方](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/cookbook/adding-a-package.md.txt)
- [数据格式配方](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/cookbook/adding-a-session-format-version.md.txt)
- [协作配方](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/cookbook/responding-to-pr-review-on-a-stack.md.txt)
- [复盘入口](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/postmortem/README.md.txt)
- [复盘 0001](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/postmortem/0001-acp-default-export-drops-inject.md.txt)
- [复盘 0002](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/postmortem/0002-js-expression-disabled-filesystem-tools.md.txt)
- [复盘 0003](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/postmortem/0003-web-agent-gui-feedback-loop.md.txt)
- [复盘 0004](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/postmortem/0004-landlock-partial-notice-misclassified-child-failures.md.txt)

## 逐条蒸馏

上游规则、样例归纳、工具边界与 seed 新约定分别标识。样例说明方法的适用条件，不把单篇文章的章节或业务保证提升为普遍强制标准。下表“验证”说明实际采用的核对方式，完整结果和未覆盖分支由验收记录维护。

| 条款 | 性质与来源 | 原要求或观察 | 活动目标 | 调整理由与能力边界 | 验证 |
|---|---|---|---|---|---|
| S1 | 上游规则；[声明归属决定](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/notes/implemented/process/2026-08-03-package-anchored-subsystem-pages.md.txt) | Decision：声明包拥有页面，调用方链接；摘录唯一归属 | Subsystems §1：按声明方职责归属；内部实现不穷举 | 去除 DSH 包组映射、豁免表和专用归属检查器，保留可审查归属 | 子系统演练核对纯函数声明位置与命令行调用方 |
| S2 | 上游规则；[证据审查](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/skills/dsh-doc/references/review.md.txt) | Evidence review：元数据、接口、运行时、测试各证明不同事实 | Subsystems §2：读取入口、声明、实现、测试及现有导航 | 不将旧 README 当更强证据；关键未知项不得推断保证 | 演练对照 summarize 与 CLI 分支，区分声明与实测 |
| S3 | 样例归纳；[存储参考](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/subsystems/storage.md.txt) | 第 11、24、47、126、130 行：释放归属、调用者排序、持久性、失败内存状态 | Subsystems §3：职责、非职责、输入输出；按需说明所有权、失败、并发、持久性 | 不复制存储业务保证；纯计算不强制持久性标题，误解风险才明确否定 | 子系统正例说明不修改输入；负例缺少布尔值拒绝约定 |
| S4 | 上游规则；[文字完整性](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/skills/dsh-prose-standard/SKILL.md.txt) | Preserve the complete proposition：保留条件、时序、负保证、后果 | Subsystems §3–4：写入成功/部分失败/排序/释放示例，摘录保留必要注释 | 将跨文字位置方法应用于子系统，不假称上游已有统一章节 | 对照 SCHEMA 中四个写入问题；语义审查适用条件 |
| S5 | 上游规则及工具边界；[文档规则](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/AGENTS.md.txt) | 接口变化同步所属页；类型检查不发现未文档化新接口 | Subsystems §5：同步维护并主动审查新增接口 | 去除 TS 绑定，不能将旧摘录一致当覆盖率 | 正例指明新增 API 需主动审查；负例检查命题不足 |
| S6 | 工具边界；[生成区维护](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/scripts/gen-cordis-catalog.ts.txt) | 文件开头说明生成两侧区域、语言链接投影与 --check | Subsystems §4：生成内容由宿主源生成并检查新鲜度 | 不引入 Cordis，且不将双语生成器误说成只生成英文 | 读取原脚本开头；确认活动 SCHEMA 无专有生成命令 |
| G1 | 上游规则；[文档规则](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/AGENTS.md.txt) | Document structure：教程与参考分离，按先修与难度组织 | Guide §1–2：受众归属、教程/参考选择、大块拆分小块标识 | 保留使用与扩展，不把所有编号步骤归 Cookbook | 教程与参考两篇分别填写，负例检查分类 |
| G2 | 上游规则与样例归纳；[扩展教程](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/user/develop/basic/tool.md.txt) | 初始插件前提、实际文件、执行与 Hello Ada 观察 | Guide §3–4：起点、工作目录、输入、动作、结果、失败恢复 | 去除 DSH 产品安装与入口，绑定宿主真实命令 | 隔离 Python 教程成功/失败步骤实跑 |
| G3 | 样例归纳；[代理参考](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/user/guide/network-proxy.md.txt) | 优先级、匹配、CIDR 限制、凭据与排查 | Guide §4：参考的行为、条件、限制与消歧示例 | 归纳参考形式，不把代理配置当所有宿主具备的能力 | JSON 整数输入参考填写接受/拒绝条件 |
| G4 | 上游规则；[文档工作流](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/skills/dsh-doc/SKILL.md.txt) | Fact-check：运行实际操作；缺少网络或密钥说明条件与验证归属 | Guide §5：逐项验证、部分验证不能冒称全部完成 | 不执行 DSH 操作；宿主无网站无需映射/发布 | 运行真实入口并记录环境；网站和凭据分支仅条款审查 |
| G5 | 工具边界；[示例类型检查](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/scripts/doc-typecheck.ts.txt) | 识别特定 TS 围栏，忽略的代码不编译 | Guide §5：适用宿主工具，类型通过不等于运行成功 | 去除 TS 围栏比例阈值与 TS 依赖要求 | 无 TS 宿主 Python 操作；机械检查与语义结论分开 |
| G6 | seed 新约定；[页面层次](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/skills/dsh-doc/references/structure-hierarchy.md.txt) | 格式按文档所属规则执行；上游无统一 Guide SCHEMA | Guide 两套模板与模块 SCHEMA 路由 | 以已验收设计新增 reference-template，不冒称原版文件 | 模板链接与双语结构检查，教程与参考分别演练 |
| C1 | 上游规则与样例归纳；[新增包配方](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/cookbook/adding-a-package.md.txt) | 步骤区分手动要求、工具自动发现、条件性布局 | Cookbook §1–3：贡献维护归属、前提、依赖有序动作与分支 | 抽象真实入口，移除产品包布局要求 | 维护配方有 cwd、输入、条件与状态观察 |
| C2 | 上游规则；[文字完整性](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/skills/dsh-prose-standard/SKILL.md.txt) | Cookbooks：前提、必要动作、真实入口、可观察验证、简明警示 | Cookbook §2–3：关键步骤与最终目标分别验证 | 补足模板提示，不复制共享文字标准全文 | 配方分别核对输入、结果和文件未改变 |
| C3 | 样例归纳；[数据格式配方](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/cookbook/adding-a-session-format-version.md.txt) | 隔离环境、不改历史、读写/兼容/恢复与最终验证，生成器非实现 | Cookbook §2–4：按实际影响备份、恢复、复跑语义；退出码不证明最终目标 | 数据迁移仅作为例子；不要求只读任务回滚或所有任务数据备份 | 演练覆盖输出清理、覆盖复跑、输入哈希；持久数据分支未实跑 |
| C4 | 样例归纳；[协作配方](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/cookbook/responding-to-pr-review-on-a-stack.md.txt) | 真实 worktree 验证；报告不是证据，状态改变重新验证 | Cookbook §5：入口变化重新执行，保留结果和覆盖边界 | 去除 GitHub stack 专属操作 | 命令结果记录与文档结论对照，不引用旧验收当当前结果 |
| C5 | seed 新约定；[证据审查](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/skills/dsh-doc/references/review.md.txt) | 运行证据与未验证条件必须区分，但未规定四个统一状态名 | Cookbook §5：未执行/受阻/部分验证/完成 | 状态名是 seed 的可读约定，不引入状态机或检查器 | 正例记录完成；反例仅写命令成功被判不足 |
| P1 | 上游规则；[复盘入口](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/postmortem/README.md.txt) | 越过防护，subtle AND systemic AND costly；与 Notes 分工 | Postmortem §1：触发三条件，普通修复与主动取舍另有归属 | 不导入 DSH 真实事故为宿主历史 | 复盘演练开篇标明假设触发与真实实验分界 |
| P2 | 上游规则与样例归纳；[复盘 0001](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/postmortem/0001-acp-default-export-drops-inject.md.txt) | 真实路径绕过、两个根因、先前理论非完整解释、陈旧构建/跳过测试 | Postmortem §2–4：观察/假设/证伪/事实，真实入口与版本，允许多个根因 | 保留诊断方法，产品 loader 事实仅为来源 | 复盘正例区分实验观察和假想影响；真实 CLI 前后对照 |
| P3 | 上游规则；[复盘入口](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/postmortem/README.md.txt) | Executive summary 在前，之后 Summary/Timeline/Root cause/Guardrails | Postmortem §3 和模板：固定阅读主线，允许按复杂度扩展 | 不提升所有样例的 Status: resolved 为强制字段 | 模板与正例均覆盖影响、时间线、机制、漏检、防护与限制 |
| P4 | 样例归纳；[复盘 0002](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/postmortem/0002-js-expression-disabled-filesystem-tools.md.txt) | 快照将 UNKNOWN_TOOL 固化为正确输出 | Postmortem §4：错误结果快照不能当正确性证据 | 不迁移产品断言，保留独立语义判断 | 反例只有测试全绿仍不通过根因防护审查 |
| P5 | 样例归纳；[复盘 0003](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/postmortem/0003-web-agent-gui-feedback-loop.md.txt) | 替代服务器不是原目标；超时非预期拒绝 | Postmortem §4：核对目标，识别真正失败原因 | 不引入网页执行链；同一真实 CLI 的 exit/stderr/result 分别核对 | 实验要求精确 stderr、退出码和空 stdout，不接受任意失败 |
| P6 | 样例归纳；[复盘 0004](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/docs/postmortem/0004-landlock-partial-notice-misclassified-child-failures.md.txt) | 平台跳过与缺失组合；确定性注入和真实组装分开；归因剩余限制 | Postmortem §4–5：实跑与跳过、真实环境与替身、剩余归因边界 | 不将演练当 Linux 隔离或平台验证 | 明确平台/网站/DSH 产品均未测试 |
| P7 | seed 新约定；[文字完整性](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/skills/dsh-prose-standard/SKILL.md.txt) | 复盘保留时间线、证据、因果、影响、防护；未定义统一完成状态 | Postmortem §5：文档完成不等于改进全部落地，演练非事故、不套 Notes 冻结 | 从证据真实性要求明确状态边界，来源中不存在的约定单列 | 演练保留待办与当前防护分别表述 |
| X1 | seed 新约定；[页面层次](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/skills/dsh-doc/references/structure-hierarchy.md.txt) | 一事实一归属、索引只说明直接子项；没有四份现成 SCHEMA | docs/AGENTS 路由、README 导航、SCHEMA 方法、template 起点 | 不新增公共 SCHEMA，避免重复规范；模块采用仍按目录选择 | 入口导航、双语与可选组合验收 |
| X2 | seed 新约定；[证据审查](../../upstream/27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb/.agents/skills/dsh-doc/references/review.md.txt) | 按读者完成结果评估，不以标题齐备判断 | 五类填写演练、明确负例、独立来源版本 | 语义审查由当前 Agent 完成，无新自动检查器 | 本次验收记录分别列操作证据、语义发现及限制 |

## 保真审查结果

逐项对照已验收设计第 3–6 节：触发、归属、读取材料、正文信息、条件与例外、维护、完成标准均有活动条款。写入操作四问、教程与参考选择、步骤结果与最终目标、复跑行为、事故正确失败原因、文档与改进状态的区别均保留。共有规则以链接复用；公开文档无本地 DSH 路径或产品业务命令。20 份来源的字节核对与文件哈希见验收证据。

未从样例推出固定人员字段、审查周期、强制统一标题、所有文章都要备份、自动来源变更检测等要求。也未把 DSH 样例全部视为已经符合其现行规则。生成器与类型检查器仅用于核对工具边界，未运行或迁入宿主。
