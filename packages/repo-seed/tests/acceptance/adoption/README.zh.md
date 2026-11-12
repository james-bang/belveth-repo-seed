---
description: "在独立宿主中验证模块接入、替换、退出与恢复。"
---

# 独立接入验收

[English](README.md) | 中文

## 摘要

在临时新建与已有宿主中验证模块接入及生命周期行为。这些验收材料仅供 seed 使用，不交付目标项目。真实宿主的退出前提检查与操作步骤见[模块交付与退出检查](../../../../../scripts/maintenance/README.zh.md)。

## 目录

- [独立接入](#adoption)
- [宿主验证](#host-validation)

<a id="adoption"></a>

## 独立接入

运行 `pnpm run test:acceptance:adoption` 演练[接入流程](../../../README.zh.md#adopt-modules)。[acceptance.ts](acceptance.ts)使用统一路径，覆盖新建和已有 Python 宿主中的公共基础、i18n、单语或双语 Notes、完整组合及空 Notes。每个宿主安装真实 tarball、复制临时样例中适配后的选定资源并创建锁文件，不复制工具源码、node_modules 或迁移材料；核对交付字节，保留业务事实、命令与历史，拒绝未选择能力。需要 Python 3、Git、Node 和 pnpm，以及配置的软件源或 pnpm store 中可用的依赖。

宿主自建的报表文档在公共文档规则下演练真实命令、输入拒绝、恢复及双语维护。开发方法使用实际工程事实。此矩阵不包含专属格式套件的接入或模板生成场景。Notes 宿主运行 [Notes 生命周期与冻结保护](../../../src/modules/notes/README.zh.md#validation)，已有宿主保留封存历史。非法文档、禁用检查器及注入业务缺陷提供负对照。

每种接入组合保留交付、未选资源、宿主保护和正常聚合检查。公共断链、硬换行、预算及禁用链接检查器负例归新旧 public/full 宿主；公共配对漂移与禁用配对检查器负例归新旧 full 宿主。Notes 与 i18n 继续维护自身范围及生命周期检查。

验收调用实际安装的 `repo-seed` 公开命令。样例不注册逐项检查的 npm 脚本，也不导入安装包中的 TypeScript 入口文件。禁用检查器负例修改并恢复安装后的 bundle，恢复后按诊断来源与编号断言。Note 日期与历史标记等窄范围案例归[格式单测](../../modules/notes/format.spec.ts)，独立于配对和文档链接。

生命周期分支复用已采用的 Git 检查点，记录保留能力、文件身份、命令绑定、可信基线及本地 Git 配置。[内容演练](content-lifecycle.ts)、[i18n 演练](i18n-lifecycle.ts)和 [Notes 演练](notes-lifecycle.ts)分别在新旧宿主验证退出、替换、拒绝、保护与恢复。普通分支共享已安装依赖；代表性最终状态使用 `git clone --no-local` 和重新按锁文件安装。完全退出的 Python 宿主运行自有业务检查，不虚构 Node 安装步骤。

结果覆盖 .artifacts/adoption-acceptance.json，失败保留临时宿主。聚焦复跑时，在接入命令前设置 `SEED_ADOPTION_CASES=new-i18n,existing-i18n`。结果记录所选用例；过滤后的运行不能证明完整矩阵。默认运行全部采用与生命周期用例。

命令记录分别保存 stdout 和 stderr。预期的非零退出仍是有效测试结果，报告按各场景期望判断实际结果。生命周期身份及前后状态证据继续保留。

[宿主源码](fixtures/python-host/report.py)、[业务测试](fixtures/python-host/test_report.py)属于验收材料，不是目标项目模板。结果记录实际命令、流输出、交付身份及生命周期保留状态。这些脚本化工具与内容演练不证明 Agent 读取入口的行为、任意包或配置合并、远端 CI、发布平台或翻译质量。语义审查另行判断保证、恢复、因果归属和持续决定义务；新正式报告遵循[工程记录规则](../../../../../docs/records/README.zh.md)，[既有报告](../../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records")通过固定 Git 留档读取。

<a id="host-validation"></a>

### 宿主验证

宿主接入 i18n 的验收遵循[配对规则](../../../assets/foundation/references/i18n/maintenance.zh.md)与[工具流程](../../../src/foundation/i18n/README.zh.md#workflow)：审查并确认每份选定配对、提交可恢复内容，演练单侧修改及其翻译简报，同步并确认配对，通过记录的 Git blob 恢复原文，并验证组合式配对合并。证明缺少对应正文及基线不可用时会失败，而声明范围之外的单语内容不要求配对。已确认哈希不能替代语义审查。

宿主接入 Notes 的验收遵循 [Notes 生命周期](../../../assets/modules/notes/README.zh.md)与[归档基线](../../../src/modules/notes/README.zh.md#baseline)规则。演练 proposed 到 implemented 的改写、完全与部分替代、rejected 记录的保留或删除，以及符合条件的归档。证明冻结正文、配套文件、位置和封存哈希变更会被拒绝，包括以可信变更前基线拒绝正文与清单同步伪造。仅通过生命周期检查不能证明能力移除后仍保留持续义务。

## 开发备注

无。
