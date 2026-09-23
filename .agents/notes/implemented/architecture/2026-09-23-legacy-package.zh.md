# Agent Note: 可独立安装的旧工具包

Status: implemented

[English](2026-09-23-legacy-package.md) | 中文

## 问题

独立安装的文档工具需要定位宿主配置、文件与 Git，不能将安装目录当作项目。可复用规则也需要明确交付边界，保留宿主归属和仓库历史。

## 决定

`@belveth/legacy` 提供 `bv-legacy`。工具保留在安装包，用户或 Agent 手动复制选定规则、Skills、模板和配置。[完整设计](../../../../migration/designs/completed/2026_09_23-03-Legacy独立包与手动接入设计.md)维护交付、命令、路径与验收要求。

包资源与宿主内容、写入和 Git 操作分离，保留现有配置格式与工具行为。运行依赖和可执行产物随包交付，仓库 Notes 与迁移证据不交付。CLI 运行不依赖 legacy，仓库维护通过工作区使用它。

双语历史属于包内源文件。根目录生成文档别名不参与配对维护，源文件配对和 Markdown 链接检查继续启用。根 Skills 与 Notes 规则是手动同步的宿主材料副本，实际 Notes 与冻结归档保持根目录归属。

本决定部分替代[脚本职责决定](../process/2026-09-22-script-responsibility-layout.zh.md)和[维护归属决定](../process/2026-09-21-capability-maintenance-ownership.zh.md)中的源码位置与交付形式条款。它们独立的职责、追溯与生命周期理由继续有效。[无服务框架提案](../../proposed/process/2026-09-22-open-knowledge-headless-reuse.zh.md)维护另一条整合方向；打包 legacy 不实现其插件，也不将工具合并进 `bv`。没有已有 Note 被完整替代或满足封存条件。

可复用指引通过 `bv-legacy` 调用工具；项目入口通过 `pnpm run` 绑定组合检查。配置和实际 Notes 属于宿主。交付材料的源码链接指向 `node_modules/@belveth/legacy`，仓库实施记录则链接到 `packages/legacy` 或 `migration`。材料生成后的配对示例指向宿主副本。在包内修改源文件，再构建并手动同步根目录副本；冻结历史保留原文。

宿主清单位于 `.belveth/legacy/`，内容路径仍相对于宿主根目录，不回退到旧位置。工具说明和样例保留在安装包，采用 legacy 不需要宿主 `scripts/` 目录。[宿主配置设计](../../../../migration/designs/completed/2026_09_23-06-Legacy宿主配置与根scripts移除设计.md)维护这一边界。

根工作区只声明自身工具依赖及迁移工具链：`@belveth/legacy`、`tsx`、`typescript` 和 `@types/node`。包内解析与测试依赖由消费它们的包声明。根 TypeScript 配置独立于 legacy，包内验收别名转发到包命令。能力退出预检保留调用者工作目录，确保相对宿主参数的含义不变。

DSH 追溯收束为已完成的来源引入。NOTICE 与许可保留上游身份和采用版本，冻结的迁移条目保留原始证据。当前 legacy 和工作区文件不再要求匹配 DSH 目标哈希或重新生成适配补丁，后续开发由 Git 历史、决定记录和测试维护；未来主动引入上游改动时单独记录来源。本决定部分替代[迁移材料组织](../process/2026-09-17-migration-material-organization.zh.md)及[维护归属](../process/2026-09-21-capability-maintenance-ownership.zh.md)中持续跟踪目标文件的义务，其历史保真和职责归属理由继续有效。CLI/OpenKnowledge 追溯保持原约定。

## 考虑过的替代方案

**仅保留历史档案：**不能保留实际运行使用的能力。

**只在 seed checkout 中运行：**不能提供独立安装。

**向每个宿主复制工具和材料：**允许宿主拥有源码，但工具升级和依赖维护都需人工处理。已安装工具更符合独立复用目标。

**自动接入命令：**需要定义独立打包之外的选择、写入和冲突语义。手动接入保留模块选择。

## 验证

[包与生命周期证据](../../../../migration/records/legacy-package/20260923-acceptance.md)记录独立安装、手动接入、语言组合与失败场景。[最终整合记录](../../../../migration/records/legacy-package/20260923-final-acceptance.md)验证真实 clone 中的源文件配对与历史恢复，保留生成别名且不继承私有快照 refs。

[宿主配置验收](../../../../migration/records/legacy-package/20260923-host-config.md)记录新清单位置、安装包说明链接和无宿主脚本目录的接入结果。

## 影响

修改路径需要同步源码和已复制材料，已完成的 DSH 来源记录保持冻结。仅工作区检查不能证明安装者获得完整运行依赖与资源，tarball 和 clone 检查保护这一边界。运行命令不修改安装包，历史证据与冻结 Notes 继续受保护。工具版本变化后，宿主已复制材料需要人工审查和合并。
