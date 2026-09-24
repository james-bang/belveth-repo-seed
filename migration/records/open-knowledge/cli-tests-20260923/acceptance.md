# CLI 测试修订实施验收

- 日期：2026-09-23。
- 目标版本：`e796ee2` 基础上的本次未提交工作区；源码及测试哈希见活动迁移清单，安装包 SHA-256 见[安装结果](package-acceptance.json)。
- 环境：Linux、非 root，Node.js `v24.15.0`；本地实际执行，不代表远端 CI 或其他系统。
- 设计：[已确认设计](../../../designs/completed/2026_09_23-04-CLI测试承接与独立安装验收修订设计.md)。设计保留原验收时的历史状态；本报告记录实施结果。

## 实施范围

[对应表](upstream-cases.md)记录固定上游基线九个源文件的 185 个用例声明，逐项区分保留、适配和不适用。配置发现承接 26 个用例；HTTP 测试提取 Schema 纯校验；服务 warning、显式隐藏目标、内部符号链接及 seed 计划按现有 CLI 契约适配。六组 OKF Schema、正文、MDX 与运行覆盖的新增边界明确标为本地补充。原始用例和哈希保存在[来源清单](upstream-cases.json)，不声称上游全仓测试已迁入。

包内 `test` 先构建再运行 node:test；根 `test:tools` 不再额外构建 CLI。独立安装入口使用 `npm pack`、临时目录内 `npm install` 和安装生成的 `bv`，检查依赖没有链接回工作区，比较全部 Pack／Skill 资源与生成字节，再执行 dry-run、重复保护及 lint 正负例。没有修改生产规则或增加故障开关。

完整 CLI 入口汇总常规测试与安装结果。非 root Linux 以外环境的权限测试标记 skipped，完整入口输出 uncovered 并退出 2；实际失败退出 1，全部执行通过退出 0。当前环境权限分支全部实际执行，0 跳过。非 Linux 与 root 环境没有实机重跑，不将其计作平台验证通过。

## 已执行检查

| 命令 | 结果 | 原始记录 |
|---|---|---|
| `pnpm --filter @belveth/cli test:all` | passed；103 项常规测试通过，0 跳过，真实安装通过 | [汇总](acceptance.json)、[常规测试](test.log)、[安装](package-acceptance.json)、[安装日志](package-acceptance.log) |
| `pnpm run test:tools` | Legacy 313 项、CLI 103 项通过 | [日志](tools.log) |
| `pnpm run lint` | 根与两包类型检查通过 | [日志](lint.log) |
| `pnpm run test:docs` | 链接、排版、双语、追溯、模块归属及 Notes 检查通过 | [日志](docs.log) |

## 覆盖边界

定向构建只在测试进程替换规则回调或复制步骤。测试验证真实规则执行异常能贯通 lint 调度、部分结果、文本／JSON 输出和退出码 2；失败文档不计入完成数量，前面的诊断保留，seed 的临时 Skill 树清理后可重试。开发依赖链接只用于这种隔离故障构建；真实安装验收没有借用它们。

未运行完整仓库 `test:all`、远端 CI、Agent 多 profile 内容质量演练或 OpenKnowledge 服务环境。既有验收记录保留原版本含义。静态契约设计 05、插件框架、自动修复和其他 Pack 均未实施。现有 proposed Note 仍追踪后续整合，只更新测试修订段落，无其他 Note 被替代或归档。
