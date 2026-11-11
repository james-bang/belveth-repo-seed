# Agent Note: 项目知识的固定 MVP 组合

Status: proposed

[English](2026-10-16-belveth-mvp-integration.md) | 中文

## 问题

Wiki 初始化、文档方法、Notes 和双语维护需要形成一条可用流程。在实际走通这条流程之前设计通用插件系统，会增加抽象，却不能证明 Agent 能建设和维护有用的项目知识。

## 提案

[基础能力决定](../../implemented/architecture/2026-11-11-document-foundation-refactor.zh.md)替代本提案的分层及 i18n 归属条款。实质 Wiki 正文及维护索引仍是未实施的验收工作，本记录保持 proposed。

[MVP 设计](../../../../docs/designs/2026_10_16-01-BelVeth-MVP知识维护设计.md)定义由 `repo-seed` 提供的 Wiki、Notes 和 i18n 固定组合。区分 CLI 呈现、应用操作、领域模块和共享机制。各领域拥有自己的规则、资源与文件范围；只有实际共享的机制才进入公共代码。

五类 Wiki 均交付实质内容，并提供总览和可重建的维护索引。提交信息保存文档维护详情，索引指向相应提交。seed 交付资源，接入 Agent 合入根指令并建设有源码依据的内容。保留宿主已有指令、文件、语言范围、确认记录和冻结历史。

[无服务框架提案](../process/2026-09-22-open-knowledge-headless-reuse.zh.md)保留抽取理由及此前交付证据。本 MVP 将其下一步整合收敛为固定组合，插件接口与通用组合继续后置。[Legacy 包装决定](../../implemented/architecture/2026-09-23-legacy-package.zh.md)保留安装工具边界，统一 CLI 决定维护当前交付。

[Notes/i18n 独立性决定](../../implemented/process/2026-09-22-notes-i18n-decoupling.zh.md)继续适用：MVP 同时采用二者，不意味着每份 Note 都依赖活动双语维护。既有归属与冻结历史保护理由仍有价值；本提案未完整替代任何 implemented Note，也未使它们满足归档条件。

工具整合由[统一 CLI 决定](../../implemented/architecture/2026-11-09-unified-knowledge-cli.zh.md)维护：一份领域实现、唯一资源源文件及有限 `checks` 范围已落地，持久数据与历史格式保留。[实施记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md")维护验证结果和旧版支持边界。当前分支已撤下 Legacy 包源码；这不表示旧产品全部支持承诺终止，也不代表完整 MVP 内容已验收。

[文档基础决定](../../implemented/architecture/2026-11-11-document-foundation-refactor.zh.md)细化内部格式与共享机制边界，将格式、i18n、文档/Skills 检查、配置与交付放入 foundation，Wiki/Notes 归 modules，宿主配置范围，CLI 提供固定接线，不再单设 operations 层。产品固定组合不要求 i18n 继续作为上层领域。本 MVP 提案继续维护实质 Wiki 正文、维护提交和索引验收。

## 考虑过的替代方案

**先建设插件整合：**在实际使用明确需求前就要求扩展接口，推迟可用流程。保留内部模块边界，完成 MVP 后再考虑插件。

**只交付总览或未填写的 Wiki 目录：**减少写作工作，但不能满足架构、模块、流程、概念和指南的完整覆盖要求。

**在提交和独立日志中同时维护完整详情：**造成维护记录重复。详情保留在提交信息中，允许生成索引滞后到后续维护操作。

## 验收标准

在独立宿主中安装构建后的交付物，完成接入、实质 Wiki 写作、依据源码的刷新、双语审查与确认、Notes 状态转换与封存，以及维护提交和索引重建。验证重复初始化的保护行为，以及坏链接、不完整配对和冻结记录被修改时的失败。完整设计维护命令与验收细节；本 Note 不报告产品实施或运行结果。

## 风险

固定组合推迟了通用扩展能力，默认双语内容需要机械检查之外的语义审查。共享文件或 Git 机制不能抹去各领域的范围与确认规则。设计验收和文档检查通过，不能证明整合后的 MVP 已经可用。
