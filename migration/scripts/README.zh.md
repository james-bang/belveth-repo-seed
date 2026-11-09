---
description: "检查已登记的来源追溯，并在独立 Git 仓库中验证 seed 维护流程。"
---

# 迁移验证

[English](README.md) | 中文

## 摘要

检查已登记的来源追溯，并在独立 Git 仓库中验证 seed 维护流程。

## 目录

- [命令与影响](#commands)
- [证据与维护](#maintenance)

<a id="commands"></a>

## 命令与影响

从仓库根目录运行：

```sh
pnpm run verify-migration
pnpm run test:acceptance:workspace
```

[verify-migration.ts](verify-migration.ts)读取[清单](../files.json)。活动 CLI/OpenKnowledge 条目继续检查当前目标、原文和补丁哈希。已完成的 DSH/legacy 引入只检查保留的原文与补丁，不将历史目标哈希与当前文件比较，也不要求新增 legacy 文件登记。已登记参考文件的哈希继续检查。工具不修改文件；这些检查验证登记一致性，不能防止同时修改清单与其输入。

[workspace-acceptance.ts](../../packages/cli/tests/workspace-acceptance.ts)将 seed 文件和已安装依赖复制到临时目录，初始化独立的 SHA-1 Git 数据库，并提交样例内容。它运行公开命令，验证检查、确认、恢复和预期失败，不复制 seed 的 Git 数据库。完整通过后清理样例；失败时保留现场供诊断。结果覆盖 seed 中的 migration/.artifacts/acceptance.json，包含临时基线提交、清单哈希、命令、退出码和输出。

<a id="maintenance"></a>

## 证据与维护

[适配记录](../../migration/changes.md)维护原要求、理由、能力影响与验证方式；[验收报告](../records/batch-one/acceptance.md)记录特定日期的一次运行。重新运行不会自动更新已提交的报告。使用旧证据判断新改动前，先比较记录中的清单哈希。

已完成的 DSH/legacy 证据原样保留，不再刷新其补丁与目标哈希。活动 CLI/OpenKnowledge 适配继续按既有追溯规则更新，再运行来源校验。修改验收行为时，除[脚本总览](../../packages/cli/src/README.zh.md#validation)中的类型检查和工具测试外，还需重新运行隔离流程。本地通过不证明远端 CI 或其他平台的行为。

## 开发备注

无。
