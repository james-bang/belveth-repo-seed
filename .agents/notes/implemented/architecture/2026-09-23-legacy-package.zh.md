---
type: Decision
title: "可独立安装的旧工具包"
decision_status: implemented
---

[English](2026-09-23-legacy-package.md) | 中文

## 问题

独立安装的文档工具需要定位宿主配置、文件与 Git，不能将安装目录当作项目。可复用规则也需要明确交付边界，保留宿主归属和仓库历史。

## 决定

安装工具拥有可执行代码与依赖；宿主拥有采用的指令、正文、配置和 Git 历史。[统一 CLI 决定](2026-11-09-unified-knowledge-cli.zh.md)维护当前包路由与交付，其单包替代独立 Legacy 可执行入口与生成材料；历史源码通过 Git 留档保留，不承担旧版本支持承诺。[原设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_23-03-Legacy%E7%8B%AC%E7%AB%8B%E5%8C%85%E4%B8%8E%E6%89%8B%E5%8A%A8%E6%8E%A5%E5%85%A5%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_23-03-Legacy独立包与手动接入设计.md")描述先前发布边界。

资源在 `foundation/assets` 维护，运行代码归 `cli/`、`foundation/src/` 与 `src/modules/`。根指令链接包内源文件；根 references 和 Skills 指向包内源文件，Notes 入口绑定 references/notes 共享规则；其他宿主继续拥有独立采用副本。实际 Notes 与冻结归档保留根目录归属。宿主设置仍相对项目根，按[基础能力决定](2026-11-11-document-foundation-refactor.zh.md)归 `.agents/repo-seed-config.yml` 的 `docs` 与 `i18n` 分区，不要求宿主 scripts 目录。根包清单维护产品及维护工具依赖，不再依赖自身。仓库退出检查保留调用者工作目录。

DSH 仍是已完成的来源引入：许可与 NOTICE 保留身份和采用提交，历史清单条目与来源补丁冻结。Git、决定和测试维护当前行为。再次主动引入 DSH 改动时单独记录来源。[来源引入收束决定](../process/2026-11-09-source-import-closure.zh.md)结束 CLI/OpenKnowledge 目标及补丁的持续维护，同时保留其证据与署名。

[职责决定](../process/2026-09-22-script-responsibility-layout.zh.md)和[维护决定](../process/2026-09-21-capability-maintenance-ownership.zh.md)的源码位置条款遵循上述归属。独立职责、来源和生命周期理由仍有效；仅凭包装变化，没有整篇历史 Note 被完全替代。

[共享归属决定](2026-11-12-shared-assets-ownership.zh.md)维护本仓库的实际共享源、Notes 规则分离及项目内只读别名。其他宿主保留其采用文件与配置，本记录中的独立契约继续活动。

[单一根包决定](2026-11-12-single-root-package.zh.md)维护检出位置、根清单及发布边界，本记录继续保留其独立的产品、宿主数据及恢复理由。

## 考虑过的替代方案

**仅保留历史档案：**不能保留实际运行使用的能力。

**只在 seed checkout 中运行：**不能提供独立安装。

**向每个宿主复制工具和材料：**允许宿主拥有源码，但工具升级和依赖维护都需人工处理。已安装工具更符合独立复用目标。

**自动接入命令：**需要定义独立打包之外的选择、写入和冲突语义。手动接入保留模块选择。

## 验证

[包与生命周期证据](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-package%2F20260923-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-package/20260923-acceptance.md")记录独立安装、手动接入、语言组合与失败场景。[最终整合记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-package%2F20260923-final-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-package/20260923-final-acceptance.md")验证真实 clone 中的源文件配对与历史恢复，保留生成别名且不继承私有快照 refs。

[宿主配置验收](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-package%2F20260923-host-config.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-package/20260923-host-config.md")记录新清单位置、安装包说明链接和无宿主脚本目录的接入结果。

## 影响

修改路径需要同步源码和已复制材料，已完成的 DSH 来源记录保持冻结。仅工作区检查不能证明安装者获得完整运行依赖与资源，tarball 和 clone 检查保护这一边界。运行命令不修改安装包，历史证据与冻结 Notes 继续受保护。工具版本变化后，宿主已复制材料需要人工审查和合并。
