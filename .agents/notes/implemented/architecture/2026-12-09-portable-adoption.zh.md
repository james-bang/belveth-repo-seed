---
type: Decision
title: "Repo Seed 的可移植接入"
decision_status: implemented
---

[English](2026-12-09-portable-adoption.md) | 中文

## 问题

无论 Repo Seed 安装在哪里，贡献者都需要在新克隆中阅读仓库采用的指引。已发布的 0.1.0 生成的链接指向采用项目内的安装位置。在仅有全局 CLI（命令行界面）的临时仓库中，Docs 和 Notes 初始化报告成功，但随后的 `lint` 报告链接目标缺失。

## 决定

仓库拥有 `AGENTS.md`、采用的指引、决定记录及其 Git 历史。安装包拥有可执行工具和指引源文件。全局和项目内安装采用同一套材料投影。它将包内链接改为指向计划交付的项目文件或已有约定的项目自管文件，在必要的链接无法解析时指出源路径。Repo Seed 的实现保留在其源码和安装包中。交付的参考资料包含封存 Note 等操作步骤。如果源码链接只用于指出哪个检查器执行规则，参考资料直接说明规则。参见[材料投影](../../../../modules/adoption/src/materials.ts)和 [Notes 归档参考](../../../../modules/notes/assets/references/notes/archiving.md)。

[CLI 初始化流程](../../../../cli/main.ts)保留已有项目的模块选择。标准发行包首次接入没有配置的项目时，直接运行 `init` 会选中 Docs 和 Notes，维护者可以马上记录决定和运行检查。CLI 保留显式选择，包括仅用文档检查的 `--checks docs` 和选用 Codebase Wiki Pack 的 `--pack codebase-wiki`。选择 Notes 后，如果缺少 Git 工作树或可用的基线，`init` 会在写文件前提示如何继续。`init --dry-run` 预览接入变更。`lint` 报告宿主现有文档的断链和其他问题。

材料投影依据交付文件的字节重算双语配对记录。[宿主指引](../../../../cli/builtins.ts)、快速入门示例和可移植接入验收都在采用项目中使用公开命令 `repo-seed`。双语维护材料包含显式注册 Git 合并驱动的说明。注册方式如有调整，需要单独用真实 Git 合并验收，包括验证可执行工具不可用时是否留下冲突供审阅。参见[注册步骤](../../../../modules/i18n/assets/references/i18n/merge-setup.zh.md)。

## 曾考虑的替代方案

**复制包内链接直接指向的文件。** 试验方案将链接的直接目标复制到项目中。复制过来的手册仍引用其他包内文件，复制范围会继续扩大。

## 后果

维护者可以在每台机器上全局安装一次 Repo Seed，逐个初始化项目，再将生成的指引提交到 Git。贡献者克隆后即可阅读指引，在自己的机器上安装 Repo Seed 后即可执行 `repo-seed lint`。项目仍可通过开发依赖固定工具版本，再用 npm 脚本或项目约定的检查命令运行。参见[快速入门](../../../../README.zh.md)和[安装手册](../../../../docs/user/README.zh.md#install-details)。

升级时用现有的资源差异命令审阅静态副本，用根指令预览审阅 `AGENTS.md` 中带标记的区块。维护者审阅变更并保留项目政策、定制修改、决定记录和已封存归档。移除旧的项目内依赖前，维护者先审阅并应用可移植链接，并更新已有的旧版合并驱动注册。更新定制的双语指引时，需要审阅并确认两种语言。升级步骤见[安装手册](../../../../docs/user/README.zh.md#upgrade-from-0-1-0)。

本决定取代了[按任务接入决定](2026-11-13-user-journey.zh.md)中对项目内安装路径的依赖和首次接入的默认值。[根指令合入决定](2026-11-13-root-agent-entry.zh.md)继续约束宿主正文保护和差异区块审阅。

## 验证

临时原型把操作指引放进交付参考，让根指令使用公开命令，并将 Docs 和 Notes 设为默认选择。默认和显式全模块组合都在新仓库和普通克隆中通过 `lint`。克隆使用另一个全局安装目录，项目内没有 `node_modules`。

[打包验收](../../../../tests/acceptance/package.ts)使用打包的 CLI，覆盖默认接入和显式全模块组合。[全局接入用例](../../../../tests/acceptance/adoption/portable-global.ts)检查新克隆中的指引链接和锚点，再用另一处全局安装运行 `lint`。用例覆盖缺少 Git 基线时不写文件、重复接入、从已发布的 0.1.0 审阅升级，以及卸载旧依赖后的 Git 合并。[双语合并测试](../../../../modules/i18n/tests/translation-pairing-merge.spec.ts)覆盖可执行工具运行失败或不可用时的冲突恢复。
