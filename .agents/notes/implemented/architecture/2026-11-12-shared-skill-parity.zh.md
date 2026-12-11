---
type: Decision
title: "九项共享 Skill 的语义对齐"
decision_status: implemented
---

[English](2026-11-12-shared-skill-parity.md) | 中文

## 问题

同名 Skill 在两个仓库里可能给出不同结果。整文件词数预算漏掉过长的包摘要。三点 Git 差异可能在两个合并基点中任选一个后成功退出，也可能隐藏子模块更新。翻译和归档流程的文字相近，判断是否写入所用的证据却不同。

## 决定

依次对照触发条件、选读材料、执行入口、输入范围、退出码和实际写入。上游基线为 DSH `fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159`（MIT），seed 原始基线为 `b1af963`。宿主选择格式、持有已有文件、按真实消费方绑定命令，并提供审查或发布基线。[来源声明](../../../../NOTICE) · [独立采用](../process/2026-09-16-independent-adopted-methods.zh.md) · [i18n 归属](2026-11-11-i18n-resource-ownership.zh.md)

| Skill | 已交付的行为及理由 |
|---|---|
| seed-maintain-docs | 宿主独立于页面元数据指定四种包类型，并按现有路径登记升级指南。lint 检查 Markdown 标题、英文包摘要最多 100 词、英文指南整份最多 500 词。包组可沿用自有导航。模型体验、限制章节、类型摘录和站点投影的专项检查绑定宿主实际消费方。 |
| seed-review-code | 共用的 change-scope 命令固定已发布变更的 base 和 head、拒绝不唯一的合并基点、标明本地检出的改动层。审查跟到受影响的消费方，包括资源生命周期和部分失败。模块职责或依赖发生变化时，核对行为归属、依赖方向与必要性。 |
| seed-verify-push | 普通推送以本地待推 OID 纳入未发布提交。已发布的栈按每层刷新后的远端 head 验证，替换 head 会使原有证据失效。测试、hooks、CI、审查状态及推送授权归宿主。 |
| seed-write-prose | 权限文案保留主体、时序、拒绝结果和已有数据的状态。README 引用 UI 的原文；改动可见标签和无障碍名称需要对应场景，已本地化的产品还要核对字典。 |
| seed-trim-reasoning | 按上下文判断搜索命中，保留事故或决定记录所引用的证据。对有歧义的文字读取范围内已有的配对文档。代码摘录先改源码，核对双侧围栏后再确认。 |
| seed-find-simplifications | 可提删无人使用的私有别名。由 manifest 动态加载的模块和面向下游插件的公开 API 即使没有本地静态调用也有消费方。 |
| seed-design-agent-tools | 首次引入时正文与 DSH 逐字节相同。只启用 docs 的宿主收到当前共享源。单个工具的说明归工具 schema，跨工具指引归系统提示词。只选 Wiki 的安装不交付共享 Skill。 |
| seed-translate-docs | 仅启用 i18n 的宿主收到手动 Skill 和调用策略。安装验收检查策略文件存在；通用元数据检查只扫描已有的策略文件。宿主沿用整文件 Git blob 和固定的快照。可预览单侧围栏变动，显式应用，再单独审阅确认。 |
| seed-notes-archive | 没有剩余约束的局部 UI 记录可归档，兼容决定及仍能防错的驳回决定可保留活动状态。整合删除已实现记录时，另一条 Note 须吸收独有内容并处理入链。可信封印只追加新组；原路径不在 i18n 范围时支持单语组。 |

