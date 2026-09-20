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
pnpm run verify-capabilities
pnpm run test:acceptance
```

[verify-migration.ts](verify-migration.ts)读取[清单](../../migration/files.json)，检查目标、原文、补丁和参考文件的哈希，还会拒绝配置的发现范围内未登记的文件。它不修改文件。失败时需要审查实际变化并更新证据，不能只替换哈希来消除诊断。清单提供审查证据，无法防止有人同时篡改文件与哈希。

[verify-capabilities.ts](verify-capabilities.ts)读取 modules.json 和 package.json，拒绝未知或循环依赖、缺失交付路径、目录展开后的重复文件归属、未定义的声明检查及必需交付闭包外的本地检查入口。它接受 seed 的直接 tsx 检查声明；shell 聚合仍由包命令编排。这项 seed 专属检查不证明正文独立、导入闭包或宿主行为；来源校验、宿主类型及工具测试、链接和语义审查分别负责不同证据。

[acceptance.ts](acceptance.ts)将 seed 文件和已安装依赖复制到临时目录，初始化独立的 SHA-1 Git 数据库，并提交样例内容。它运行公开命令，验证检查、确认、恢复和预期失败，不复制 seed 的 Git 数据库。完整通过后清理样例；失败时保留现场供诊断。结果覆盖 seed 中的 .artifacts/acceptance.json，包含临时基线提交、清单哈希、命令、退出码和输出。

<a id="maintenance"></a>

## 证据与维护

[适配记录](../../migration/changes.md)维护原要求、理由、能力影响与验证方式；[验收报告](../records/batch-one/acceptance.md)记录特定日期的一次运行。重新运行不会自动更新已提交的报告。使用旧证据判断新改动前，先比较记录中的清单哈希。

保留原文快照，为已审查的适配更新精确补丁和目标哈希，再运行来源校验。修改验收行为时，除[脚本总览](../../scripts/README.zh.md#validation)中的类型检查和工具测试外，还需重新运行隔离流程。本地通过不证明远端 CI 或其他平台的行为。

<a id="dev-note"></a>

## 独立接入

运行 `pnpm run test:acceptance:adoption` 验证[接入清单](../adoption.zh.md)。[adoption-acceptance.ts](adoption-acceptance.ts)对流程内声明的组合使用统一稳定复制路径，覆盖新建和已有宿主。每个宿主按锁文件安装，不复制 node_modules 或迁移材料，比较稳定文件，保留业务命令，并拒绝未采用模块。普通内容支持单语及选定双语范围；开发方法使用宿主自有事实；Notes 保留双语三件套和既有封存。违规文档、禁用检查器和注入业务缺陷提供负对照。结果覆盖 .artifacts/adoption-acceptance.json，失败保留临时宿主。需要 Python 3、Git、Node 和 pnpm；安装需要配置的 registry 或 pnpm store 中可用的包。

[宿主源码](fixtures/python-host/report.py)、[业务测试](fixtures/python-host/test_report.py)和[内容样例](fixtures/capability-samples.ts)属于验收材料，不是目标项目模板。结果记录实际命令、流输出及生成文档来源；语义审查另行判断保证、恢复、因果归属和持续决定义务。

## 开发备注

无。
