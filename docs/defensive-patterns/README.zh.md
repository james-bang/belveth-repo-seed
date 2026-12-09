---
description: "审查 Repo Seed 的宿主文件损坏、检查结果丢失、错误配对确认和归档漂移。"
---

# 缺陷防范规则

[English](README.md) | 中文

## 摘要

审查可能损坏宿主文件或削弱文档证据的失败路径。每项规则都指向现有实现及其测试。这些检查补充[设计规范](../core-guidelines/README.zh.md)，不要求为不可能的内部状态增加回退逻辑。

## 目录

- [文件与初始化](#files-and-initialization)
- [结果与历史](#results-and-history)

<a id="files-and-initialization"></a>

## 文件与初始化

追踪实际写入目标和失败后留下的状态，包括报错前已经写入的文件。

| 审查对象 | 必须保持的行为与证据 |
|---|---|
| 宿主路径 | 写入限于选定宿主，拒绝软链接写入目标。只读输入别名另有范围限制。[路径实现](../../modules/workspace/src/paths.ts)、[路径测试](../../modules/workspace/tests/repo-files.spec.ts) |
| 现有资源 | 重复 init 保留已采用文件的字节。更新需显式比较和合并。[接入测试](../../tests/cli/adoption-journey.test.ts)、[资源比较测试](../../tests/cli/resources-diff.test.ts) |
| 根指令 | 保留周围的宿主指令。不完整或冲突的入口需要审阅；资源写入失败不能发布完整根入口。[根入口集成测试](../../modules/adoption/tests/root-integration.test.ts)、[入口规划测试](../../modules/adoption/tests/agent-entry.test.ts) |

<a id="results-and-history"></a>

## 结果与历史

检查某个操作失败后，调用方仍能查看什么。证据必须对应实际读取或写入的内容。

| 审查对象 | 必须保持的行为与证据 |
|---|---|
| 独立检查 | 某项检查失败时保留其他已完成结果。执行失败与内容问题分别报告。[检查执行器](../../cli/checks.ts)、[安装包验收](../../tests/acceptance/package.ts) |
| 双语确认 | 检查选定内容层、两份文档及一致性记录。仅合并 YAML 行不能证明合并安全。[配对测试](../../modules/i18n/tests/translation-pairing.spec.ts)、[合并测试](../../modules/i18n/tests/translation-pairing-merge.spec.ts) |
| 冻结 Notes | 对照可信改动前基线比较路径、字节和附件成员。不能重生成旧封印来接受历史变化。[归档测试](../../modules/notes/tests/archived-agent-notes.spec.ts)、[归档规则](../../modules/notes/assets/references/notes/archiving.md) |

通过[审查流程](../../modules/writing/assets/skills/seed-review-code/SKILL.md)选择受影响的消费方和检查。

## 开发备注

无。
