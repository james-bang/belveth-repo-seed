---
description: "查找项目已采用的方法、决定记录与检查设置。"
---

# 项目协作

[English](README.md) | 中文

## 摘要

从项目根 AGENTS.md 查找当前任务选用的规则、方法与检查命令。本目录保存采用的 Skills、选用后的决定记录，以及config/config.yml 中的检查设置。项目说明与知识正文保留在各自声明的内容目录。

## 目录

- [按任务开始](#choose-a-task)
- [配置与接入](#configure-and-adopt)

<a id="choose-a-task"></a>

## 按任务开始

| 任务 | 从哪里开始 |
|---|---|
| 修改代码 | 项目开发指令与受影响源码 |
| 维护文档 | 根 AGENTS.md 链接的格式规则与共享方法 |
| 作出长期决定 | 项目选定的决定记录归属；只在已采用时使用 .agents/notes |
| 维护 Wiki | 根 AGENTS.md 链接的知识概览与内容契约 |
| 调整检查 | config/config.yml 中的已选能力与 CLI 配置说明 |

只读取当前任务需要的方法。目录或已安装的 Skill 不会激活能力，也不会让 Agent 自动读取指令。运行项目绑定的检查，并单独审查内容准确性。

<a id="configure-and-adopt"></a>

## 配置与接入

CLI 读取 config/config.yml；文档范围与预算归 config/docs，选用后的双语范围归 config/i18n。配置内的内容路径仍相对项目根目录。Wiki 内部的 .belveth 契约与模板跟随其描述的内容。这些是 CLI 设置，不是所有 Agent 通用的配置格式。

按CLI 接入指南把选定方法与检查接入根 AGENTS.md，保留已有项目指令。Seed 创建缺失文件并保留已有文件；它不合并根指令、不生成项目知识，也不激活全部交付方法。采用更新前审查材料副本。调整能力时，依照各自生命周期保留已有决定、确认记录与冻结历史。

## 开发备注

无。
