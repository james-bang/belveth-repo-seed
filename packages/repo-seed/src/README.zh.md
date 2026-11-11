---
description: "维护 CLI、共享 foundation 与产品模块。"
---

# CLI 源码

[English](README.md) | 中文

## 摘要

[cli.ts](cli.ts)确定宿主与包路径，组合选定操作并呈现结果。[CLI 请求](cli-requests.ts)从已解析选项选择类型明确的操作。[包使用说明](../README.zh.md)维护安装与公开命令。

## 目录

- [职责](#modules)
- [验证](#validation)

<a id="modules"></a>

## 职责

Foundation 分为六组。普通函数接收明确输入，导入各组不会触发检查或宿主写入。

| 归属 | 职责 |
|---|---|
| [formats](foundation/formats/) | Markdown、YAML、Frontmatter、调用方提供的 Schema、链接与文档 ID |
| [workspace](foundation/workspace/) | 宿主路径、文件发现、配置读取及共享 Git 访问 |
| [okf](foundation/okf/) | 知识格式的字段、正文、保留文件及其专属 remark 管线 |
| [i18n](foundation/i18n/README.zh.md) | 配对、已审查快照、确认、简报与合并 |
| [checks](foundation/checks/README.zh.md) | 配置化项目检查、Skills 元数据、原生 Markdownlint 与中立结果聚合 |
| [adoption](foundation/adoption/) | 交付树读取、安装链接适配、文件计划及缺失文件写入 |

[公共结果](foundation/result.ts)是交换约定。仓库依赖检查约束向内导入与无环关系。Formats 解释传入内容而不读取宿主；workspace 读取选定输入，不拥有 Wiki 约束或 i18n 快照政策；adoption 调用 i18n 保留文本布局地适配记录。

[Wiki](modules/wiki/README.zh.md) 和 [Notes](modules/notes/README.zh.md) 各自维护模块规则、范围及资源选择。CLI 接线调用普通函数，[执行器](foundation/checks/run.ts)聚合传入回调而不发现模块。[包定位](package-path.ts)向 adoption 提供明确的包根。

运行设置归宿主 .agents/repo-seed-config.yml。[配置读取](foundation/workspace/config.ts)负责文件访问，各消费能力校验自己的分区。CLI 使用 Wiki 拥有的字段组合根校验，并选择初始化默认值。

<a id="validation"></a>

## 验证

在仓库根运行 `pnpm run lint` 和 `pnpm run test:tools`。[包验证契约](../README.zh.md#validation)定义开发及安装包检查。纯测试及辅助脚本归仓库测试树，安装后检查继续保留必需运行样例。

## 开发备注

无。
