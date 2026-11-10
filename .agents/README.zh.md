---
description: "查找维护 BelVeth 所需的方法、决定记录与检查。"
---

# 参与项目协作

[English](README.md) | 中文

## 摘要

先读[项目指令](../AGENTS.md)，选择当前任务适用的规则与检查。本目录连接共享方法、长期决定与[工具设置](config/config.yml)。项目说明、设计和工程证据归 [docs](../docs/README.zh.md)。

## 目录

- [按任务开始](#choose-a-task)
- [维护协作材料](#maintain-collaboration-resources)

<a id="choose-a-task"></a>

## 按任务开始

| 任务 | 从哪里开始 | 如何验证 |
|---|---|---|
| 修改代码 | [CLI 源码](../packages/cli/src/README.zh.md)及其目录指令 | [项目入口](../AGENTS.md)规定的构建、类型检查和相关测试 |
| 编写或更新文档 | [文档维护方法](skills/dsh-doc/SKILL.md)，再读文档的格式规则 | 项目文档检查与事实审查 |
| 作出长期决定 | [已有 Notes 与生命周期](notes/README.zh.md) | 替代关系审查与 Notes 检查 |
| 调整检查范围 | [已选能力](config/config.yml)与[配置说明](../packages/cli/README.zh.md#configuration-layout) | 针对所选宿主运行相关检查 |

只读取当前任务需要的方法。目录名称不会自动激活指令或能力。根 AGENTS.md 继续维护项目全局指令。

<a id="maintain-collaboration-resources"></a>

## 维护协作材料

在 [CLI assets](../packages/cli/assets) 编辑可复用交付规则；根 Skills 和 Notes 规则是采用副本，须审查后同步。实际决定与冻结历史保留本目录归属。替代活动决定或处理归档元数据前，遵循 [Notes 生命周期](notes/README.zh.md)。

CLI 解释 config/config.yml 以及 config 下独立的 docs、i18n 清单。设置内的内容路径仍相对项目根目录。Wiki 内部的 .belveth 契约与模板继续跟随选定的内容目录。

## 开发备注

无。
