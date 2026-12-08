---
type: Decision
title: "Foundation 领域边界"
decision_status: implemented
---

[English](2026-11-11-foundation-domain-boundaries.md) | 中文

## 问题

较小的技术目录与较大能力并列，容易遮蔽共同责任。仅减少目录数量会把共享文件摊开，却无法解释归属。宿主配置可能混合文件访问、Wiki 政策和初始化默认值；材料交付可能改写双语记录，配对 Git 工具则同时处理通用对象访问与快照保留。机械归组即使保持文件导入无环，也可能保留隐藏政策耦合或形成领域循环。

## 决定

当前源码归属见[平铺模块布局](2026-12-08-flat-module-layout.zh.md)。

[项目架构](../../../../docs/architecture.zh.md#foundation)维护源码职责和依赖概览，包 README 维护安装、命令及检查。[项目架构](../../../../docs/architecture.zh.md#foundation)将 formats、OKF、i18n 和配置化检查作为能力，将 workspace 与 adoption 作为支撑。公共结果保持为小型交换约定。静态[内置清单](../../../../cli/builtins.ts)绑定能力标识、配置字段及只读检查，按宿主选择的顺序调用普通函数。

Formats 拥有通用语法、Frontmatter 边界及原文位置、链接、文档 ID 与调用方提供的 JSON Schema 校验。OKF 保留字段 Schema 及专属 remark 管线。格式原生诊断保留零基 range，result 拥有一基公开诊断。Markdownlint 配置发现和执行归 Wiki，避免 formats/workspace 循环。下层文档政策参考继续拥有自身规则和历史入站引用，checks 入口通过链接导航而不复制政策。

Workspace 拥有宿主路径、发现、配置读取及共享 Git 对象/索引访问。Wiki 拥有字段 Schema 和内容路径约束；CLI 按原字段顺序组合根校验，并选择初始化默认值。未选择 Wiki 时，已提供的无效根字段仍失败；显式 i18n 操作只读取自己需要的分区。i18n 拥有快照 refs 命名、保留、确认时机及合并专属输入选择，通用对象写入不固定 refs。

Adoption 拥有交付树读取、安装链接适配、共享配置计划及缺失文件写入。它在链接投影后适配配对记录，保留注释、字段顺序与空行。模块保留资源选择。初始化在写入前规划完整目标，保留宿主已有文件/配置，并保留写入竞态及失败行为。Wiki 起始材料归 modules/wiki/assets/pack，安装到配置的内容目录。共享 Notes 规则归 modules/notes/assets/references/notes，Notes 模块在 .agents/notes 创建简短宿主入口及初始状态。共享 Skills、参考材料和配置模板直接归 modules/writing/assets/skills、modules/writing/assets/references 和 modules/adoption/assets/repo-seed-config.yml，安装时分别映射到 .agents/skills、.agents/references 和 .agents/repo-seed-config.yml，Wiki 或 Notes 选择交付 OKF。

允许导入为 formats 到 result，workspace/OKF 到 formats，i18n/checks 到 workspace/formats，adoption 到 workspace/formats；各组都可使用 result。运行时及类型导入保持无环。中立执行器聚合传入回调，不导入选定政策或模块。配对请求选择可以在 i18n 模块直接测试，无须导入进程入口。随包交付的 i18n Git driver 仍是外部协议适配器。

CLI 只解析一次标志，传入明确的配对、简报和合并请求。`--` 后的字面参数保持为路径。这关闭了已经复现的只读缺陷：基线将 check 中字面 `--write` 再解释为确认，将 brief 中字面 `--apply` 再解释为写入，改写 sidecar/refs 或另一侧正文。显式确认、apply、合并和封存保留各自写入范围，普通检查保留宿主正文、索引和 refs。

本决定细化[已实施基础决定](2026-11-11-document-foundation-refactor.zh.md)的内部归属；其配置、解析、持久格式、宿主保护及交付义务继续有效。[统一 CLI 组合](2026-11-09-unified-knowledge-cli.zh.md)、[诊断位置](../bug-fix/2026-11-10-diagnostic-locations.zh.md)、[测试归属](../testing/2026-11-10-test-maintenance-scope.zh.md)及 [Notes/i18n 独立性](../process/2026-09-22-notes-i18n-decoupling.zh.md)继续拥有各自规则。没有完全替代、归档、删除或拒绝任何已实施 Note。实质 Wiki 正文、维护索引及完整 MVP 验收继续作为独立工作。

[共享 i18n 资源决定](2026-11-11-i18n-resource-ownership.zh.md)细化材料位置及配置选定的术语/模板，不替代本决定的基础保证。

[共享归属决定](2026-11-12-shared-assets-ownership.zh.md)维护本仓库的实际共享源、Notes 规则分离及项目内只读别名。其他宿主保留其采用文件与配置，本记录中的独立契约继续活动。

## 考虑过的替代方案

**平铺路径、发现和哈希文件：**减少一个目录，却隐藏了访问选定宿主内容的共同责任。workspace 提供明确归属，无须建立通用仓库框架。

**按 init 命令组织并将接入并入 workspace：**遮蔽材料适配，并让 workspace 依赖已经使用它的 i18n。保留 adoption 作为宿主访问和领域适配的调用方。

**将所有 Markdown 相关代码归 formats：**原生 Markdownlint 配置发现需要读取宿主路径，形成 formats/workspace 循环。通用语法归 formats，配置化 Markdownlint 归 checks。

**统一解析器或用规范化渲染替换 sidecar 更新：**会在职责抽取中改变语法或材料字节。保留两种解析语义、严格 sidecar、注释、顺序、换行与持久格式。

## 验证

以下结果记录该次 foundation 重构。当前文档交付及缩减后的接入矩阵遵循[套件退役决定](../simplification/2026-11-11-optional-document-bundles-retirement.zh.md)。

未过滤的[完整验收](../../../../tests/acceptance/all.mjs)通过全部八项命令。26 组接入与 74 项生命周期保留场景身份及能力，包含有效的禁用检查器负对照，工具测试没有跳过。依赖测试约束六组归属及运行时/类型导入无环，并包含负对照。实际安装包检查逐字节比较源码/资源，演练 CLI、launcher 及材料路径。

基线对照保留根字段校验顺序、独立 i18n 分区、诊断位置、工作区/暂存/未合并输入、快照恢复、合并行为，以及初始化保留、竞态和失败。真实 Git 回归验证两项字面标志只读修复。记录适配测试保留自定义注释、逆序字段及空行。全部 54 份保护基线文件与 1013 个原有快照 refs 保留字节或对象身份，包含署名、配置、冻结历史、运行样例及 golden 输出。

这些检查证明本地 Linux/Node 24 环境的软件行为，不证明翻译质量、Agent 阅读行为、远端 CI、发布、未测平台或完整 Wiki/MVP 验收。日常证据按仓库规则留在包内忽略态产物中。

## 后果

六个所有者解释各类变化，无须通用 Document 对象或新包。依赖检查增加少量维护成本；它不能单独识别嵌在字符串、Git 命令、记录和初始化默认值中的政策，行为及安装包检查仍然必要。

内部源码搬移要求同步已知消费者和交付链接。不推定未知深层导入消费者不存在：兼容承诺覆盖公开 CLI 与持久格式，升级时必须明确审查已采用的源码链接。不维护永久旧路径转发层。Driver 位置及宿主配置字段保持稳定。将政策与共享访问分开，保留原校验时机、输入版本、原文位置及冻结历史义务，无须所有文件访问经过统一网关。
