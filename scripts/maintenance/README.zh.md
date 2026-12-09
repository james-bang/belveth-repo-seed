---
description: "检查交付资源及指定宿主的退出前提。"
---

# 资源交付与退出检查

[English](README.md) | 中文

## 摘要

检查交付资源完整性，并对指定宿主执行只读退出预检。这些工具属于 seed；宿主只接收所选能力的交付材料。独立宿主演练见[接入验收](../../CONTRIBUTING.zh.md#acceptance-tests)。接入从[项目入口](../../README.zh.md#adopt-modules)开始。

## 目录

- [架构与退出检查](#checks)
- [历史证据](#history)
- [退出能力](#exit)
- [替换归属或方法](#replace)

<a id="checks"></a>

## 架构与退出检查

从仓库根目录运行 `pnpm run verify-resources`。

从仓库根目录运行 `pnpm run lint`，唯一的 [TypeScript 配置](../../tsconfig.json)显式共同检查源码、测试及维护工具。

[verify-resources.ts](verify-resources.ts) 先检查根共享别名指向源、宿主配置与 Notes 保留实文件，再从所选模块的[资源](../../modules/adoption/assets/README.zh.md) 源树生成临时宿主，校验全部交付链接和双语结构。安装验收另外对比 tarball 资源字节并运行真实 CLI。资源树本身描述交付文件，不维护第二套模块归属或依赖图。运行时与静态资源必须完整，历史退出保护由 [capability-exit.ts](capability-exit.ts) 独立维护。

<a id="history"></a>

## 历史证据

从[来源引入收束决定](../../.agents/notes/implemented/process/2026-11-09-source-import-closure.zh.md)查找固定提交和原始路径。原工作区证据检查随副本退役，普通源码修改无需更新迁移哈希或补丁。

[整仓验收](../../tests/acceptance/workspace.ts)将留档版本保留为真实祖先，并在普通 clone 中验证历史引用。[Notes](../../docs/user/README.zh.md#notes-archives)保留独立的封存校验和可信基线要求。

<a id="exit"></a>

## 退出能力

维护者明确执行退出；seed 预检只读取宿主。保留集合声明变更后必须留下的能力和保护材料，不要求每项保留流程继续接收新内容。所有非 foundation 能力都要求 `foundation`。空保留集合表示完全退出 seed，不代表允许删除宿主内容、历史或许可声明。

1. 记录宿主 Git 根、可信变更前提交、采用文件及其身份、项目绑定、生成内容、活动与归档 Notes，以及 Git 配置原值和作用域。区分交付材料与宿主产物，逐项审查宿主改过的文件。修改前解决未完成合并及配置归属。
2. 定义保留集合，并为每份保留产物指定维护归属。在不保留 Notes 或 i18n 之前，按 [Notes 保留与停止新增规则](../../modules/notes/assets/references/notes/README.zh.md#stop-creating-notes)及 [配对范围规则](../../modules/i18n/assets/references/i18n/maintenance.zh.md#leave-and-rejoin)处理。不得删除记录或清空历史来制造空状态。
3. 从 seed 检出运行以下预检，将宿主路径替换为其实际 Git 根，将基线替换为可读取、可信的完整变更前提交 SHA。示例保留 foundation 与 i18n；完全退出使用 `--retain ''`。[退出预检](capability-exit.ts)拒绝未知能力和缺失依赖，不自动补齐；不依赖宿主扫描过滤，直接发现实际 Notes 残片，并用可信基线验证当前归档义务。它不写宿主文件或 Git 配置。失败时会指出需要处理的依赖、路径或基线。

   ```sh
   pnpm run check:exit --host /absolute/host/root --retain foundation,i18n --base <trusted-full-commit-sha>
   ```

4. 预检通过后，更新宿主任务路由及有效入站引用，再调整扫描与聚合命令。单独处理 [i18n 范围或能力退出](../../modules/i18n/assets/references/i18n/maintenance.zh.md#leave-and-rejoin)。先按所属操作说明恢复注册，再删除无用工具。删除能力参考前，按保留选择审查并刷新条件指引。对仍然必需的参考建立已审阅的宿主替代规则，或继续保留。init 不会修复已有采用文件。只移除经过审查、明确列出且没有保留消费方的交付文件；绝不递归删除内容目录。
5. 运行保留的文档检查与真实业务任务。针对每项持续保护，通过实际聚合命令演练相关违规，再恢复正确输入并重跑。检查器文件存在或空命令成功都不能证明保护成立。对照记录的状态检查保留内容、历史、配置及无关工作。
6. 调整失败时保留诊断，仅恢复本次变更的文件、路由和配置值，并验证原组合。不得整体 reset 宿主或覆盖无关工作。配置冲突或未完成合并须先解决，再重试。

预检成功只证明可机械判断的依赖及 Notes 历史前提成立。主记录和不解释内容的附件要求 Notes 与 foundation；附件不会强制引入 i18n。选定双语范围与审查义务仍由宿主政策负责。预检不认证任务路由、普通内容归属、任意 shell 命令或替代实现；这些分别由审查及退出后的真实任务证明。

撤下写作材料时，保留宿主普通文档，区分随附模板与已经填写的项目事实，并在宿主入口明确其维护位置、事实来源及适用检查。保留文档仍依赖随附契约时继续保留该契约，或建立宿主自有替代约定并修复可编辑的入站链接。不得将链接降为纯文字、删除宿主内容或改写其他保留能力的稳定规则。i18n 范围和 Notes 历史义务分别遵循自己的退出规则。

通用 Skills 归 foundation，不是单独退出单元；归档与手动翻译 Skills 分别归 Notes 与 i18n。仅剩 foundation 且没有 Notes 持续保护义务时，宿主可接管普通文档维护并完全退出 seed。保留内容、业务行为、历史、LICENSE 与 NOTICE；退出不要求裁剪依赖包。

<a id="replace"></a>

## 替换归属或方法

列出各消费方使用的任务、输入、输出、失败行为、内容维护与历史保证。先证明新承担者满足这些要求，再撤销原路由；对其无法保留的保证明确处理。改变事实位置、决定归属或宿主命令绑定可以保持稳定模块正文不变。重命名命令或增加包装只证明这种绑定变化。

替换随附写作方法时，宿主需要为受众、前提、操作、结果、恢复和维护建立自己的约定。撤下无消费者材料前，调整保留文档、修复引用并执行其任务及拒绝/恢复路径。同名文件、成功的空检查器或没有归属的文档不能证明替换成立。

Notes 与 i18n 的替代实现必须按各自的 [Notes](../../modules/notes/assets/references/notes/README.zh.md) 和 [i18n](../../modules/i18n/assets/references/i18n/maintenance.zh.md) 规则，保留完整的消费方义务、数据及历史保护。缺少证据时保留原能力。本流程不认证任意第三方实现，也不提供安装器、卸载器或自动语言／依赖包裁剪。

## 开发备注

无。
