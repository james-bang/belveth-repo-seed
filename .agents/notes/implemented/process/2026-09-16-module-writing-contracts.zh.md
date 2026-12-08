---
type: Decision
title: "模块写作约定"
decision_status: implemented
---

[English](2026-09-16-module-writing-contracts.md) | 中文

## 问题

[文档套件退役决定](../simplification/2026-11-11-optional-document-bundles-retirement.zh.md)替代本记录中 Reference、Guide、Testing 和 Postmortem 的交付条款。这些条款描述原有组合；独立规则归属、宿主事实保留、显式采用及安全退出的理由仍适用于保留能力。

[Markdown 组合决定](2026-09-22-markdown-module-composition.zh.md)部分替代本记录的模块分类、skills 归属与接入入口。独立要求与历史证据仍在其记录范围内有效。

标题骨架不能告诉作者文档何时归入某模块、哪些条件性事实重要，以及什么证据能证明完成。公共写作规则无法替代这些模块专属判断。

## 决定

Subsystems、Guide、Cookbook 和 Postmortem 各自维护供写作与审查使用的双语 SCHEMA。文档指令将作者路由至此；模块 README 提供读者导航，模板提供正文起点。Guide 分别提供教程与参考模板。公共文字、证据和双语规则仍由既有位置维护。

## 考虑过的替代方案

**公共 SCHEMA 加模块简短差异：** 增加与文档规则重叠的规则层。完整的就地方法链接公共规则，使归属与例外能够一起发现。

**只有 README 与模板提示：** 条件性要求和完成判断仍然隐含。独立 SCHEMA 解释这些判断，不强制列出所有可能的标题。

## 后果

作者需随模板维护方法约定。不隐含语义检查器或自动同步：作者或审查者必须判断证据及内容遗漏。宿主代码可使用任意语言。[接入决定](2026-09-15-cross-language-adoption.zh.md)仍负责可选模块与宿主验证，[Notes 生命周期](2026-09-15-notes-lifecycle.zh.md)仍负责冻结归档；两项决定均未被替代。

## 验证

[已验收设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_16-01-%E5%9B%9B%E7%B1%BB%E6%96%87%E6%A1%A3SCHEMA%E4%B8%8E%E6%96%B9%E6%B3%95%E8%92%B8%E9%A6%8F%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_16-01-四类文档SCHEMA与方法蒸馏设计.md")定义范围。[蒸馏证据](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fschema%2Fschema-distillation.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/schema/schema-distillation.md")区分上游规则、样例归纳和 seed 约定。[演练与验收记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fschema%2Fschema-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/schema/schema-acceptance.md")记录各模块独立审查、实际操作及验证限制；仅凭结构检查不能证明语义完整。
