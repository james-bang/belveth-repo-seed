---
type: Decision
title: "统一的项目知识维护 CLI"
decision_status: implemented
---

[English](2026-11-09-unified-knowledge-cli.md) | 中文

## 问题

Wiki 与 Legacy 分包重复维护安装、路由和交付状态。固定组合保留通用模块登记表，会形成第二份文件与依赖描述。但宿主配置、确认历史和冻结 Notes 必须延续。

## 决定

`@belveth/repo-seed` 提供 `repo-seed init`、聚合 `repo-seed lint`、配对确认和归档封存，以及专项 i18n 与预算操作。每项规则只有一份实现，并接收明确宿主根目录。有限的 `checks` 字段选择内置领域，宿主设置按[基础能力决定](2026-11-11-document-foundation-refactor.zh.md)使用 `.agents/repo-seed-config.yml` 的 `docs` 与 `i18n` 分区。配置必须显式包含 `checks` 列表。Notes 仍可独立于 i18n 使用。

资源在 [assets](../../../../modules/adoption/assets) 保留唯一可编辑源。seed 创建缺失文件、适配真实资源链接，并保留已有宿主文件。[根指令合入决定](2026-11-13-root-agent-entry.zh.md)允许首次创建或有边界地追加，保留原字节，并提供显式手工退出与差异审阅；安装和检查不注册 Git 设置。仓库专用资源验证检查实际交付，退出预检保留历史保护，无须通用依赖遍历。

Wiki 和 Notes 共用 [OKF 参考规范](../../../../modules/okf/assets/references/okf.md)，宿主相对路径为 .agents/references/okf.md。无论 Wiki 位于何处，Pack 都引导读者从项目根找到这份规范。本地 JSON Schema 仍是 lint 的独立输入。

[共享资源归属决定](2026-11-12-shared-assets-ownership.zh.md)维护 Wiki 参考资料的交付与内容树边界。起始内容与编写方法使用普通 Markdown 和 YAML 文件。[CLI 契约](../../../../README.zh.md)和 [Pack 契约](../../../../modules/wiki/assets/references/wiki/SCHEMA.md)维护当前配置、静态规则与入口接入。不提供通用插件接口。选择性上游行为测试、本地契约测试与独立安装包检查提供不同证据；[测试映射](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-tests-20260923%2Fupstream-cases.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-tests-20260923/upstream-cases.md")记录保留与排除的案例。权限相关跳过属于未覆盖，机械检查不能证明 Agent 工作流完成或内容质量。

本决定替代 [Legacy 包装](2026-09-23-legacy-package.zh.md)、[维护归属](../process/2026-09-21-capability-maintenance-ownership.zh.md)和[能力组合](../process/2026-09-17-pluggable-capabilities.zh.md)决定中有关独立路由、包构建、生成材料和通用登记表的条款。安装工具边界、来源声明、宿主归属和安全退出的理由仍有效。没有整篇记录被完全替代；冻结记录保持不变。

[整合设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_11_09-01-Legacy%E5%90%91CLI%E6%95%B4%E5%90%88%E4%B8%8E%E9%80%80%E5%BD%B9%E6%96%B9%E6%A1%88.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_11_09-01-Legacy向CLI整合与退役方案.md")和[实施记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md")维护迁移范围与证据。当前源码维护 Node.js 24 CLI。项目尚未发布，没有旧用户或历史版本支持承诺；Git 留档保存来源证据。

[发布前清理决定](../simplification/2026-11-12-prerelease-cleanup.zh.md)撤回旧 MVP 与插件提案，移除旧版升级路径，保留当前架构、宿主保护及已验证行为。撤回计划不代表其实质内容或真实 Agent 验收已经完成。

[产品命名决定](2026-11-10-repo-seed-product-identity.zh.md)维护 Repo Seed 产品名、包名和 init 命令。本记录继续维护固定组合、领域选择、宿主边界及上述替代方案。

[按任务接入决定](2026-11-13-user-journey.zh.md)维护首次 init 默认值、显式检查选择、可执行交接及只读资源比较。固定组合及宿主数据归属仍由本记录维护。

## 曾考虑的替代方案

**一个命令背后保留两个包：**没有已确认的独立维护需求，却保留了重复构建、发布和资源状态。

**引入临时 Legacy 公共 API：**增加迁移后即删除的契约，直接调用内部函数已经足够。

**随旧入口删除依赖历史的操作：**会丢失调用者仍需要的暂存区检查、clone 恢复、安全合并与归档保护。

## 后果

内部调用者和手动采用的指令必须一起迁移。安装验收、真实 Git 历史与退出测试保护单元测试无法独自证明的边界。选择范围不授权删除数据或取消历史义务。部分运行保留诊断，执行失败返回 2；普通 lint 不修改宿主文件、索引与 refs。
