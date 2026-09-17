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
pnpm run test:acceptance
```

[verify-migration.ts](verify-migration.ts)读取[清单](../../migration/files.json)，检查目标、原文、补丁和参考文件的哈希，还会拒绝配置的发现范围内未登记的文件。它不修改文件。失败时需要审查实际变化并更新证据，不能只替换哈希来消除诊断。清单提供审查证据，无法防止有人同时篡改文件与哈希。

[acceptance.ts](acceptance.ts)将 seed 文件和已安装依赖复制到临时目录，初始化独立的 SHA-1 Git 数据库，并提交样例内容。它运行公开命令，验证检查、确认、恢复和预期失败，不复制 seed 的 Git 数据库。完整通过后清理样例；失败时保留现场供诊断。结果覆盖 seed 中的 .artifacts/acceptance.json，包含临时基线提交、清单哈希、命令、退出码和输出。

<a id="maintenance"></a>

## 证据与维护

[适配记录](../../migration/changes.md)维护原要求、理由、能力影响与验证方式；[验收报告](../records/batch-one/acceptance.md)记录特定日期的一次运行。重新运行不会自动更新已提交的报告。使用旧证据判断新改动前，先比较记录中的清单哈希。

保留原文快照，为已审查的适配更新精确补丁和目标哈希，再运行来源校验。修改验收行为时，除[脚本总览](../../scripts/README.zh.md#validation)中的类型检查和工具测试外，还需重新运行隔离流程。本地通过不证明远端 CI 或其他平台的行为。

<a id="dev-note"></a>

## 独立接入

运行 `pnpm run test:acceptance:adoption` 验证[接入清单](../adoption.zh.md)。[adoption-acceptance.ts](adoption-acceptance.ts) 为 Notes、无 Notes 的 Guide、无 Notes 的开发方法及全模块分别演练新建和已有 Python 项目。八个项目均按锁文件安装，不复制 node_modules 或上游快照，维护双语并恢复已确认正文。Notes 组合演练生命周期与冻结；已有项目保留入口正文、命令、RFC 和许可。违规文档、禁用检查器和注入的业务缺陷提供负对照。结果覆盖 .artifacts/adoption-acceptance.json，失败保留临时宿主。需要 Python 3、Git、Node 和 pnpm；安装需要配置的 registry 或 pnpm store 中可用的包。

[宿主源码](fixtures/python-host/report.py)及[业务测试](fixtures/python-host/test_report.py)是验收材料，不是目标项目模板。[最终验收报告](../records/first-release/final-acceptance.md)记录方法语义演练及实际环境覆盖。

## 开发备注

无。
