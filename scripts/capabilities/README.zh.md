---
description: "检查能力边界，并在独立宿主中演练接入、替换与退出。"
---

# 能力维护

[English](README.md) | 中文

## 摘要

检查能力边界，并在独立宿主中演练接入、替换与退出。这些工具属于 seed；宿主只接收所选能力的交付材料。接入从[项目入口](../../README.zh.md#adopt-modules)开始。

## 目录

- [架构与退出检查](#checks)
- [独立接入](#adoption)
- [退出能力](#exit)
- [替换归属或方法](#replace)

<a id="checks"></a>

## 架构与退出检查

从仓库根目录运行 `pnpm run verify-capabilities`。

[verify-capabilities.ts](verify-capabilities.ts)读取 [modules.json](../../modules.json) 和 [package.json](../../package.json)，从独立于交付清单的受管理范围发现材料，拒绝缺少或重复归属、未知或循环依赖、foundation 依赖可选模块及无法交付的检查入口。TypeScript AST 导入和 Markdown 链接必须位于必需能力链内；稳定规则不能依赖 migration 或其他未交付材料。明确的宿主绑定入口与[条件引用](../shared/conditional-links.ts)中的专用 skill 精确链接分别处理。条件 skill 链接仍要求目标存在且属于声明的可选模块，不会启用模块。其他 Markdown 与代码依赖仍受检查。动态路径、shell 行为和自然语言义务仍需语义审查与宿主执行。

<a id="adoption"></a>

## 独立接入

运行 `pnpm run test:acceptance:adoption` 演练[接入流程](../../README.zh.md#adopt-modules)。[adoption-acceptance.ts](adoption-acceptance.ts)对独立新建与已有 Python 宿主使用统一稳定复制路径：公共基础、各内容模块及 Notes 的单语与 i18n 组合，以及全模块。每个宿主按锁文件安装，不复制 node_modules 或迁移材料，比较稳定交付字节，保留宿主事实、业务命令与历史，并拒绝未采用模块。需要 Python 3、Git、Node 和 pnpm；安装需要配置的 registry 或 pnpm store 中可用的包。

内容演练覆盖新增公开行为、实际执行的输入拒绝配方，以及明确标注为演练的布尔值缺陷复盘。基础模板保持原样，生成事实页逐项记录来源和事实依据。开发方法使用固定模板路径之外的宿主工程事实。Notes 最小宿主运行 [Notes 所属生命周期及冻结保护流程](../notes/README.zh.md#validation)；已有宿主样例保留封存历史。违规文档、禁用检查器和注入业务缺陷提供负对照。

生命周期分支复用已采用的 Git 检查点，记录保留能力、文件身份、命令绑定、可信基线及本地 Git 配置。[内容演练](content-lifecycle.ts)、[i18n 演练](i18n-lifecycle.ts)和 [Notes 演练](notes-lifecycle.ts)分别在新旧宿主验证退出、替换、拒绝、保护与恢复。普通分支共享已安装依赖；代表性最终状态使用 `git clone --no-local` 和重新按锁文件安装。完全退出的 Python 宿主运行自有业务检查，不虚构 Node 安装步骤。

结果覆盖 .artifacts/adoption-acceptance.json，失败保留临时宿主。聚焦复跑时，在接入命令前设置 `SEED_ADOPTION_CASES=new-guide-i18n,existing-guide-i18n`。结果记录所选用例；过滤后的运行不能证明完整矩阵。默认运行全部采用与生命周期用例。

[宿主源码](fixtures/python-host/report.py)、[业务测试](fixtures/python-host/test_report.py)和[内容样例](fixtures/capability-samples.ts)属于验收材料，不是目标项目模板。结果记录实际命令、流输出及生成文档来源。这些脚本化工具与内容演练不证明 Agent 读取入口的行为、任意包或配置合并、远端 CI、发布平台或翻译质量。语义审查另行判断保证、恢复、因果归属和持续决定义务；注明日期的报告归[迁移记录](../../migration/records/)。

<a id="host-validation"></a>

### 宿主验证

宿主接入 i18n 的验收遵循[配对规则](../../docs/i18n/README.zh.md)与[工具流程](../i18n/README.zh.md#workflow)：审查并确认每份选定配对、提交可恢复内容，演练单侧修改及其翻译简报，同步并确认配对，通过记录的 Git blob 恢复原文，并验证组合式配对合并。证明缺少对应正文及基线不可用时会失败，而声明范围之外的单语内容不要求配对。已确认哈希不能替代语义审查。

宿主接入 Notes 的验收遵循 [Notes 生命周期](../../.agents/notes/README.zh.md)与[归档基线](../notes/README.zh.md#baseline)规则。演练 proposed 到 implemented 的改写、完全与部分替代、rejected 记录的保留或删除，以及符合条件的归档。证明冻结正文、配套文件、位置和封存哈希变更会被拒绝，包括以可信变更前基线拒绝正文与清单同步伪造。仅通过生命周期检查不能证明能力移除后仍保留持续义务。

<a id="exit"></a>

## 退出能力

维护者明确执行退出；seed 预检只读取宿主。保留集合声明变更后必须留下的能力和保护材料，不要求每项保留流程继续接收新内容。所有非 foundation 能力都要求 `foundation`。空保留集合表示完全退出 seed，不代表允许删除宿主内容、历史或许可声明。

1. 记录宿主 Git 根、可信变更前提交、采用文件及其身份、项目绑定、生成内容、活动与归档 Notes，以及 Git 配置原值和作用域。区分交付材料与宿主产物，逐项审查宿主改过的文件。修改前解决未完成合并及配置归属。
2. 定义保留集合，并为每份保留产物指定维护归属。在不保留 Notes 或 i18n 之前，按 [Notes 保留与停止新增规则](../../.agents/notes/README.zh.md#stop-creating-notes)及 [Notes 语言维护规则](../../.agents/notes/README.zh.md#language-maintenance)处理。不得删除记录或清空历史来制造空状态。
3. 从 seed 检出运行以下预检，将宿主路径替换为其实际 Git 根，将基线替换为可读取、可信的完整变更前提交 SHA。示例保留 foundation 与 Guide；完全退出使用 `--retain ''`。[退出预检](capability-exit.ts)拒绝未知能力和缺失依赖，不自动补齐；不依赖宿主扫描过滤，直接发现实际 Notes 残片，并用可信基线验证当前归档义务。它不写宿主文件或 Git 配置。失败时会指出需要处理的依赖、路径或基线。

   ```sh
   pnpm run verify-capabilities --host /absolute/host/root --retain foundation,guide --base <trusted-full-commit-sha>
   ```

4. 预检通过后，更新宿主任务路由及有效入站引用，再调整扫描与聚合命令。单独处理 [i18n 范围或能力退出](../../docs/i18n/README.zh.md#leave-and-rejoin)。先按所属操作说明恢复注册，再删除无用工具。只移除经过审查、明确列出且没有保留消费方的交付文件；绝不递归删除内容目录。
5. 运行保留的文档检查与真实业务任务。针对每项持续保护，通过实际聚合命令演练相关违规，再恢复正确输入并重跑。检查器文件存在或空命令成功都不能证明保护成立。对照记录的状态检查保留内容、历史、配置及无关工作。
6. 调整失败时保留诊断，仅恢复本次变更的文件、路由和配置值，并验证原组合。不得整体 reset 宿主或覆盖无关工作。配置冲突或未完成合并须先解决，再重试。

预检成功只证明可机械判断的依赖及 Notes 历史前提成立，不认证任务路由、普通内容归属、任意 shell 命令或替代实现；这些分别由审查及退出后的真实任务证明。

退出普通内容模块时保留生成文档，将模板与已填写项目事实区分处理，并在宿主入口声明文档维护位置、事实来源及适用检查。SCHEMA 或模板仍解释这些文档时继续保留；也可以采用真实替代约定，并修复可编辑宿主内容的有效入站链接。不得把链接降为纯文字、删除内容或改写其他保留模块的稳定规则。退出 Guide 不同时退出 i18n。

公共 skills 属于 foundation，不是单独退出单元。仅剩 foundation 且没有 Notes 持续保护义务时，宿主可接管普通文档维护并完全退出 seed。保留内容、业务行为、历史、LICENSE 与 NOTICE；退出不要求裁剪依赖包。

<a id="replace"></a>

## 替换归属或方法

列出各消费方使用的任务、输入、输出、失败行为、内容维护与历史保证。先证明新承担者满足这些要求，再撤销原路由；对其无法保留的保证明确处理。改变事实位置、决定归属或宿主命令绑定可以保持稳定模块正文不变。重命名命令或增加包装只证明这种绑定变化。

用宿主自有内容方法替换 Guide 时，建立真实约定，覆盖受众、前提、操作、预期结果、失败恢复和维护。按该约定调整保留的宿主指南、修复引用，并执行其任务及拒绝／恢复路径。然后撤下 Guide 路由及其无消费者的交付材料。同名文件、成功的空检查器或无人维护的文档都不能证明替换成立。

Notes 与 i18n 的替代实现必须按各自的 [Notes](../../.agents/notes/README.zh.md) 和 [i18n](../../docs/i18n/README.zh.md) 规则，保留完整的消费方义务、数据及历史保护。缺少证据时保留原能力。本流程不认证任意第三方实现，也不提供安装器、卸载器或自动语言／依赖包裁剪。

## 开发备注

无。
