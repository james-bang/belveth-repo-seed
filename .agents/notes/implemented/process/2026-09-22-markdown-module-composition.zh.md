---
type: Decision
title: "Markdown 模块组合"
decision_status: implemented
---

[English](2026-09-22-markdown-module-composition.md) | 中文

## 问题

[文档套件退役决定](../simplification/2026-11-11-optional-document-bundles-retirement.zh.md)替代本记录中 Reference、Guide、Testing 和 Postmortem 的交付条款。这些条款描述原有组合；独立规则归属、宿主事实保留、显式采用及安全退出的理由仍适用于保留能力。

[Notes/i18n 解耦决定](2026-09-22-notes-i18n-decoupling.zh.md)局部替代本记录中强制双语 Notes 与保留 i18n 的要求。这些条款描述原组合；当前语言形式和退出规则由该决定维护。下文独立的生命周期、历史、归属及采用理由继续有效。

文件清单与平行文档分类让能力选择比写作任务本身更复杂。架构与子系统参考具有同一目的，教程、配方与贡献者准备都指导任务。Markdown 能力开关也无法控制 skill 发现。

## 决定

[已验收设计](../../../../docs/records/source-import/README.zh.md?ref=af8e9179fc9ab8525572757438f1696c43573d8c&path=docs%2Frecords%2Fsource-import%2Fdesigns%2F2026_09_22-01-Markdown%E6%A8%A1%E5%9D%97%E5%BC%95%E5%85%A5%E4%B8%8E%E6%B8%90%E8%BF%9B%E5%BC%8F%E6%8A%AB%E9%9C%B2%E8%AE%BE%E8%AE%A1.md#archive "git show af8e9179fc9ab8525572757438f1696c43573d8c:docs/records/source-import/designs/2026_09_22-01-Markdown模块引入与渐进式披露设计.md")以公共文档规则及全部交付 skills 为基础，提供六个可选模块：Reference、Guide、Testing、Notes、Postmortem 与 i18n。每个模块有目录和入口 Markdown。项目 AGENTS 仅要求遵循使用的入口，入口按任务指向规则与模板。背景链接不构成采用。不新增解析器、运行时加载器、安装器或勾选登记表。

Reference 维护架构、局部契约与行为查阅。Guide 维护教程、配方与贡献者操作，保留重试、清理、恢复及数据保护。Testing 维护接受的证据与政策，公共 skills 为当前改动选择检查。Notes 维护决定与生命周期，Postmortem 维护事件证据，i18n 维护双语。既有事实与决定历史保留归属；模板不能替代核实内容。

Notes 要求显式引入 i18n 并覆盖活动记录，其他内容模块仅依赖公共基础。全部 skills 保持可用，但调用与任务条件仍有约束力；扩展翻译仍仅限手动调用。专用 skill 到可选 Notes 或 i18n 材料的精确链接属于条件引用，不构成公共基础的强制依赖。架构检查仍验证真实目标归属，并拒绝其他未声明依赖。公共链接检查只在对应入口不存在时容许这些精确引用的目标缺失；交付目标和已引入模块的链接仍须具有有效文件与锚点。语义审查必须从项目指令判断实际采用，文件存在本身不证明采用。

Markdown 要求指导 Agent 工作，但不执行配置变更。Agent 按模块说明保留并配置实际命令、扫描与注册。删除入口不会移除工具配置或历史义务。内部模块清单仍是交付元数据，不是用户启用界面。

## 曾考虑的替代方案

**统一 Project 模块：**系统说明、开发操作与测试政策具有不同产物，合并会增加耦合。分别归属使项目仅引入所需文档。

**每个主题或受众独立成能力：**在没有独立义务的情况下增加竞争入口。文档类型与面向特定受众的模板保留在所属模块内。

**自动启用依赖或解析 Markdown：**隐藏项目选择并形成第二套配置协议。显式要求与缺失依赖诊断让组合可见。

**豁免全部 skill 链接：**会掩盖断链与真实依赖。仅对两个专用流程维护固定来源与目标清单，保留其他检查。

## 影响

项目通过普通指令与链接引入模块，再按当前任务深入阅读。未采用文件可以留在磁盘。这是基于指令的渐进式披露，不是运行时 skill 隔离。静态检查不能证明 Agent 行为或翻译质量。

[早期能力决定](2026-09-17-pluggable-capabilities.zh.md)、[写作约定决定](2026-09-16-module-writing-contracts.zh.md)、[最小接入决定](2026-09-18-minimal-capability-adoption.zh.md)及[推广决定](2026-09-18-capability-rollout.zh.md)在分类、skills 归属与用户入口方面被部分替代。它们仍保留独立的交付、兼容性、内容与生命周期理由，继续活动。没有记录满足完全合并或封存条件。Notes、冻结历史、归属声明、追溯和维护归属决定保留各自独立义务。

## 验证

[实施记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmarkdown-modules%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/markdown-modules/acceptance.md")维护当前命令、结果、内容映射与未验证行为。旧验收仅证明其记录版本。设计批准与静态链接通过不证明真实 Agent 遵循了预期旅程。
