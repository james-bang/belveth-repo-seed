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

[verify-capabilities.ts](verify-capabilities.ts)读取 modules.json 和 package.json，从独立于交付清单的受管理范围发现材料，拒绝缺少或重复归属、未知或循环依赖、foundation 依赖可选模块及无法交付的检查入口。TypeScript AST 导入和 Markdown 链接必须位于必需能力链内；稳定规则不能依赖 migration 或其他未交付材料。仅明确的宿主绑定入口例外。动态路径、shell 行为和自然语言义务仍需语义审查与宿主执行。

只读退出预检从 seed 执行 `pnpm run verify-capabilities --host /absolute/host/root --retain foundation,guide --base <trusted-full-commit-sha>`；空目标使用 `--retain ''`。宿主必须是 Git 根，显式可信基线必须可读取。[退出预检](capability-exit.ts)验证目标依赖，不信任宿主扫描过滤，直接发现活动 Notes 残片及当前或基线归档义务。它不删除文件、不修改配置，也不认证替代方法。预检成功后按[退出流程](../adoption.zh.md#exit)操作。

[acceptance.ts](acceptance.ts)将 seed 文件和已安装依赖复制到临时目录，初始化独立的 SHA-1 Git 数据库，并提交样例内容。它运行公开命令，验证检查、确认、恢复和预期失败，不复制 seed 的 Git 数据库。完整通过后清理样例；失败时保留现场供诊断。结果覆盖 seed 中的 .artifacts/acceptance.json，包含临时基线提交、清单哈希、命令、退出码和输出。

<a id="maintenance"></a>

## 证据与维护

[适配记录](../../migration/changes.md)维护原要求、理由、能力影响与验证方式；[验收报告](../records/batch-one/acceptance.md)记录特定日期的一次运行。重新运行不会自动更新已提交的报告。使用旧证据判断新改动前，先比较记录中的清单哈希。

保留原文快照，为已审查的适配更新精确补丁和目标哈希，再运行来源校验。修改验收行为时，除[脚本总览](../../scripts/README.zh.md#validation)中的类型检查和工具测试外，还需重新运行隔离流程。本地通过不证明远端 CI 或其他平台的行为。

<a id="dev-note"></a>

## 独立接入

运行 `pnpm run test:acceptance:adoption` 验证[接入清单](../adoption.zh.md)。[adoption-acceptance.ts](adoption-acceptance.ts)对流程内声明的组合使用统一稳定复制路径，覆盖新建和已有宿主。每个宿主按锁文件安装，不复制 node_modules 或迁移材料，比较稳定文件，保留业务命令，并拒绝未采用模块。普通内容支持单语及选定双语范围；开发方法使用宿主自有事实；Notes 保留双语三件套和既有封存。违规文档、禁用检查器和注入业务缺陷提供负对照。结果覆盖 .artifacts/adoption-acceptance.json，失败保留临时宿主。需要 Python 3、Git、Node 和 pnpm；安装需要配置的 registry 或 pnpm store 中可用的包。

生命周期分支复用已采用的 Git 检查点，记录保留能力、文件身份、命令绑定、可信基线及本地 Git 配置。[内容演练](content-lifecycle.ts)、[i18n 演练](i18n-lifecycle.ts)和 [Notes 演练](notes-lifecycle.ts)在新旧宿主验证退出、替换、拒绝、保护与恢复。普通分支共享已安装依赖；代表性最终状态使用 `git clone --no-local` 和重新按锁文件安装。完全退出的 Python 宿主运行自有业务检查，不虚构 Node 安装步骤。

聚焦复跑时，在接入命令前设置 `SEED_ADOPTION_CASES=new-guide-i18n,existing-guide-i18n`。结果记录所选用例；过滤后的运行不能证明完整矩阵。默认运行全部采用与生命周期用例。

[宿主源码](fixtures/python-host/report.py)、[业务测试](fixtures/python-host/test_report.py)和[内容样例](fixtures/capability-samples.ts)属于验收材料，不是目标项目模板。结果记录实际命令、流输出及生成文档来源；语义审查另行判断保证、恢复、因果归属和持续决定义务。

## 开发备注

无。
