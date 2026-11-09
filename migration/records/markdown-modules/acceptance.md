# Markdown 模块实施与验收

- 日期：2026-09-22。
- 基线：`0d239d5`；实施结果位于当前工作区，尚未提交或推送。
- 依据：[已验收设计](../../designs/2026_09_22-01-Markdown模块引入与渐进式披露设计.md)。
- 状态：模块整理已实施，以下本地文档、工具与选定隔离宿主验收通过；Agent 行为尚未单独验收。

## 内容归属核对

| 原材料 | 当前归属 | 保留要求 |
|---|---|---|
| docs/architecture 三件套 | [Reference 架构模板](../../../packages/cli/assets/docs/reference/architecture.md) | 项目边界、真实输入到结果、失败及所有权转移、扩展约束、维护时机 |
| docs/subsystems 全目录 | [Reference](../../../packages/cli/assets/docs/reference/README.md) | 局部接口、失败与部分副作用、资源所有权、时序、取消、并发、持久性、生成内容、新增接口审查 |
| Guide 查阅模板与查阅规则 | [Reference SCHEMA](../../../packages/cli/assets/docs/reference/SCHEMA.md)与[行为模板](../../../packages/cli/assets/docs/reference/reference-template.md) | 范围、选择语义、配置优先级、非法输入、支持范围与示例限制 |
| Guide 任务规则与教程模板 | [Guide](../../../packages/cli/assets/docs/guide/README.md) | 受众、起点、操作、观察、失败恢复、实际运行与维护 |
| docs/cookbook 全目录 | Guide 内[配方要求](../../../packages/cli/assets/docs/guide/recipe-rules.md)、[模板](../../../packages/cli/assets/docs/guide/recipe-template.md)与[配方导航](../../../packages/cli/assets/docs/guide/README.md) | 适用与不适用条件、备份、不可逆操作、分支、最终验证、重试、清理、恢复和持久数据保护 |
| docs/development 三件套 | [Guide 开发模板](../../../packages/cli/assets/docs/guide/development.md) | 平台与运行环境、安装配置、工作目录、就绪信号、失败、真实命令、变更验证、CI 与恢复；具体政策由已有测试归属维护，真实理由由已有决定归属维护 |
| docs/testing 三件套 | [Testing](../../../packages/cli/assets/docs/testing/README.md) | 业务与文档证据区分、回归、隔离、诊断、覆盖与未验证限制；新增 SCHEMA 明确层级、真实实现与 mock 的项目政策归属 |
| development-methods、翻译与归档 skills | 公共基础 `.agents/skills/` | 全部文件保留；专用流程适用条件和翻译显式调用限制保留 |
| Notes、Postmortem、i18n | 各自原目录与入口 | Notes 显式依赖 i18n；生命周期、配对、冻结保护及独立事件证据职责保留 |

所有移动保留中英文及配对材料。旧设计与非冻结历史只修复链接目标，原始结果、来源快照、历史补丁与冻结记录保持原字节。逐文件映射由[现有总账](../../files.json)维护，不新增启用登记表。

## 验证边界

静态归属、链接、工具行为和脚本化独立宿主演练分别记录。没有执行模型驱动的独立 Agent 用户旅程；不能据此声称已证明 Agent 的渐进读取或自动选择行为。普通 Markdown 引用不执行程序配置，不能提供运行时隔离。

## 实际结果

环境为 Linux、Node v24.15.0；基线与当前工作区分开记录，未提交、未推送。[结果摘要](results.json)记录运行环境、清单身份和覆盖边界。

| 检查 | 结果与证据 |
|---|---|
| `pnpm run test:docs` | 153 个 Markdown、43 组双语配对、10 份活动 Notes；链接、格式、预算、调用策略、追溯、能力归属及记录格式通过，见[日志](docs.log.gz) |
| `pnpm run lint` | 类型检查通过 |
| `pnpm run test:tools` | 13 个测试文件、271 项测试通过，见[日志](tools.log.gz) |
| 条件引用定向复核 | 40 项架构测试通过，含精确目标、错误归属、普通链接和代码导入负例，见[日志](conditional-links.log.gz) |
| `pnpm run test:acceptance` | 38 条命令通过，包含 17 个预期拒绝场景，见[原始结果](tool-acceptance.json) |
| `test:acceptance:adoption` 选定路径 | 10/24 条接入路径、34 个生命周期状态、2,496 条命令、40 个禁用检查器负例通过，见[完整原始结果](adoption-results.json.gz) |
| 来源重放与历史保护 | [逐文件证据](provenance.json)：209 个目标、204 份补丁精确重放，其余目标与来源相同；226 份受保护材料字节不变，两份旧设计仅改变链接目标 |
| `git diff --check` | 通过；当前迁移补丁使用零上下文 unified diff，重放确认目标字节相同 |

接入过滤条件为 `SEED_ADOPTION_CASES=new-public,new-guide-mono,new-guide-i18n,new-reference-mono,new-testing-mono,new-postmortem-mono,new-notes,new-full,existing-full,existing-notes-empty`。覆盖公共基础、单语内容、Guide 双语、Notes 及全模块，新建／已有项目的完整组合，以及已有空 Notes 的退出。Notes 宿主执行了 Notes 所属生命周期验收。未执行的其余 14 条路径不计为通过。

运行期间完成了说明文字的复核；较早复制的少量宿主仍使用此前的 Markdown 检查说明、Reference SCHEMA 或仅注释不同的 Postmortem 配对记录。[结果摘要](results.json)列出这些精确路径与宿主，原始交付身份保留不覆盖。最终版本由已有全模块宿主及最终文档检查覆盖；这些差异没有改变交付运行代码。验收驱动末尾的负例选页移除了恒真分支后的不可达代码，仍选择同一个 Guide 或公共方法页面，行为与实际运行相同；原始输出及各宿主交付身份保留，不冒充每条路径都使用同一份说明文字快照。

## 语义审查与 Notes

Guide 只引入公共基础，写作不要求 Notes 或 i18n；双语由项目组合，配方保留持久数据前提、不可逆后果、重试、清理和恢复。Reference 按文档类型选择概览或局部契约，不要求创建全部类型。Testing 保留政策、真实实现与 mock 适用性、隔离、回归和证据边界；公共 skills 不拥有第二份项目政策。Postmortem 保留事件证据，不要求用 Notes 替代真实复盘。

全部 8 个 skills 保留；翻译仍为显式调用，归档方法不要求未采用 Notes 的项目新增记录。Notes 入口明确要求显式同时引入 i18n 及活动记录范围覆盖。上述是文本与代码审查结论；真实 Agent 是否正确理解这些前提仍属于未执行的行为验收。

新增一份[模块组合决定](../../../.agents/notes/implemented/process/2026-09-22-markdown-module-composition.zh.md)。四份相关决定在分类与入口上被部分替代并互相链接，独立理由仍有效；原有 9 份活动决定均保留，没有封存、删除或改写冻结历史，没有待裁定的边界记录。
