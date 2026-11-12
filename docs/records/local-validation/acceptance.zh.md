---
description: "追踪本地验收报告精简与临时任务材料退役。"
---

# 本地验收产物

[English](acceptance.md) | 中文

## 摘要

2026-11-12，本地验收报告完成精简，选定历史证据与临时任务输出明确归属。[决定记录](../../../.agents/notes/implemented/simplification/2026-11-12-local-validation-artifacts.zh.md)维护报告与清理政策，[清理清单](cleanup.json)记录生成器提交、退役路径及磁盘实测结果。

## 目录

- [生成器验证](#generator)
- [历史证据](#history)
- [清理与边界](#cleanup)

<a id="generator"></a>

## 生成器验证

初始源码为 8a8bfca8bc16c4d15ab35d726fe279ad67bd4ffd，实施前工作区干净。报告标明每次执行的来源提交、未提交状态、时间与实际范围。

[聚合报告](evidence/generator-acceptance.json)与[原始日志](evidence/generator-tests.log)记录八项检查全部通过。修复审查发现的接入清单收尾复读后，[失败定向回归](evidence/generator-failure-controls.log)通过全部 11 个案例，[最终工具复验](evidence/generator-tools.log)通过 155 项 Node 测试及 273 项领域测试，零跳过。最终接入运行保留全部 12 个接入及 66 个生命周期身份。

独立审查发现失败报告路径会再次读取清单。首次读取时捕获字节及哈希后，收尾消除了该依赖。缺失清单回归验证失败报告、保留工作目录及其定位信息，打包和材料组装失败也具备相同证据检查。原子发布测试验证替换，以及失败临时写入的清理。真实安装包、接入和 Notes 验收成功后均移除了自己拥有的工作目录。

<a id="history"></a>

## 历史证据

[保留索引](evidence/retention.json)记录原位置、保留位置、字节数及 SHA256 身份。原始报告、日志和审查文本保留历史结论与路径，描述各自的来源版本和覆盖范围。

| 证据 | 来源身份及保留材料 |
|---|---|
| Foundation 重构 | c95cf07，以及[最终状态](evidence/foundation-state.json)、[聚合报告](evidence/foundation-acceptance.json)、[原始日志](evidence/foundation-tests.log)、[最终文档检查](evidence/foundation-final-docs.log)及[审查](evidence/foundation-review.txt) |
| Foundation 领域 | c4826e7，以及[审计](evidence/domains-audit.json)、[源码身份](evidence/domains-source-identities.json)、[聚合报告](evidence/domains-acceptance.json)、[原始日志](evidence/domains-tests.log)及[审查](evidence/domains-review.txt) |
| 共享 i18n 迁移 | b3f2679、[迁移结果](evidence/i18n-migration.json)、精确[旧包](evidence/i18n-before.tgz)与[新包](evidence/i18n-after.tgz)、[定制快照](evidence/i18n-custom-snapshot.json)、[聚合报告](evidence/i18n-acceptance.json)、[审计](evidence/i18n-audit.json)及[审查](evidence/i18n-review.txt) |
| 可选套件退役 | 85c91a6 与 499cd1b，以及[验证来源](evidence/retirement-provenance.json)、[已测源码归档](evidence/retirement-tested-source.tar.gz)、[聚合报告](evidence/retirement-acceptance.json)、[审计](evidence/retirement-audit.json)、[场景对照](evidence/retirement-scenarios.json)、[最终检查](evidence/retirement-final-checks.json)及[审查](evidence/retirement-review.txt) |
| 参考规范归位 | 4b405de 与 e1ce7a4，以及[安装升级结果](evidence/reference-upgrade.json) |
| 资源领域归位 | 8b776d8 与 6dbbcc7，以及[聚合报告](evidence/assets-acceptance.json)、[原交付哈希](evidence/assets-original-delivery.json)、[对照](evidence/assets-delivery-comparison.json)、[固定输入](evidence/assets-fixed-inputs.json)、[保护结果](evidence/assets-protection.json)及[审查](evidence/assets-review.txt) |
| 早期安装包 | 原 a79057c5f7a4 [报告](evidence/legacy-package-acceptance.json)及[日志](evidence/legacy-package-tests.log) |

i18n 安装包包含另行保留的未提交工作，因此记录的摘要标识实际迁移输入。定制提示词的前后快照字节相同，共用一份保留副本。可选套件退役归档保留已测 Git 树 9ed83c04b58d0dd8dd6aa6ee62cda08a64528e41，其来源记录区分完整测试树与最终文档树，并列明收尾检查。

<a id="cleanup"></a>

## 清理与边界

清理先复制选定证据并验证哈希，再移除点名的任务目录与过时单文件。当前固定名称报告和八项检查日志保留在 packages/repo-seed/.artifacts。根许可、冻结 Notes、运行样例、预期快照及原有翻译快照 refs 分别核对。

[清理清单](cleanup.json)记录空间缩减的实测结果。报告回归与脚本化验收证明本地软件行为，历史证据保留原有覆盖与验证边界；仅凭提交和未提交状态无法标识每个未提交字节。进程中断可能留下临时目录，各固定报告保留自己的运行身份。

## 开发备注

无。
