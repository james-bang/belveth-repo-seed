---
description: "为新建或已有目标项目选择模块，保留项目自己的事实与历史，并在不携带上游快照的条件下验证结果。"
---

# 接入 seed 模块

[English](adoption.md) | 中文

## 摘要

为新建或已有目标项目选择模块，保留项目自己的事实与历史，并在不携带上游快照的条件下验证结果。

## 目录

- [选择文件](#section-1)
- [合并宿主配置](#section-2)
- [绑定事实与任务路由](#section-3)
- [配置范围与检查](#section-4)
- [初始化与验证](#section-5)
- [验收覆盖范围](#section-6)

<a id="section-1"></a>

## 选择文件

以 [modules.json](modules.json) 为文件、依赖与检查清单。共享基础提供公共文档规则、三个写作 skills、Markdown 工具和共享技术支撑。Guide、Subsystems、Cookbook、Postmortem、base-docs 和 development-methods 均可在该基础上独立选择。Notes 必须依赖 i18n；其他模块不依赖可选能力。i18n 提供双语规则、翻译 skill 和工具，包括该 skill 使用的调用元数据检查。每个选中目录与共享文件只复制一次。

仅采用公共文档时选择共享基础；单语指南增加 Guide；双语指南增加 Guide 与 i18n。交付的规则、skills、模块 README/SCHEMA、模板、工具及配套说明保持原样。将选中模板复制为新的项目文档，再填写已核实的事实。交付参考材料保留两个语言版本及 sidecar；这些文件不给单语宿主增加翻译义务。根入口、项目文档与工具配置由宿主维护。不得删除要求或把缺失链接改成纯文字来让组合通过。

保留 LICENSE 与 NOTICE：新项目复制两者；已有项目保留自己的许可证，将 seed 完整 LICENSE 与 NOTICE（含归属及上游许可证正文）合入声明。采用 Notes 时复制规则与工具，不复制 seed 活动记录或冻结历史。仅当宿主没有归档清单时初始化空清单；既有记录与封存逐字节保留。归档清单属于宿主历史，不是可覆盖的模块材料。

<a id="section-2"></a>

## 合并宿主配置

新仓库建立自己的 README、AGENTS、包身份、业务命令及 Git 基线。已有项目先检查并保留 README、AGENTS、包身份、已有命令、CI、业务测试及决策记录；合并导航和规则，不覆盖这些所属入口。按 seed package.json 的版本范围合入文档依赖，保留宿主依赖并明确解决冲突。新的纯工具包复制 seed 锁文件；已有包则重新解析并审查合并后的锁文件。仅在不存在时复制 tsconfig 与 Vitest 配置，否则把选中工具加入宿主配置或使用单独命名的工具配置。不要覆盖已有 test 或 lint；需要时使用 docs:lint/docs:test:tools 别名，并通过宿主入口路由调用方。

<a id="section-3"></a>

## 绑定事实与任务路由

根 AGENTS 声明已采用能力，并将任务路由到所属规则。行为绑定真实源码与接口，操作绑定宿主命令与测试，决定绑定既有归属。各内容模块链接其 SCHEMA；项目内容导航放在宿主 README。开发方法通过 AGENTS 的明确链接绑定实际架构、贡献说明、适用检查及决定归属。既有位置同样有效，base-docs 模板是可选项。模板与生成事实页分开保留，记录生成来源与事实依据，不用未填写模板覆盖既有归属。采用 i18n 时，链接其维护契约和双语范围配置。明确处理缺失事实：未填写模板不等于完成事实绑定。保留既有 ADR/RFC，不编造旧备选方案或转换历史。普通内容和开发方法不引入 Notes 或 i18n 义务；宿主入口仅在选择时绑定对应规则。

<a id="section-4"></a>

## 配置范围与检查

配置 scripts/markdown/markdown-scope.manifest.json 的 include 与 ignore，覆盖采用的参考材料和实际宿主文档。链接与段落检查共用该范围；scripts/markdown/doc-budgets.manifest.json 单独维护常驻文档预算。不得缩小范围来掩盖交付材料中的错误。在每个新增文档目录用故意制造的断链验证。

采用 i18n 时，配置 scripts/i18n/translation-pairing.manifest.json 的 include、ignore 与 excluded。include 选择英文源路径及对应译文、sidecar；ignore 退出活动扫描，但不禁止保留配对文件；excluded 继续严格禁止译文和 sidecar。例如 include ["docs/guide/**/*.md"]、ignore []、excluded [] 要求指南保持双语，根 README 仍可保持单语。配对检查、确认、简报、合并和链接语言检查使用同一范围。全部活动 Notes 纳入双语范围。冻结 Notes 使用历史 ignore，同时保留入站链接与归档验证；excluded 禁止保留三件套，不能替代 ignore。

按模块清单中所选检查编排 test:docs。公共文档需要链接、段落和预算检查；i18n 增加配对、提示词和翻译 skill 元数据检查；Notes 增加自己的三项检查。保留宿主业务命令，在宿主包中声明文档别名，不为重命名命令改写模块正文。宿主不加入 verify-migration、verify-capabilities 或迁移验收命令。Notes 所属生命周期流程可以在已采用工具链中运行。所选规则必须脱离 migration/upstream 及其他迁移材料保持完整；来源证据、设计、报告、补丁、账本和验收样例留在 seed。删除必需来源链接不构成修复。采用工具开发时，源码测试与其样例一起保留。

<a id="section-5"></a>

## 初始化与验证

审查锁文件后用 pnpm install --frozen-lockfile 安装。依据真实源码、命令和操作填写新的项目文档，并执行每项记载的操作。比较稳定交付材料与 seed，确认接入没有改写其契约。分别运行文档检查与宿主业务测试，报告结果及缺失证据。

双语范围内的内容须审查两种语言，并对每组执行 verify-translation-pairing --write。提交确认内容以便新克隆恢复。演练单侧修改、查看 gen-translation-brief、同步并确认双语，通过记录的 Git blob 恢复旧正文，并验证配对记录的组合合并。证明缺少译文、基线不可恢复时会失败，范围外的单语内容不要求配对。确认记录通过不能替代语义审查。

首次采用 Notes 时建立空清单及真实 Git 基线，保留任何既有 Notes 与冻结清单。演练 proposed 转 implemented 的正文改写、完整与部分替代、rejected 保留或删除，以及符合条件的完成记录归档。证明冻结正文、配对、位置及封存变化都会失败，包括对照可信变更前基线发现正文和清单同时伪造。完成本身不构成归档标准。保留 DSH_ARCHIVE_BASE_REF 供 CI 对照可信变更前提交。这套 Notes 流程不证明移除 Notes 或 i18n 后仍履行全部持续义务。

<a id="section-6"></a>

## 验收覆盖范围

[验收实现](scripts/adoption-acceptance.ts)对所有受检组合使用原样稳定材料，并分别接入新建与已有 Python CLI 宿主：公共文档、每个普通内容模块的单语及 i18n 组合、base-docs 的单语及 i18n 组合、开发方法独立及与 i18n 或 Notes 组合、Notes 与必需 i18n，以及全模块。每个宿主逐文件比较稳定材料，拒绝未采用材料和检查，并保留既有入口、业务命令、事实归属、RFC 历史、许可与归属声明。

内容演练覆盖新增公开行为、实际执行的输入拒绝配方，以及明确标注为演练的布尔值缺陷复盘。基础模板保持原样，生成事实页逐项记录来源和事实依据。开发方法使用 base-docs 路径之外的工程事实。Notes 最小宿主运行 Notes 所属生命周期及冻结保护流程；已有宿主样例保留封存历史。

样例范围是无依赖 Python 项目及纯工具 Node 包，不证明任意包／配置合并、远端 CI、发布平台或翻译质量。能力退出及移除后的保护保留需要单独的生命周期验收。机械结果与语义审查分别提供证据；注明日期的报告归[迁移记录](records/)。

## 开发备注

无。
