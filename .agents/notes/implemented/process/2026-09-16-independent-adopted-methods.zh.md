---
type: Decision
title: "可独立采用的方法"
decision_status: implemented
---

[English](2026-09-16-independent-adopted-methods.md) | 中文

## 问题

当生效规则委托另一产品的历史材料，或假定其路径、hooks 和架构时，目标项目无法独立使用共享方法。总括适用性声明仍会留下相互冲突的局部指令，产品专属检查例外也会改变项目的校验结果。

## 决定

采用的规则和 skills 包含完整的可复用方法及必要理由。项目命令、分支、hooks 和事实来自目标项目的真实归属。seed 在固定[来源留档](../../../../docs/records/source-import/README.zh.md#archive)保留完整上游原文和逐条适配，采用者保留许可，但不以该来源材料作为阅读或运行依赖。

共享的 [seed-design-agent-tools 方法](../../../../modules/writing/assets/skills/seed-design-agent-tools/SKILL.md)覆盖面向模型的工具定义、Skill 设计与上下文加载。独立的任务触发条件让读者无需加载更广的文档指引就能发现这些规则。它随公共方法交付，独立于 Notes 和 i18n；其上游原文无需产品专属适配。根任务路由指向这一唯一来源，[引入记录](../../../../docs/records/source-import/README.zh.md#2026-11-12--agent-experience)拥有版本及许可证据。这只增加指引，不增加运行时能力或检查器。

语言切换使用相对对侧链接。配对检查没有上游仓库地址或生成页文件名例外；来源发现不假定所有 lib 目录都是生成物。Notes 检查自己的目录和当前格式，不禁止项目独立的 RFC 目录，也不继承另一仓库的历史截止日期。已有历史记录可以留在原系统中，不为转换格式编造缺失的替代方案。

## 曾考虑的替代方案

**在总括适用性声明后保留产品分支：**读者仍需过滤局部强制指令和假定的保障，无法使方法独立可用。

**每个采用模块都附带来源参考包：**用较少改写保留解释，但让目标项目携带另一产品的历史背景。完整蒸馏方法并将来源证据保留在 seed，可以同时满足独立使用和可追溯。

**配置绝对语言切换地址：**为当前仓库阅读用途之外的 README 外部渲染增加配置。相对链接在仓库内和不同分支上有效；外部发布支持可在实际需要时设计。

**把面向模型的接口设计并入文档或文字指引：**会丢失独立的任务触发条件，并加载无关材料。独立公共 Skill 增加一个发现入口，完整规则仍按需读取。

## 后果

蒸馏需要逐条审查条件、例外和案例；文件更短或测试计数通过都不充分。上游绝对语言切换地址和产品特例是明确移除的能力。兼容标识和文档工具链保留，共享方法使用项目自己的验证命令。

[接入决定](2026-09-15-cross-language-adoption.zh.md)、[Notes 生命周期](2026-09-15-notes-lifecycle.zh.md)与[模块写作约定](2026-09-16-module-writing-contracts.zh.md)继续生效：模块选择、可信归档基线和局部 SCHEMA 仍约束变更。本决定细化来源独立性，没有替代这些机制；没有完全被替代或归档的记录。

## 验证

[已验收设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_16-02-DSH%E4%B8%9A%E5%8A%A1%E5%8E%BB%E8%80%A6%E4%B8%8E%E9%80%9A%E7%94%A8%E6%96%B9%E6%B3%95%E6%89%93%E7%A3%A8%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_16-02-DSH业务去耦与通用方法打磨设计.md")维护范围。[逐项蒸馏](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdecoupling%2Fdecoupling-distillation.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/decoupling/decoupling-distillation.md")记录原要求、保留方法和能力变化。[验收记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdecoupling%2Fdecoupling-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/decoupling/decoupling-acceptance.md")区分实际检查、新建与已有项目演练、语义审查和未覆盖环境。

seed-design-agent-tools 引入按固定上游原文核对。安装包验收将宿主安装副本与仓库源比较；公共资源选择在 Notes/i18n 均未选、分别选中或同时选中时保留该原文。这些检查不证明 Agent 实际调用或模型输出改善。
