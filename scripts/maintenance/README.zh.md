---
description: "检查交付资源、冻结引入证据及指定宿主的退出前提。"
---

# 资源交付与退出检查

[English](README.md) | 中文

## 摘要

检查交付资源完整性，并对指定宿主执行只读退出预检。这些工具属于 seed；宿主只接收所选能力的交付材料。独立宿主演练见[接入验收](../../packages/cli/tests/adoption/README.zh.md)。接入从[项目入口](../../packages/cli/README.zh.md#adopt-modules)开始。

## 目录

- [架构与退出检查](#checks)
- [历史证据](#history)
- [退出能力](#exit)
- [替换归属或方法](#replace)

<a id="checks"></a>

## 架构与退出检查

从仓库根目录运行 `pnpm run verify-resources`。

从仓库根目录运行 `pnpm run lint`，先使用本目录的 [TypeScript 配置](tsconfig.json)检查维护工具，再使用 CLI 包的配置检查 CLI。

[verify-resources.ts](verify-resources.ts) 从唯一的 [assets](../../packages/cli/assets) 源树生成临时宿主，校验全部交付链接和双语结构。安装验收另外对比 tarball 资源字节并运行真实 CLI。资源树本身描述交付文件，不维护第二套模块归属或依赖图。运行时与静态资源必须完整，历史退出保护由 [capability-exit.ts](capability-exit.ts) 独立维护。

<a id="history"></a>

## 历史证据

从仓库根目录运行 `pnpm run verify-migration`。[verify-migration.ts](verify-migration.ts)校验[冻结账本](../../migration/files.json)中保留的原文、补丁和参考文件哈希。两份文件列表均描述已完成引入；历史目标路径与哈希不约束当前代码，也不要求登记新文件。证据缺失或变化时失败，不写文件。清单和输入被同时修改仍由 Git 审查保护。

`pnpm run test:all` 包含此检查，仓库 CI 工作流也调用该完整自检。日常文档聚合检查当前文档和交付资源。[收束决定](../../.agents/notes/implemented/process/2026-11-09-source-import-closure.zh.md)记录截止版本与再次引入政策；[整仓验收](../../packages/cli/tests/workspace-acceptance.ts)在独立仓库和 clone 中演练源码演进及证据违规。

<a id="exit"></a>

## 退出能力

维护者明确执行退出；seed 预检只读取宿主。保留集合声明变更后必须留下的能力和保护材料，不要求每项保留流程继续接收新内容。所有非 foundation 能力都要求 `foundation`。空保留集合表示完全退出 seed，不代表允许删除宿主内容、历史或许可声明。

1. 记录宿主 Git 根、可信变更前提交、采用文件及其身份、项目绑定、生成内容、活动与归档 Notes，以及 Git 配置原值和作用域。区分交付材料与宿主产物，逐项审查宿主改过的文件。修改前解决未完成合并及配置归属。
2. 定义保留集合，并为每份保留产物指定维护归属。在不保留 Notes 或 i18n 之前，按 [Notes 保留与停止新增规则](../../packages/cli/assets/.agents/notes/README.zh.md#stop-creating-notes)及 [Notes 语言维护规则](../../packages/cli/assets/.agents/notes/README.zh.md#language-maintenance)处理。不得删除记录或清空历史来制造空状态。
3. 从 seed 检出运行以下预检，将宿主路径替换为其实际 Git 根，将基线替换为可读取、可信的完整变更前提交 SHA。示例保留 foundation 与 Guide；完全退出使用 `--retain ''`。[退出预检](capability-exit.ts)拒绝未知能力和缺失依赖，不自动补齐；不依赖宿主扫描过滤，直接发现实际 Notes 残片，并用可信基线验证当前归档义务。它不写宿主文件或 Git 配置。失败时会指出需要处理的依赖、路径或基线。

   ```sh
   pnpm run check:exit --host /absolute/host/root --retain foundation,guide --base <trusted-full-commit-sha>
   ```

4. 预检通过后，更新宿主任务路由及有效入站引用，再调整扫描与聚合命令。单独处理 [i18n 范围或能力退出](../../packages/cli/assets/docs/i18n/README.zh.md#leave-and-rejoin)。先按所属操作说明恢复注册，再删除无用工具。只移除经过审查、明确列出且没有保留消费方的交付文件；绝不递归删除内容目录。
5. 运行保留的文档检查与真实业务任务。针对每项持续保护，通过实际聚合命令演练相关违规，再恢复正确输入并重跑。检查器文件存在或空命令成功都不能证明保护成立。对照记录的状态检查保留内容、历史、配置及无关工作。
6. 调整失败时保留诊断，仅恢复本次变更的文件、路由和配置值，并验证原组合。不得整体 reset 宿主或覆盖无关工作。配置冲突或未完成合并须先解决，再重试。

预检成功只证明可机械判断的依赖及 Notes 历史前提成立，不认证任务路由、普通内容归属、任意 shell 命令或替代实现；这些分别由审查及退出后的真实任务证明。

退出普通内容模块时保留生成文档，将模板与已填写项目事实区分处理，并在宿主入口声明文档维护位置、事实来源及适用检查。SCHEMA 或模板仍解释这些文档时继续保留；也可以采用真实替代约定，并修复可编辑宿主内容的有效入站链接。不得把链接降为纯文字、删除内容或改写其他保留模块的稳定规则。退出 Guide 不同时退出 i18n。

公共 skills 属于 foundation，不是单独退出单元。仅剩 foundation 且没有 Notes 持续保护义务时，宿主可接管普通文档维护并完全退出 seed。保留内容、业务行为、历史、LICENSE 与 NOTICE；退出不要求裁剪依赖包。

<a id="replace"></a>

## 替换归属或方法

列出各消费方使用的任务、输入、输出、失败行为、内容维护与历史保证。先证明新承担者满足这些要求，再撤销原路由；对其无法保留的保证明确处理。改变事实位置、决定归属或宿主命令绑定可以保持稳定模块正文不变。重命名命令或增加包装只证明这种绑定变化。

用宿主自有内容方法替换 Guide 时，建立真实约定，覆盖受众、前提、操作、预期结果、失败恢复和维护。按该约定调整保留的宿主指南、修复引用，并执行其任务及拒绝／恢复路径。然后撤下 Guide 路由及其无消费者的交付材料。同名文件、成功的空检查器或无人维护的文档都不能证明替换成立。

Notes 与 i18n 的替代实现必须按各自的 [Notes](../../packages/cli/assets/.agents/notes/README.zh.md) 和 [i18n](../../packages/cli/assets/docs/i18n/README.zh.md) 规则，保留完整的消费方义务、数据及历史保护。缺少证据时保留原能力。本流程不认证任意第三方实现，也不提供安装器、卸载器或自动语言／依赖包裁剪。

## 开发备注

无。
