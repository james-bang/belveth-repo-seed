# Agent Note: 借鉴 OpenKnowledge 方法而不依赖项目服务

Status: proposed

[English](2026-09-22-open-knowledge-headless-reuse.md) | 中文

## 问题

Agent 需要可复用的文档结构和可执行检查，以普通文件和 Git 维护有来源依据的知识。为此采用编辑器与协作服务，会增加与初始写作流程无关的运行时依赖。

## 提案

按[设计](../../../../migration/designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md)借鉴 OKF 约定、可选项目 JSON Schema、静态骨架、适配后的 Skills，以及 seed 和 lint 的有限职责。源码调查、写作、刷新判断和证据审查继续由 Agent 工作流承担。使用既有文件工具和 Git，不引入文档 CRUD、图谱、搜索或同步服务。

保留现有 Markdown `SCHEMA.md` 写作契约。JSON Schema 增加选定的可机器检查约束，不替代作者判断。显式启用所选检查，在验证结果中保留配置问题和实际覆盖范围。

[模块组合决定](../../implemented/process/2026-09-22-markdown-module-composition.zh.md)与[写作契约决定](../../implemented/process/2026-09-16-module-writing-contracts.zh.md)继续有效。本提案补充其职责，不替代其中任何一项。此次设计文档变更不包含实施或归档。

## 考虑过的替代方案

**采用完整 OpenKnowledge 服务：**能够提供协作和实时元数据，但这些能力不属于初始文件工作流的范围。

**把每个 MCP 工具包装成 CLI 命令：**重复已有文件与 Git 操作，在尚未建立实际需求前引入图谱和搜索维护。

**每个领域都必须提供自定义 Schema：**把可选约束变成采用成本。先使用 OKF 检查，有需要时再增加明确的项目约束。

## 验收标准

独立宿主必须在没有项目服务的情况下完成初始化、生成和刷新，保留已编辑文件，执行所选检查，并区分结构诊断与语义审查。完整验收要求由设计维护；[上游实验](../../../../migration/records/open-knowledge/source-review.md)不能证明目标实现成功。

## 风险

上游 Skills 要求服务专属工具，必须连同引用文件一起适配。未选择的规则、未支持的项目检查和 Schema 加载失败不能被表述为完整验证。内容真实性仍需依据证据判断。复制源码前固定实现交付和来源声明的处理方式；上游包与本仓库声明的许可证不同。
