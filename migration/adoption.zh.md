---
description: "选择模块，将必要文件合入宿主仓库，并在不依赖 DSH 的条件下验证结果。"
---

# 接入 seed 模块

[English](adoption.md) | 中文

## 摘要

选择模块，将必要文件合入宿主仓库，并在不依赖 DSH 的条件下验证结果。

## 目录

- [选择文件](#section-1)
- [合并宿主配置](#section-2)
- [路由所选规则](#section-3)
- [检查与来源](#section-4)
- [初始化与验证](#section-5)

<a id="section-1"></a>

## 选择文件

以 [modules.json](modules.json) 为文件和依赖清单。每个内容模块都带入入口、公共文档和 i18n 基础。Notes 携带规则、归档 skill 与工具；开发方法携带三个 skills 及基础文档模板。选中目录与共享辅助文件只复制一次。首次采用 Notes 仅带入空归档规则与清单，不复制 seed 已实现记录。

<a id="section-2"></a>

## 合并宿主配置

保留宿主 README、AGENTS、包身份、已有命令、CI 和业务测试。按 seed package.json 的版本范围合入文档依赖，保留宿主依赖并明确解决冲突。新的纯工具包复制 seed 锁文件；已有包则重新解析并审查合并后的锁文件。仅在不存在时复制 tsconfig 与 Vitest 配置，否则把选中工具加入宿主配置或使用单独命名的工具配置。不要覆盖已有 test 或 lint；需要时使用 docs:lint/docs:test:tools 别名并更新所有调用方。

<a id="section-3"></a>

## 路由所选规则

把选中模块 README 的导航合入宿主入口。docs 模板是填写说明，不是项目事实。未选模块的链接应改到宿主所属位置，或连同条件分支移除。尤其未选 Notes 时，从根规则及共享 skills 中移除其强制读取、写入和归档分支，不保留归档命令。DSH 产品分支保持条件化。采用的 README 中迁移专用导航改到本地命令与规则归属，不得停用断链检查来让不完整复制通过。

<a id="section-4"></a>

## 检查与来源

test:docs 编排公共 Markdown、预算、skill 元数据、配对和提示词检查，仅在选择 Notes 时增加其三项检查。宿主不加入 verify-migration 或 seed 验收命令。选中方法引用的 .txt 来源保留在 migration/upstream，字节不变，只作证据而非宿主指令。不复制迁移设计、报告、补丁、账本或验收样例。只采用日常工具时可去掉源码测试及其样例；采用工具开发时将二者一起保留。调整 Markdown 发现范围覆盖宿主文档，并在每个新增目录用断链验证。

<a id="section-5"></a>

## 初始化与验证

审查锁文件后用 pnpm install --frozen-lockfile 安装。按真实代码、命令和操作填写选中模板，更新双语并对每组已审查正文执行 verify-translation-pairing --write。提交确认内容以便新克隆恢复。Notes 从空清单及真实 Git 基线开始；保留 DSH_ARCHIVE_BASE_REF 供 CI 对照可信变更前提交。分别运行文档检查与宿主业务测试，报告结果及缺失证据。[验收实现](scripts/adoption-acceptance.ts) 使用 Python CLI 宿主验证 Notes、无 Notes 的 Guide 及完整组合。

## 开发备注

无。
