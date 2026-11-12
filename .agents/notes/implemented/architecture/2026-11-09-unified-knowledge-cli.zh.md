# Agent Note: 统一的项目知识维护 CLI

Status: implemented

[English](2026-11-09-unified-knowledge-cli.md) | 中文

## 问题

Wiki 与 Legacy 分包重复维护安装、路由和交付状态。固定组合保留通用模块登记表，会形成第二份文件与依赖描述。但宿主配置、确认历史和冻结 Notes 必须延续。

## 决定

`@belveth/repo-seed` 提供 `repo-seed init`、聚合 `repo-seed lint`、配对确认和归档封存，以及专项 i18n 与预算操作。每项规则只有一份实现，并接收明确宿主根目录。有限的 `checks` 字段选择内置领域，宿主设置按[基础能力决定](2026-11-11-document-foundation-refactor.zh.md)使用 `.agents/repo-seed-config.yml` 的 `docs` 与 `i18n` 分区。未声明 `checks` 的旧配置保持 Wiki-only。Notes 仍可独立于 i18n 使用。

资源在 [assets](../../../../packages/repo-seed/assets) 保留唯一可编辑源。seed 创建缺失文件、适配真实资源链接，并保留已有宿主文件。根指令显式合并；安装和检查不注册 Git 设置。仓库专用资源验证检查实际交付，退出预检保留历史保护，无须通用依赖遍历。

只有启用 Wiki 时才交付 [OKF 参考规范](../../../../packages/repo-seed/assets/.agents/references/okf.md)，宿主相对路径为 .agents/references/okf.md。无论 Wiki 位于何处，Pack 都引导读者从项目根找到这份规范。本地 JSON Schema 仍是 lint 的独立输入。

Pack 资源使用相对路径直接对应生成内容树的普通 Markdown/YAML 文件；seed 使用普通数据和函数，不引入映射清单、模板引擎或自定义 Pack 接口。[CLI 契约](../../../../packages/repo-seed/README.zh.md)和 [Pack 契约](../../../../packages/repo-seed/assets/packs/codebase-wiki/.belveth/SCHEMA.md)维护当前配置、静态规则与手动入口接入。通用插件仍为提案。选择性上游行为测试、本地契约测试与独立安装包检查提供不同证据；[测试映射](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-tests-20260923%2Fupstream-cases.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-tests-20260923/upstream-cases.md")记录保留与排除的案例。权限相关跳过属于未覆盖，机械检查不能证明 Agent 工作流完成或内容质量。

本决定替代 [Legacy 包装](2026-09-23-legacy-package.zh.md)、[维护归属](../process/2026-09-21-capability-maintenance-ownership.zh.md)和[能力组合](../process/2026-09-17-pluggable-capabilities.zh.md)决定中有关独立路由、包构建、生成材料和通用登记表的条款。安装工具边界、来源声明、宿主归属和安全退出的理由仍有效。没有整篇记录被完全替代；冻结记录保持不变。

[整合设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_11_09-01-Legacy%E5%90%91CLI%E6%95%B4%E5%90%88%E4%B8%8E%E9%80%80%E5%BD%B9%E6%96%B9%E6%A1%88.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_11_09-01-Legacy向CLI整合与退役方案.md")和[实施记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md")维护迁移范围与证据。当前源码维护 Node.js 24 CLI；旧 Node.js 22/MIT 包可从记录的源版本和留存的本地 tarball 复现。删除当前 Legacy 源码不表示早期分发版本没有用户，也不终止未知的支持承诺。本次不发布安装包。

[固定 MVP 提案](../../proposed/architecture/2026-10-16-belveth-mvp-integration.zh.md)仍为 proposed：实质 Wiki 正文和维护提交索引属于后续独立工作。[Headless 提案](../../proposed/process/2026-09-22-open-knowledge-headless-reuse.zh.md)保留其提取理由，本次不引入插件接口。

[产品命名决定](2026-11-10-repo-seed-product-identity.zh.md)维护 Repo Seed 产品名、包名和 init 命令。本记录继续维护固定组合、领域选择、宿主边界及上述替代方案。

## 曾考虑的替代方案

**一个命令背后保留两个包：**没有已确认的独立维护需求，却保留了重复构建、发布和资源状态。

**引入临时 Legacy 公共 API：**增加迁移后即删除的契约，直接调用内部函数已经足够。

**随旧入口删除依赖历史的操作：**会丢失调用者仍需要的暂存区检查、clone 恢复、安全合并与归档保护。

## 后果

内部调用者和手动采用的指令必须一起迁移。安装验收、真实 Git 历史与退出测试保护单元测试无法独自证明的边界。选择范围不授权删除数据或取消历史义务。部分运行保留诊断，执行失败返回 2；普通 lint 不修改宿主文件、索引与 refs。
