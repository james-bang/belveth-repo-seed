---
type: Decision
title: "模块维护 init 入口文案"
decision_status: implemented
---

[English](2026-12-08-init-guidance-templates.md) | 中文

## 问题

修改 init 指引需要在 CLI 注册表、模块代码和复制到宿主的 Wiki 参考中查找文案。手工合入 Wiki 根指令时，读者还要根据宿主配置调整示例里的内容路径。

## 决定

每个选中的模块从 `modules/<id>/assets/init.md` 提供根指令和初始化任务。模块把配置值传给共享渲染器。Adoption 维护通用根入口导语和交接步骤。注册表决定顺序。生成器用模块的注册 ID 生成标题，以及标明源码边界的成对注释。[根入口决定](2026-11-13-root-agent-entry.zh.md)规定 CLI 如何处理整个渲染入口。

模块的 text 围栏每个非空行提供一条交接步骤。Adoption 在通用准备和最终验收之间列出所选模块。终端输出和 JSON 读取同一份分组。

生成入口分别将 Docs 任务引向文档维护 Skill、i18n 任务引向双语维护规则，并为 Wiki 区分阅读和编写入口。同选 i18n 时，Notes 的归档参考链接到原路径配对流程。

模板随包发布。宿主接收渲染后的内容及单独选定的参考资料。手工接入 Wiki 时，[Wiki 契约](../../../../modules/wiki/assets/references/wiki/SCHEMA.md#root-integration)引导读者使用同一个 init 预览获取生成的入口。

## 曾考虑的替代方案

**把所有 init 文案放进 CLI 的统一模板目录。** 模块指令随该模块的资源与配置变动。另设目录会让维护者要到两个地方查找同一个模块的内容。

**单独交付一份手工合入 Wiki 根指令的示例。** 这要求读者手工改写示例路径，也需要维护第二种获取同一份指令的方法。按配置生成的预览已经提供解析后的链接。

## 后果

修改模块模板可能改变选择该模块的宿主根入口。生成块有差异时仍按现有规则审阅。安装包验收覆盖实际安装的模板和 Wiki 手工合入。

## 验证

[安装包验收测试](../../../../tests/acceptance/package.ts)检查安装包内的模板路径、宿主资源范围和手工合入后入口的保留行为。[资源检查](../../../../scripts/maintenance/verify-resources.ts)使用 init 的同源结果校验本仓根入口标记块。
