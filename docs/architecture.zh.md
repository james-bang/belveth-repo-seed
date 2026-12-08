---
description: "追踪 CLI 操作如何到达领域检查、交付资源和宿主文件。"
---

# Repo Seed 架构

[English](architecture.md) | 中文

## 摘要

Repo Seed 通过统一 CLI（命令行界面）初始化缺失的知识资源，检查项目文档、Notes 和双语配对。每项操作接收明确的宿主目录。宿主拥有正文、配置和 Git 历史。

## 目录

- [职责](#responsibilities)
- [模块接入协议](#module-protocol)
- [Foundation](#foundation)
- [操作流程](#flow)
- [本仓库文档](#repository)

<a id="responsibilities"></a>

## 职责

| 组件 | 职责 |
|---|---|
| [CLI](../cli/main.ts) | 确定宿主与包路径，固定组合调用和资源计划，呈现结果与退出码 |
| [Foundation](#foundation) | 六组共享文档表达、宿主访问、OKF、i18n、配置化检查与接入交付，公共结果连接操作 |
| [Docs](../modules/docs/)、[Wiki](../modules/wiki/)、[Notes](../modules/notes/) 和 [i18n](../modules/i18n/) | 维护模块入口文案、文件范围和专属资源，通过 Foundation 使用共享方法和检查 |
| [检查执行器](../foundation/src/checks/run.ts) | 独立执行传入函数，保留问题诊断与实际覆盖 |
| [接入交付](../foundation/src/adoption/materials.ts)与[初始化](../foundation/src/adoption/write.ts) | 适配安装后的链接，应用选定计划并保留宿主已有文件 |
| 宿主文件与 Git | 保留编写内容、已审配对快照和受保护 Notes 历史 |

[资源树](../foundation/assets)是交付规则与模板的可编辑源，不包含任何宿主已经完成的知识正文。安装和普通检查不注册 Git driver，注册遵循其显式流程。

<a id="module-protocol"></a>

## 接入一个内置模块

只有 `id` 必填，其余贡献按模块实际能力选择。模块在 `modules/<id>/` 拥有 `module.ts`、运行代码、交付材料与领域测试。将定义导入并加入发行清单即可接入。维护者可以从 Wiki 的资源投影或 Notes 的记录生命周期找到实际示例。[模块接口](../foundation/src/module.ts) · [发行清单](../cli/builtins.ts) · [Wiki](../modules/wiki/module.ts) · [Notes](../modules/notes/module.ts)

```mermaid
flowchart LR
    Host["Host checks configuration"] --> CLI["CLI selects registered capabilities"]
    Module["Module definitions and assets"] --> CLI
    Foundation["Foundation formats, access and i18n"] --> CLI
    CLI --> Init["init delivers and hands off"]
    CLI --> Diff["resources diff compares static copies"]
    CLI --> Lint["lint runs applicable checks"]
```

| 贡献 | 消费方与边界 |
|---|---|
| `id`、`config` | 唯一选择名、配置字段、默认值和宿主路径验证 |
| `assets`、`materials` | 模块投影声明宿主文件和可比较源；规则树指定包内源与宿主目录。配置化内容路径可以贡献首次 docs 范围 |
| `sharedMethods` | 采用共享文档方法。相同源的相同投影可以共用，竞争目标在写入前失败 |
| `bootstrap`、`entry` | 初次采用时准备宿主状态，按需给出根指引和下一项任务。没有入口时保留根文件状态 |
| `checks`、`commands` | 提供范围内检查及专用 CLI 操作。跨能力命令在应用层绑定 |

贡献 `entry` 的模块在 `modules/<id>/assets/init.md` 维护根指令和初始化任务。顶层 `markdown` 围栏提供根指令，顶层 `text` 围栏提供任务。模块为 `{{name}}` 占位符提供值。模板需要为缺失值提供文案时，使用 `{{name|default}}`。[通用初始化文案](../foundation/assets/init/common.md)由 Foundation 维护。Init 按注册顺序在 Enabled modules 下列出已选模块。各小节用模块的注册 ID 作标题，并以 `repo-seed:module:<id>:start` 和 `repo-seed:module:<id>:end` 注释划定边界。Init 规划合入时比较整个生成的根入口。宿主收到渲染后的模板内容。[模板归属决定](../.agents/notes/implemented/architecture/2026-12-08-init-guidance-templates.zh.md)

Foundation 的共享 Skill 使用 `seed-<verb>-<object>`，模块专属 Skill 使用 `seed-<module>-<action>`。Notes 维护 OKF 决定记录、附件与冻结清单。`decision_status` 与记录目录一致。宿主按正文路径采用双语维护。应用层在写封存前协调两项能力。[Notes 格式决定](../.agents/notes/implemented/architecture/2026-12-08-notes-okf-format.zh.md) · [封存命令](../cli/commands/notes.ts)

包内代码与资产由同一发行版交付。宿主维护采用的副本和自身的数据。Wiki 编写方法交付到 `.agents/references/wiki/`。配置的 `content.dir` 保存概览、日志和知识正文。[共享资源归属决定](../.agents/notes/implemented/architecture/2026-11-12-shared-assets-ownership.zh.md) · [宿主接入](../README.zh.md) · [验收记录](records/module-protocol/acceptance.zh.md)

<a id="foundation"></a>

## Foundation

Foundation 分为六组。普通函数接收明确输入，导入各组不会触发检查或宿主写入。

| 归属 | 职责 |
|---|---|
| [formats](../foundation/src/formats) | Markdown、YAML、Frontmatter、调用方提供的 Schema、链接与文档 ID |
| [workspace](../foundation/src/workspace) | 宿主路径、文件发现、配置读取及共享 Git 访问 |
| [okf](../foundation/src/okf) | 知识格式的字段、正文、保留文件及其专属 remark 管线 |
| [i18n](../foundation/src/i18n/) | 配对、已审查快照、确认、简报与合并 |
| [checks](../foundation/src/checks/) | 配置化项目检查、Skills 元数据、原生 Markdownlint 与中立结果聚合 |
| [adoption](../foundation/src/adoption) | 交付树读取、安装链接适配、文件计划及缺失文件写入 |

[公共结果](../foundation/src/result.ts)是交换约定。仓库依赖检查约束向内导入与无环关系。Formats 解释传入内容而不读取宿主；workspace 读取选定输入，不拥有 Wiki 约束或 i18n 快照政策；adoption 调用 i18n 保留文本布局地适配记录。Notes 不导入 i18n 代码，拥有主记录、不解释内容的附件与不可变封存。i18n 拥有配对格式，不理解 Notes 生命周期；应用层显式组合两者。

[包定位](../cli/package-path.ts)向 adoption 提供明确的包根。

运行设置归宿主 .agents/repo-seed-config.yml。[配置读取](../foundation/src/workspace/config.ts)负责文件访问，各消费能力校验自己的分区。[内置能力](../cli/builtins.ts)贡献配置字段、首次采用默认值及范围检查。即使未选择 Wiki，显式传入的 Wiki 字段仍由 Wiki 校验。

<a id="flow"></a>

## 操作流程

CLI 只解析一次标志，由[请求选择](../cli/cli-requests.ts)提供类型明确的操作。`--` 后的字面参数保持为路径，只读操作不能因再次解释标志而变成确认或 apply。Foundation 各组通过普通导入调用，完整依赖规则归领域决定。

CLI 解析选定宿主并调用请求的操作。初始化读取宿主配置，组合选定资源，校验计划目标并创建缺失文件。Lint 读取声明的检查和各领域范围，聚合诊断与实际执行覆盖，不修改宿主正文。

初始化通过[交接指导](../foundation/src/adoption/guidance.ts)返回按能力选择的根指令片段与剩余任务。[资源比较](../foundation/src/adoption/diff.ts)读取投影材料和 Wiki 静态资源，不准备实际 Notes 状态。它允许项目内只读别名，保留宿主文件，读取失败时保留已完成结果；当前双边差异仍需人工审阅。

根合入由 [root-integration](../foundation/src/adoption/root-integration.ts)维护：预检查入口计划，串行化协作 init 调用，先交付资源，再发布完整根文件。保留原字节及匹配入口，差异要求审阅，也可显式退出自动接入。根发布保证不使资源写入变成事务。

i18n 确认写入配对 sidecar，并把已审查正文存入宿主 Git 对象及快照 refs。简报读取最后确认版本与当前正文，其显式 apply 模式可以更新符合条件的代码围栏变化，确认仍是独立操作。新 Notes 归档由[应用组合](../cli/commands/notes.ts)按原 implemented 记录路径匹配 i18n 范围，检查选定配对的字节与相关 Note 元数据，再按可信变更前提交调用封存。目标归档 ignore 不能绕过准备检查；冻结记录只用不可变封存保护，不重新验证译文。封存后记录组不能再增加附件。机械检查通过不代表翻译忠实或 Wiki 内容有用。

<a id="repository"></a>

## 本仓库文档

仓库根目录就是 @belveth/repo-seed 包。唯一包清单及锁文件 importer 维护构建与依赖，唯一 TypeScript 项目纳入 cli、foundation、modules、tests 和维护脚本。发布白名单包含运行源码、资源与许可材料，排除根项目 AGENTS、docs、scripts、tests 及实际 .agents 数据。pnpm-workspace.yaml 仅保留 esbuild 安装政策，独立检出验收确认 pnpm 恰好发现一个包。

根 docs 描述本项目，包内 assets 定义其他项目可以采用的内容。根 .agents/references 和 .agents/skills 下的各项通过相对链接指向 Foundation 或所属模块。共享规则在实际源路径编辑并导航。根 docs/i18n 范围只选择这些路径一次，cached 检查也使用相同路径。根 .agents/repo-seed-config.yml 保留实际设置，foundation/assets/repo-seed-config.yml 是默认模板。实际 Notes 和冻结归档状态仍是 .agents/notes 下的实文件；共享 Notes 规则归 modules/notes/assets/references/notes。

Agent 与工具共用选定的[术语](../foundation/assets/references/i18n/terminology.md)及[模板](../foundation/assets/references/i18n/translation-prompt.md)。只读翻译输入别名必须解析到项目内，配置与资源写入继续拒绝软链接。其他宿主按能力获得适配链接的普通文件副本：Notes 规则及其归档 Skill、i18n 参考及其手动 Skill，加上公共方法。接入交付先投影带能力条件的源区块，再适配链接；新交付材料不含指向未选能力的可见链接。保留的链接继续正常校验，选定的运行时输入绝不回退。选择变化时，已有采用副本需要审查刷新。默认 i18n 范围覆盖 README/docs，各宿主显式加入需要配对的 Notes 记录。停更译文附件不要求 i18n；重新启用时先检查并审阅漂移，再确认。交付资源校验器在临时宿主检查这些副本；工作区验收另行检查开发别名与已提交 clone 恢复。

[Notes/i18n 独立决定](../.agents/notes/implemented/architecture/2026-11-12-notes-i18n-independence.zh.md)拥有记录分组、归档准备与独立生命周期。[条件宿主导航决定](../.agents/notes/implemented/architecture/2026-11-12-conditional-host-navigation.zh.md)拥有交付时的说明选择。[Foundation 领域决定](../.agents/notes/implemented/architecture/2026-11-11-foundation-domain-boundaries.zh.md)定义六组归属与依赖方向。[统一 CLI 决定](../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.zh.md)拥有命令组合。

[根 AGENTS.md](../AGENTS.md) 统一维护全局指令、任务方法与检查要求；.agents/repo-seed-config.yml 选择检查，同一文件的 docs/i18n 分区分别维护文档与双语范围并独立校验。CLI 读取这些项目相对设置。Wiki 内部契约跟随内容，项目说明与工程证据继续归 docs。

## 开发备注

无。
