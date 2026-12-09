---
description: "查找长期保留的工程验收证据，了解其范围与保存规则。"
---

# 工程验收记录

[English](README.md) | 中文

## 摘要

查找 BelVeth 选定工程改动需要长期保留的命令、结果和验证边界。当前说明归[项目文档](../README.zh.md)，决定理由归 [Agent Notes](../../.agents/notes/)，来源引入历史从[来源引入入口](source-import/README.zh.md)查阅。

## 目录

- [查找记录](#records)
- [保存与格式](#format)

<a id="records"></a>

## 查找记录

每个主题将报告和判断其结论所需的证据相邻保存。

| 主题 | 记录 |
|---|---|
| 本地验收产物精简 | [验收](local-validation/acceptance.zh.md) |
| 迁移导航与工程证据归属 | [验收](migration-navigation/acceptance.zh.md) |
| 工作区迁移证据退役 | [验收](migration-retirement/acceptance.zh.md) |
| 来源引入文档归属 | [验收](source-import/acceptance.zh.md) |
| CLI 测试源码与交付边界 | [验收](test-source-layout/acceptance.zh.md) |
| 协作入口与配置归属 | [验收](agent-config-layout/acceptance.zh.md) |
| 按任务接入与副本升级 | [验收](user-journey/acceptance.zh.md) |
| 保留原文的首次根指令合入 | [验收](root-agent-entry/acceptance.zh.md) |
| 模块接入、宿主升级与裁剪 | [验收](module-protocol/acceptance.zh.md) |

<a id="format"></a>

## 保存与格式

公开版使用项目身份记录 Git 提交，并从保留的证据中去除个人联系方式、本机路径和账号元数据。历史测量结果和文件摘要对应当时运行所用的原件。要验证本版文件，请运行[仓库检查](../../CONTRIBUTING.zh.md#checks-and-scope)。

里程碑需要长期说明其验收、兼容或保真保证时，将正式证据放在 `records/<主题>/`。日常运行输出留在忽略的 .artifacts 目录。原始证据按报告需要证明的结论选择，保留其原始输出和版本身份。后续运行使用可区分的日期或版本名称，不覆盖已保留的证据。

每份报告说明日期、精确来源基线、改动范围和可观察的成功标准。PDCA 记录实际改动、命令与退出结果、独立审查发现及其处理。区分通过、失败和未测项目，说明覆盖缺口与既有工作的影响。保真结论明确比较对象和结果，判断结论需要原始证据时提供链接。

报告和导航遵循仓库双语范围；原始 JSON、日志和快照保留机器格式。文档通过[仓库检查](../../CONTRIBUTING.zh.md#checks-and-scope)验证。migration 中已有证据通过[固定 Git 留档](source-import/README.zh.md#archive)读取，保留原路径和版本身份。

## 开发备注

无。
