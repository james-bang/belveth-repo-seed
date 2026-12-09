---
type: Decision
title: "项目文档分类"
decision_status: implemented
---

[English](2026-12-09-project-documentation-taxonomy.md) | 中文

## 问题

命令手册混合了查询、可运行示例和分版本升级操作，原架构总览也承载了模块接口细节。只添加 DSH 目录名却不分配这些事实，会产生重复维护位置；直接复制 DSH 产品材料则会描述 Repo Seed 不存在的消费方。

## 决定

项目 docs 使用 user、cookbook、core-guidelines、defensive-patterns、subsystems、persistence-changes、postmortem 和 upgrade-guide 分类。[文档归属表](../../../../docs/README.zh.md#ownership)和[目录指令](../../../../docs/AGENTS.md)分配各自主题。用户手册保留原锚点，链接拆出的示例和升级步骤。子系统页面维护接口和持久化状态参考。组成与流程由 CLI 和模块源码维护。项目文档不设单独的架构总览，避免重复维护。

分类比较使用 MIT 许可的 DSH 版本 `da0d9842537f4ce472691d53ad9467eaa5a0b0a8`。[上游放置规则](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/AGENTS.md)提供参考，[NOTICE](../../../../NOTICE)保留署名。页面描述 Repo Seed 的源码与既有方法，不引入 Cordis、Session schema、DSH 发版工具或文档网站。

发布包保留用户手册、拆出的示例和升级说明，其本地链接有效。内部设计规范、子系统参考和事故记录归仓库。共享模块资源与 init 输出保持不变。[可选包退役决定](../simplification/2026-11-11-optional-document-bundles-retirement.zh.md)继续生效，项目目录不恢复宿主模板。

决定理由仍归 Agent Notes。日常验证日志放在忽略的 `.artifacts/`，长期结论随所属决定或 PR 记录，包含来源版本、命令、结果和覆盖边界。持久化记录需要真实格式变化，事故复盘需要已观察的失败。

工作区不保留 `docs/records/` 资料目录。原报告和原始产物的已提交版本在 `1eeabdd6293331e581e490040d2971d8ee454295` 中仍可读取。有价值的引用通过 `git show` 标明确切 Git 对象，不依赖需要维护的留档入口。普通克隆通过祖先关系保留这些对象。不引入报告副本或替代资料目录。

本决定细化了[项目文档归属](2026-11-09-project-documentation-ownership.zh.md)的布局、[来源引入文档](2026-11-10-source-import-documentation-home.zh.md)的入口条款，以及[本地产物](../simplification/2026-11-12-local-validation-artifacts.zh.md)的报告保留规则。其交付边界、来源信息、历史决定与报告生命周期仍有独立价值。可选包退役决定没有被替代。没有记录满足归档或整合条件。

## 曾考虑的替代方案

**复制 DSH 目录及其内容：**会引入 Repo Seed 没有的产品约定、运行时假设及维护工具。适配职责并链接已有共享规则。

**只增加指向旧平面页面的目录索引：**会保留手册和原架构总览中的混合归属。此次分类调整迁移了已有的完整章节，并保留入口锚点。

**恢复已经退役的宿主包：**会改变本次项目文档请求之外的交付与宿主接入。项目目录结构足以满足本任务。

**保留报告或搬到另一文档目录：**会保留没有运行时消费方的大量历史材料及导航义务。固定 Git 版本保留证据，当前决定保留有用结论。

## 后果

读者可以按任务和深度选择文档。移动页面需要同时更新链接、双语、发布清单和验收夹具。发布包包含拆出的公开内容，不发布内部参考。宿主配置语法、持久化格式、冻结 Notes 和许可字节保持不变。本仓库在既有 Docs 格式检查中登记拆出的升级页面。

## 验证

首次分类调整的验证覆盖文档、类型、工具、安装后的公开文档，以及独立工作区和克隆恢复。示例命令块原样执行：预览不写入资源，错误链接退出 1，修复后检查退出 0。保真比较保留了原命令围栏、迁移步骤、模块图、冻结 Notes 和许可字节。历史报告通过被引用的 Git 对象验证。机械配对检查不证明译文含义，两种语言均经过编辑审查。
