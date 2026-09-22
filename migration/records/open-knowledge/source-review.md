# OpenKnowledge 借鉴范围调研

- 日期：2026-09-22。
- 状态：源码核对与上游发布版 CLI 实验；不是目标 seed 的实施验收。
- 设计：[无服务知识库借鉴设计](../../designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md)。
- 版本：源码为 `inkeep/open-knowledge@d167c0252601810781c408417c65b215ccee846f`；实验程序为 `@inkeep/open-knowledge@0.77.1`。两者分别记录，没有执行本地源码构建。
- 环境：Linux、Node.js `v24.15.0`；实验项目位于原始结果记录的临时目录。临时绝对路径保留当时含义，不作为仓库运行依赖。

## 来源与职责核对

Pack、seed、lint 和 Skill 来源见设计中的固定源码链接。`codebase-wiki` 骨架通过 TypeScript 定义生成，Skill 规定调查与刷新；原版方法包含 MCP 读写和服务前提。lint 使用三个内置校验器，领域字段通过项目 Schema 与路径映射约束，目录说明和模板不会自动变成校验规则。

已有 [Markdown 模块决定](../../../.agents/notes/implemented/process/2026-09-22-markdown-module-composition.zh.md)和[模块写作契约决定](../../../.agents/notes/implemented/process/2026-09-16-module-writing-contracts.zh.md)保留：本文没有交付替代它们的实现，也没有改变其独立的采用、方法和事实归属。新增提案是补充，未发生完整或部分决定替代，不归档或修改冻结 Notes。

## 无服务校验实验

[原始结果](headless-lint-results.json)来自全新临时项目，启用 OKF，并设置 `generate.index: true`。输入为缺少 `type` 的 Markdown 与带合法类型的 `.mdx` 文件。

| 操作或观察 | 结果 |
|---|---|
| `ok lint wiki --json` | 扫描两份文件，`ran` 为 `okf`；缺少 `type` 报文档告警，退出码为 1 |
| `.mdx` 样本 | 未报告项目级 `project-no-mdx`；本次 lint 不证明完整项目规则通过 |
| `ok audit wiki --json` | 退出码为 1，明确要求运行中的链接索引 |
| 执行后文件 | 没有项目服务锁、导出的 OKF Schema 或生成的索引 |

这证明该发布版的文档校验可以独立运行，不证明所有 Plugin 功能都可在 CLI 中执行。

## 两个领域的 Schema 实验

[原始结果](domain-lint-results.json)来自另一个临时项目，同时启用 `frontmatter` 与 `okf`。实验 Schema 由调研者编写，不属于官方 Pack 自带内容。

| 区域 | 实验约束 | 修正前结果 |
|---|---|---|
| `wiki/modules/**` | `type: module`，必需非空 `owner` 与非空 `entry_points` 数组 | 缺少 `owner` 和空数组分别报告 `required` 与 `minItems` |
| `research/**` | `type: research-note`，必需非空 `sources` 数组 | 空来源数组报告 `minItems` |

补充字段后，两份文档通过，退出码为 0，未产生服务锁。模块样本没有模板要求的正文标题；入口文件名和来源 URL 也没有经过存在性或真实性验证，来源使用 `example.invalid` 实验地址。结果只证明所配置数据约束生效，不能证明文档完整、引用有效或来源真实。

## 证据边界

本记录保存同一调研会话中已产生的原始 JSON，复制时保留字节，未改写其中的临时路径和输出。这些结果没有验证目标 seed 的工具封装、无服务 Skill、真实代码 Wiki 生成或刷新，也没有验证浏览器协作和远程同步。未来实施验收需要新的目标版本与独立宿主证据。
