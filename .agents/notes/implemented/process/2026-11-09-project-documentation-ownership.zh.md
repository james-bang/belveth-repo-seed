# Agent Note: 项目文档与交付规则的归属

Status: implemented

[English](2026-11-09-project-documentation-ownership.md) | 中文

[证据退役决定](2026-11-10-migration-evidence-retirement.zh.md)维护历史来源材料的当前 Git 存储，本决定继续维护项目与交付归属。

## 问题

根 docs 是 CLI（命令行界面）规则资源的别名，表面上的项目文档目录实际编辑的是交付给其他项目的材料。MVP 产品设计也放在来源引入设计之中。简报固定的术语路径让仓库依赖该别名，尽管术语与项目页面具有不同归属。

## 决定

[根 docs](../../../../docs/README.zh.md)是实际目录，维护 BelVeth 已实现的架构与产品设计。[CLI 资源](../../../../packages/repo-seed/assets)继续作为交付规则与模板的可编辑源。[来源引入入口](../../../../docs/records/source-import/README.zh.md)链接两份保留的历史设计与分版本 Git 证据；[来源历史决定](2026-11-10-source-import-documentation-home.zh.md)维护该存储边界。[MVP 设计](../../../../docs/designs/2026_10_16-01-BelVeth-MVP知识维护设计.md)保留原文、设计已验收状态及实施边界，导航跟随新位置。既有中文单语格式具有明确配对例外。[MVP 提案](../../proposed/architecture/2026-10-16-belveth-mvp-integration.zh.md)仍为 proposed。

统一配置通过 i18n.terminology 和 i18n.prompt 显式选择术语及模板输入；未覆盖时，Agent 与工具读取 .agents/references/i18n/terminology.md 和 .agents/references/i18n/translation-prompt.md。简报只读选定术语，提示词检查读取二者。选定只读输入允许使用项目内别名，缺失、外部、悬空及循环路径均失败，不改读其他文件。配置与资源写入仍拒绝符号链接。[共享归属决定](../architecture/2026-11-12-shared-assets-ownership.zh.md)维护此范围限制及本地别名；输入选择不改变 seed 目标。仓库独立的交付检查将包资源组装到宿主路径后检查该临时目录。[共享 i18n 资源决定](../architecture/2026-11-11-i18n-resource-ownership.zh.md)维护这些输入/默认路径条款及迁移，本决定继续维护项目与交付归属。

共享文档标准交付到 .agents/references/documentation-standard.md，宿主可在 docs/AGENTS.md 维护本项目的子目录指令。宿主根入口链接共享标准并说明本地规则。

项目页面与交付源分别声明 Markdown 和双语范围。根项目规则与保留的中文设计具有明确格式例外。clone 恢复检查实际项目文档及其确认历史，不依赖 docs 目录别名。

本决定将[迁移整理决定](2026-09-17-migration-material-organization.zh.md)的范围限定为来源引入设计和迁移证据。其主题归集、历史保真及分版本验证继续有价值。[统一 CLI 决定](../architecture/2026-11-09-unified-knowledge-cli.zh.md)继续维护资源归属和宿主保护。两份 Note 均未被完整替代，也不满足归档条件。

## 曾考虑的替代方案

**把全部交付规则复制到项目 docs：**继续保留归属歧义，并重复维护正文。

**保留目录别名，把项目页面放到其他位置：**约定俗成的文档入口仍把模板呈现为本项目说明。

**引入通用资源重定位配置：**增加超出选定术语/模板输入所需的交付和链接改写策略。精确输入字段与现有项目选择参数覆盖这些消费方。

## 后果

维护者可以编辑项目说明而不改变宿主模板。直接使用旧别名的消费方需要改用规范资源或实际项目页面。采用旧 i18n 默认值的宿主须按 [CLI 迁移说明](../../../../packages/repo-seed/README.zh.md#i18n-materials)操作，显式字段可继续选择旧定制输入。冻结来源、历史补丁、封存 Notes 和原始证据保持字节不变。[执行记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdocumentation-ownership%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/documentation-ownership/acceptance.md")维护 PDCA、独立审查及实际结果。
