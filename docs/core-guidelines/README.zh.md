---
description: "按模块职责、宿主政策和共享资源源文件设计 Repo Seed 改动。"
---

# 设计规范

[English](README.md) | 中文

## 摘要

扩展 Repo Seed 时遵循这些规则。产品政策归各自模块，CLI（命令行界面）负责组合操作，采用文件仍由宿主控制。[架构](../architecture.zh.md)说明当前组件，本页指导如何修改它们。

## 目录

- [模块边界](#module-boundaries)
- [宿主归属](#host-ownership)
- [资源归属](#resource-ownership)

<a id="module-boundaries"></a>

## 模块边界

实现、领域测试和交付资源放在所属模块。CLI 参数解析、输出和跨模块接线放在 `cli/`。通过[模块协议](../subsystems/module-protocol.zh.md)贡献能力，不把单个模块的政策写进通用执行器。

导入关系保持无环。共享模块不能导入产品模块政策；Formats 不能访问宿主文件或进程。Notes 不能直接导入 i18n，由 CLI 提供可选接线。[依赖测试](../../tests/architecture/dependencies.test.ts)检查这些边界。

<a id="host-ownership"></a>

## 宿主归属

配置、人工编写的文档和已审查的 Git 历史归宿主所有。安装提供工具和资源，不替宿主决定语言政策或替换其检查。保持显式选择，通过[用户手册](../user/README.zh.md#configure-checks)验证选定宿主。

在各自负责的边界校验路径、配置和外部数据。复用现有读取器与解析器，不在每个操作里重复校验。按[缺陷防范规则](../defensive-patterns/README.zh.md)审查写入和失败行为。

<a id="resource-ownership"></a>

## 资源归属

在消费方实际读取的模块 `assets/` 中修改交付规则和模板。`.agents/` 下的开发别名指向这些源文件。`docs/` 中的项目页面描述 Repo Seed 自身；新增页面不会新增宿主能力。[资源入口](../../modules/adoption/assets/README.zh.md)维护交付位置和检查。

每项维护中的事实只设一个归属。当前行为链接对应参考，理由链接 [Agent Notes](../../.agents/notes/)，事故证据链接[故障复盘](../postmortem/README.zh.md)，验证命令链接[贡献指南](../../CONTRIBUTING.zh.md#checks-and-scope)。

## 开发备注

无。
