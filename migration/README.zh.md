---
description: "查找已完成的来源引入、冻结原文及对应版本的迁移证据。"
---

# 迁移证据

[English](README.md) | 中文

## 摘要

本目录提供来源引入设计、历史账本及固定 Git 版本的证据入口。当前开发从[仓库入口](../README.zh.md)与[项目文档](../docs/README.zh.md)开始。[收束决定](../.agents/notes/implemented/process/2026-11-09-source-import-closure.zh.md)记录 DSH 与 CLI/OpenKnowledge 追溯的截止版本。

## 目录

- [读取 Git 留档](#archive)
- [查找历史证据](#reading)
- [设计状态与遗留义务](#design-status)
- [目录导航](#layout)
- [保留与再次引入](#ownership)

<a id="archive"></a>

## 读取 Git 留档

完整原文、补丁和验收记录保留在提交 `511e68abda0a203c1a57ac2e425d5220eb2a220f`。本页历史链接的 ref 和 path 参数标识固定提交与原仓库路径，anchor 参数保留原锚点；链接标题提供 git show 命令。该入口支持本地读取，不要求提交已发布到网页。

在包含该提交历史的仓库中读取单份材料：

```sh
git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md
```

需要离线查阅全部材料时，导出到临时目录：

```sh
archive_dir=$(mktemp -d)
git archive --output="$archive_dir/evidence.tar" 511e68abda0a203c1a57ac2e425d5220eb2a220f migration/upstream migration/patches migration/records
tar -xf "$archive_dir/evidence.tar" -C "$archive_dir"
```

导出包含原始 891 个文件，Git 留档保留它们的字节和历史路径。浅克隆需要先取得该提交的历史；材料导出不恢复日常工作区副本。完整 Git 历史继续占用存储，工作区删减不等于克隆体积同比下降。

<a id="reading"></a>

## 查找历史证据

按主题查找，先读设计了解预期范围，再读实施报告判断实际结果和覆盖边界。以下报告从固定 Git 留档读取，描述其记录版本，不代表当前检出状态。[总体设计](designs/completed/2026_09_11-01-belveth-repo-seed-设计与移植打磨指南.md)说明最初的引入范围。

### 文档引入与写作方法

这些记录说明引入的文档及选定的接入写作方法。

| 主题 | 证据 |
|---|---|
| 公共文档与 i18n | [第一批验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fbatch-one%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/batch-one/acceptance.md") |
| Agent Notes | [Notes 验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fnotes%2Fnotes-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/notes/notes-acceptance.md") |
| 首版交付 | [最终验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Ffirst-release%2Ffinal-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/first-release/final-acceptance.md") |
| 写作契约 | [Schema 验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fschema%2Fschema-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/schema/schema-acceptance.md") |
| 独立方法 | [去耦验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdecoupling%2Fdecoupling-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/decoupling/decoupling-acceptance.md") |
| Markdown 模块 | [实施与验收边界](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmarkdown-modules%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/markdown-modules/acceptance.md") |

### 能力接入与退出

这些记录保留对应版本的接入组合、宿主保护及退出行为。

| 主题 | 证据 |
|---|---|
| 最小能力组合 | [验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fminimal-capabilities%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/minimal-capabilities/acceptance.md") |
| 能力推广 | [验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-rollout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-rollout/acceptance.md")、[语义审查](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-rollout%2Fsemantic-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-rollout/semantic-review.md") |
| 退出与替换 | [生命周期验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-lifecycle%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-lifecycle/acceptance.md") |
| 维护职责 | [归属验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-ownership%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-ownership/acceptance.md") |
| Notes 独立于 i18n | [解耦验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fnotes-i18n-decoupling%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/notes-i18n-decoupling/acceptance.md") |
| 无消费材料清理 | [定向验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fentropy-reduction%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/entropy-reduction/acceptance.md")、[完整接入演练](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fentropy-reduction%2Ffull-acceptance-2026-09-22.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/entropy-reduction/full-acceptance-2026-09-22.md") |

### OpenKnowledge 与 CLI 交付

这些记录连接来源分析、抽取和安装后的行为，并在相应报告中保留真实 Agent 演练。

| 主题 | 证据 |
|---|---|
| OpenKnowledge 抽取 | [来源调研](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fsource-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/source-review.md")、[CLI 源码映射](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-source-map.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-source-map.md")、[测试承接](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-tests-20260923%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-tests-20260923/acceptance.md") |
| 静态契约与 Pack 入口 | [映射](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fstatic-contracts%2Fsource-mapping.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/static-contracts/source-mapping.md")、[验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fstatic-contracts%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/static-contracts/acceptance.md")、[入口修订](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fstatic-contracts%2Fentrance-snippet-20260924%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/static-contracts/entrance-snippet-20260924/acceptance.md") |
| Legacy 包与宿主配置 | [最终验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-package%2F20260923-final-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-package/20260923-final-acceptance.md")、[宿主配置](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-package%2F20260923-host-config.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-package/20260923-host-config.md") |
| 统一 CLI | [整合验收与旧版支持边界](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md") |

### 仓库整理与来源收束

这些已有工程记录在 Git 留档中保留原主题路径和原始输出。

| 主题 | 证据 |
|---|---|
| 迁移材料整理 | [验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmaterial-organization%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/material-organization/acceptance.md") |
| 设计归属 | [归位验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdesign-routing%2Fdesign-routing-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/design-routing/design-routing-acceptance.md") |
| 脚本职责 | [目录验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fscript-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/script-layout/acceptance.md") |
| 脚本说明文档 | [README 验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fscripts-readme%2Fscripts-readme-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/scripts-readme/scripts-readme-acceptance.md") |
| 测试与维护工具 | [目录验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Ftest-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/test-layout/acceptance.md") |
| 项目文档与交付规则 | [归属验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdocumentation-ownership%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/documentation-ownership/acceptance.md") |
| 来源引入收束 | [收束验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fsource-import-closure%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/source-import-closure/acceptance.md") |
| 领域清单 | [目录验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdomain-manifest-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/domain-manifest-layout/acceptance.md") |
| Wiki 运行时 | [目录验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fwiki-runtime-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/wiki-runtime-layout/acceptance.md") |
| 维护工具 TypeScript 配置 | [配置验收](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmaintenance-config-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/maintenance-config-layout/acceptance.md") |

<a id="design-status"></a>

## 设计状态与遗留义务

设计批准、实施和验收是不同事实。已完成设计保留历史表述，由报告说明实际执行结果。completed 之外的两份设计具有不同的遗留范围。

| 设计 | 证据与当前阅读方式 |
|---|---|
| [Markdown 模块与渐进式披露](designs/2026_09_22-01-Markdown模块引入与渐进式披露设计.md) | 模块整理已实施。[报告](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmarkdown-modules%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/markdown-modules/acceptance.md")覆盖 24 条脚本接入路径中的 10 条，并明确缺少设计要求的真实 Agent 用户旅程验收，仍保留未完成的验收义务。 |
| [OpenKnowledge 无服务框架](designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md) | 来源抽取及后续 CLI 交付已有上列已完成专项设计和证据。通用插件保留为[后置提案](../.agents/notes/proposed/process/2026-09-22-open-knowledge-headless-reuse.zh.md)。当前产品工作遵循固定组合的 [MVP 设计](../docs/designs/2026_10_16-01-BelVeth-MVP知识维护设计.md)，插件工作不属于未完成的来源引入任务。 |

<a id="layout"></a>

## 目录导航

| 位置 | 历史职责 |
|---|---|
| [files.json](files.json) 与 [changes.md](changes.md) | 冻结的逐文件来源、适配理由和登记哈希 |
| [designs/](designs/) | 历史来源引入设计及[设计状态](#design-status)说明的遗留范围 |
| [designs/completed/](designs/completed/) | 已完成设计，保留原文与覆盖边界 |
| [records/](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records") | 按主题相邻存放报告、演练和原始证据 |
| [upstream/](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream") | 固定来源原文 |
| [patches/](README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fpatches#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/patches") | 冻结的适配补丁 |

[整理决定](../.agents/notes/implemented/process/2026-09-17-migration-material-organization.zh.md)维护主题归集与历史保真。BelVeth 产品设计归[项目文档](../docs/README.zh.md)，当前决定理由归根 [Agent Notes](../.agents/notes/README.zh.md)。

<a id="ownership"></a>

## 保留与再次引入

files.json 的 files 与 historicalFiles 两份列表均描述历史引入，原样保留。当前源码不需要目标登记、补丁刷新或账本哈希更新。原件、补丁和原始结果从上述 Git 留档读取，工作区完整自检不再校验已退役的副本。来源许可与署名独立保留在交付中。

普通仓库开发新增的正式证据归[工程验收记录](../docs/records/README.zh.md)，日常输出留在忽略目录。再次主动引入上游改动时单独记录来源、版本、许可、适配与实际验收。当前 [Notes 封存保护](../packages/cli/src/notes/README.zh.md)及可信基线要求继续有效。

## 开发备注

无。
