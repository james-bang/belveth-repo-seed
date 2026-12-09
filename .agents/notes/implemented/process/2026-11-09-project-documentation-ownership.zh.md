---
type: Decision
title: "项目文档与交付规则的归属"
decision_status: implemented
---

[English](2026-11-09-project-documentation-ownership.md) | 中文

[证据退役决定](2026-11-10-migration-evidence-retirement.zh.md)维护历史来源材料的当前 Git 存储，本决定继续维护项目与交付归属。

## 问题

根 docs 是 CLI（命令行界面）规则资源的别名，表面上的项目文档目录实际编辑的是交付给其他项目的材料。MVP 产品设计也放在来源引入设计之中。简报固定的术语路径让仓库依赖该别名，尽管术语与项目页面具有不同归属。

## 决定

[根 docs](../../../../docs/README.zh.md)是实际目录，维护当前项目架构。[CLI 资源](../../../../modules/adoption/assets)继续作为交付规则与模板的可编辑源。[来源引入入口](../../../../docs/records/source-import/README.zh.md)维护分版本 Git 证据；[来源历史决定](2026-11-10-source-import-documentation-home.zh.md)维护该存储边界。已完成或撤回的计划文档保留在 Git 历史。活动设计提案与决定理由归根 .agents/notes，遵循 [Notes 生命周期规则](../../../../modules/notes/assets/references/notes/README.zh.md)。

包 README 维护命令、配置及诊断语义，docs/architecture.md 维护内部职责。源码与测试目录不设置 README 页面，[贡献指南](../../../../CONTRIBUTING.zh.md)维护开发命令、测试发现及验收边界。共享规则与 Skills 链接发布包 README，内部导航指向实际源码目录。Git 集成说明及正式检查样例继续跟随消费方。

统一配置通过 i18n.terminology 和 i18n.prompt 显式选择术语及模板输入；未覆盖时，Agent 与工具读取 .agents/references/i18n/terminology.md 和 .agents/references/i18n/translation-prompt.md。简报只读选定术语，提示词检查读取二者。选定只读输入允许使用项目内别名，缺失、外部、悬空及循环路径均失败，不改读其他文件。配置与资源写入仍拒绝符号链接。[共享归属决定](../architecture/2026-11-12-shared-assets-ownership.zh.md)维护此范围限制及本地别名；输入选择不改变 seed 目标。仓库独立的交付检查将包资源组装到宿主路径后检查该临时目录。[共享 i18n 资源决定](../architecture/2026-11-11-i18n-resource-ownership.zh.md)维护这些输入/默认路径条款及迁移，本决定继续维护项目与交付归属。

共享文档标准交付到 .agents/references/documentation-standard.md，宿主可在 docs/AGENTS.md 维护本项目的子目录指令。宿主根入口链接共享标准并说明本地规则。

项目页面与交付源分别声明 Markdown 和双语范围。根项目指令保留明确格式例外。clone 恢复检查实际项目文档及其确认历史，不依赖 docs 目录别名。

本决定将[迁移整理决定](2026-09-17-migration-material-organization.zh.md)的范围限定为来源引入设计和迁移证据。其主题归集、历史保真及分版本验证继续有价值。[统一 CLI 决定](../architecture/2026-11-09-unified-knowledge-cli.zh.md)继续维护资源归属和宿主保护。两份 Note 均未被完整替代，也不满足归档条件。

## 曾考虑的替代方案

**为每个源码组保留 README：**可以就近阅读，却重复包命令及当前架构。统一的发布命令指南与既有架构页保留这些职责，无须源码目录索引。

**把全部交付规则复制到项目 docs：**继续保留归属歧义，并重复维护正文。

**保留目录别名，把项目页面放到其他位置：**约定俗成的文档入口仍把模板呈现为本项目说明。

**引入通用资源重定位配置：**增加超出选定术语/模板输入所需的交付和链接改写策略。精确输入字段与现有项目选择参数覆盖这些消费方。

## 后果

维护者可以编辑项目说明而不改变宿主模板。共享资源与实际项目页面各有明确入口；显式字段可选择宿主定制输入。冻结来源、历史补丁、封存 Notes 和原始证据保持字节不变。[执行记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdocumentation-ownership%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/documentation-ownership/acceptance.md")维护 PDCA、独立审查及实际结果。