依赖审查和工具说明规则适配自 MIT 许可下的 DSH 提交 `da0d9842537f4ce472691d53ad9467eaa5a0b0a8`。Seed 以宿主记录的模块边界、实际导入和包声明为据。安装包验收对照交付 Skill 与仅选 docs 时投影的共享源字节。[DSH 审查规则](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/.agents/skills/dsh-code-review/SKILL.md) · [DSH 提示词规则 P.1](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/core-guidelines/prompt.md#p1) · [打包验收](../../../../tests/acceptance/package.ts) · [来源声明](../../../../NOTICE)

[包文档和迁移指南检查](../../../../modules/doc-conventions/src/checks/run.ts)从普通 lint 聚合运行，仅对宿主采用的格式生效。宿主可保留原目录并逐页启用。再次 init 保留宿主编辑。[按任务接入决定](2026-11-13-user-journey.zh.md)提供 resources diff，对照当前投影并审阅合并。[审阅交付资料](../../../../docs/user/README.zh.md#review-resources)

DSH 的持久化文档有三个不同的产物。变更记录关联兼容决定、前序记录及快照。发布比较需要标签链和可重建的 schema 差异。历史格式参考需要版本化根类型及全部可达类型。Repo Seed 没有 DSH Session 读取器、发布目录或网站投影。采用方按自身生成器、版本和消费方绑定检查，声明兼容前须通过真实入口读取受支持旧数据。文档站所有者检查来源选页、双语路由、构建结果、图片、锚点及未公开内容。[审查规则](../../../../modules/writing/assets/skills/seed-maintain-docs/references/review.md#persisted-format-changes) · [网站发布](../../../../modules/writing/assets/skills/seed-maintain-docs/references/website-sync.md)

## 考虑过的替代方案

完整复制 DSH 脚本会把其包注册表、网站路由、Session schema 和发布目录施加给无关宿主。只改文字会保留已知漏检。共享实现对具有同一可观察契约的行为增加校验，宿主专属行为留给实际负责方。改变翻译哈希、因改动琐碎直接删除已实现 Note 或替换冻结封印，需要另作兼容决定并验证恢复。

## 验证

| 证据 | 实测结果 |
|---|---|
| 包文档 | 区分包组和叶包后，DSH 的 424 对共 848 页均通过 seed 检查。真实安装 CLI 接受 100 词摘要，拒绝 101 词。仅在围栏中伪造 Summary、在围栏中伪造下一个 H2 使超额词数漏计，两种反例均通过上游摘要专项和 doc-quick，seed 均检出。普通项目首页按需登记。 |
| 审查范围 | 两边遇到多合并基点均停止。测试与临时裸远端覆盖改名、复合工作树、Git 配置隐藏的子模块指针、更换基线、审查其他 head 时的本地修改和两层栈重写。过期 lease 失败，两个远端 ref 均保持原 OID。注入另一仓的 Git 目录、工作树和索引后，seed 仍报告指定宿主的状态。 |
| 编辑判断 | 两位独立 Agent 分别读取 DSH 与真实初始化的 seed 宿主，对同一组七题都保留权限保证与事故证据、区分私有别名和动态及下游消费者、延后越界 UI 修改，并识别提前释放流和重试重复追加。两者都选用 seed-design-agent-tools 设计限量日志读取。11 条相同的搜索式命中 README 变更叙述和事故引文，仅前者需要改写。 |
| 升级与持久化 | DSH 与 seed 均接受 500 词指南、拒绝 501 词和缺少 Migration 章节的指南。在 DSH 临时检出中分别移除三类记录的一份必要 schema，三条官方检查均退出 1 并指出具体文件。DSH 的 doc-quick 通过全部 21 项，doc-sync 通过全部 43 项，含网站构建与投影。其持久化、旧版编解码器、翻译和归档专项测试通过。 |
| 翻译与封存 | 对已确认配对仅修改单侧共享围栏，DSH 简报及显式应用均退出 2，对侧和记录字节保持原样。seed 预览只读，显式应用更新对侧，重新确认前检查报告漂移，确认后两条哈希分别等于两侧 Git blob。一对符合条件、另一对不完整时，预览退出 2 且无写入；显式应用也退出 2，但已更新符合条件的对侧，两对的记录均维持原状。DSH 活动记录使用章节哈希，归档却要求两枚整文件哈希，历史三文件例外仅属于该仓库。seed 保留旧封印并支持单语组。 |
| 恢复与合并 | 两边的检查均区分暂存字节与工作区漂移，并拒绝错指的语言链接、缺译文和仅重命名源文件。DSH 接受省略切换链接的指定生成英文页，seed 检查退出 1。已提交确认基线时两边都可为正文变化生成简报。刚确认但未提交的基线在 seed 可用，DSH 简报则退出 2，直至提交已确认正文。Git 原生合并 DSH 记录的不同章节修改时得到精确预期记录，同章节冲突。seed 使用显式安装的三方配对驱动，无法证明安全时保留冲突。 |
| 宿主安装 | 真实 tarball 验收覆盖仅 docs、完整、仅 Wiki 三种安装，点验手动调用策略，并保留宿主定制进行审阅刷新。接入矩阵另演练新建和已有 Python 宿主；预备拷贝与脚本内置判断覆盖的路径与真实 init 和独立盲测各有不同。 |

[安装包验收](../../../../tests/acceptance/package.ts) · [工作区与恢复](../../../../tests/acceptance/workspace.ts) · [Notes 生命周期](../../../../tests/acceptance/adoption/notes-acceptance.ts) · [Python 宿主](../../../../tests/acceptance/adoption/acceptance.ts)

## 影响

完整 lint 或点名父目录的 lint 均会报告已登记英文页缺失或未进入 docs 范围。单独点名中文页时，格式检查仅查该文件；独立启用的配对检查仍覆盖整对文档。未登记格式的宿主沿用现有行为，包括无效词数配置退出 2。冻结、保留和翻译确认格式继续兼容已有宿主。范围报告只读，其中的本地路径只代表这份检出。普通 CLI 操作读取所选项目前清除继承的仓库局部 Git 上下文，并保留位于该工作树 Git 目录内的索引，包括 commit -a 钩子使用的 index.lock；合并命令保留 Git 的临时索引和对象上下文。配对确认在保存快照前检查 sidecar 写入路径，机械更新拒绝软链接目标及父目录。自动简报发现未登记的源文及译文残留，报告不完整配对并遵守排除配置。包摘要标题须唯一，范围内的中文叶包也适用。

盲测只覆盖一组题目。跨运行时自动选择、首轮 token 数、线上 GitHub 审查及 CI、Windows 实机和消费方生产部署仍未经验证。文档格式通过后，译文忠实性及特定下游应用能否成功迁移仍需分别取证。
