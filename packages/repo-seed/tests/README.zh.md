---
description: "从源码检出运行 CLI 回归、领域测试与独立安装验收。"
---

# CLI 测试

[English](README.md) | 中文

## 摘要

从源码检出运行规则回归、公开命令测试及独立安装与接入验收。测试及其辅助文件仅留仓库。安装后的命令保留[包契约](../README.zh.md#validation)说明的运行源码、资源和样例。

## 目录

- [测试归属](#ownership)
- [运行检查](#checks)
- [快照与运行样例](#snapshots)

<a id="ownership"></a>

## 测试归属

[依赖检查](foundation/dependencies.test.ts)约束 foundation 六组与模块的运行时及类型导入方向，也检查没有导入的文件归属。

命令测试（包括 [CLI 测试](cli/cli.test.ts)）使用 Node 测试运行器，递归发现本树中的 `*.test.ts`。OKF 规则测试归 [foundation/okf](foundation/okf/)，原生配置测试归 [foundation/checks/markdownlint](foundation/checks/markdownlint)，术语资源回归归 [i18n](foundation/i18n/resources.test.ts)，跨领域命令测试及其权限辅助文件归 [cli](cli/)。领域 `*.spec.ts` 使用 Vitest，直接从 src 导入实现。[Vitest 配置](../vitest.config.ts)仅在本测试树发现 spec，[TypeScript 配置](../tsconfig.json)同时检查源码和测试输入。

| 目录 | 职责 |
|---|---|
| [cli](cli/) | 公开命令、配置、诊断及组合行为 |
| [acceptance](acceptance/) | 包安装、整仓恢复、接入与总检查 |
| [foundation/okf](foundation/okf/) | OKF 规则与 Schema 约束 |
| [i18n](foundation/i18n) | 配对、恢复、合并、链接及提示词渲染 |
| [formats](foundation/formats) | 解析、Frontmatter Schema 与文档 ID |
| [checks](foundation/checks) | 文档范围、链接、原生 Markdownlint 与 Skills 元数据 |
| [notes](modules/notes) | Note 格式、树发现与冻结历史验证 |
| [workspace](foundation/workspace) | 宿主配置、文件发现及 glob 行为 |
| [maintenance](maintenance/) | 仓库专用退出预检测试 |

原生配置案例调用 Wiki lint 实际使用的解析入口。输入相同的案例共用一份样例，保留各项结果与诊断断言。旧根目录拒绝检查选取配置、契约与 legacy 清单代表，覆盖仅旧位置、新旧并存及三种命令模式。

[i18n 清理辅助脚本](foundation/i18n/test-fixture-cleanup.ts)服务两个测试调用方，在移除临时树前先解除符号链接或 Windows junction；它没有独立命令，也不是运行时依赖。

<a id="checks"></a>

## 运行检查

从仓库根运行：

```sh
pnpm run lint
pnpm run test:tools
```

工具测试命令构建 CLI，运行整棵测试树中的 Node 测试，再运行领域 spec。[包安装验收](acceptance/package.ts)让宿主与 Wiki 场景共用一次打包和安装，核对交付源码与资源字节，拒绝纯测试材料，演练安装后的提示词检查，并验证 Pack 契约及文件保留。[整仓验收](acceptance/workspace.ts)验证 clone 恢复与维护路径。

```sh
pnpm run test:acceptance:package
pnpm run test:acceptance:workspace
```

根目录与包内的 `pnpm run test:all` 使用同一个[总检查入口](acceptance/all.mjs)，包含仓库文档和整仓恢复。日志与总报告归 .artifacts；权限案例跳过或缺少测试汇总时报告 `uncovered` 并退出 2。[入口契约测试](acceptance/runner.test.ts)隔离验证退出和跳过语义，完整运行提供真实执行证据。

报告记录开始时间、来源提交、工作区是否有未提交改动及实际范围。完整文件原子替换旧报告，每个固定文件名表示其最后完成的一次运行。每个验收临时目录包含安装包、材料及宿主，成功后整体清理，失败时保留并报告位置，包含打包和材料组装阶段失败。

文档改动后运行文档聚合检查；生命周期或冻结历史变化时运行 [Notes 验收](acceptance/adoption/notes-acceptance.ts)。权限跳过仍属未覆盖，脚本化测试不能证明 Agent 读取行为、翻译质量、远端 CI 或未测平台。

<a id="snapshots"></a>

## 快照与运行样例

[提示词快照测试](foundation/i18n/translation-prompt.expected.spec.ts)调用已构建的 CLI，将完整请求与响应输出同[预期 JSON](foundation/i18n/snapshots/translation-prompt-v4/request-response.expected.json)比较。预期输出归测试，不随包安装。

八份[提示词样例](../src/foundation/i18n/examples/translation-prompt)属于另一类输入：[正式检查器](../src/foundation/i18n/verify-translation-prompt.ts)从安装包读取它们。移动测试时保留这些文件的路径与字节。宿主验收将安装后命令的快照输出同仓库预期比较，无需把预期快照随包交付。

## 开发备注

无。
