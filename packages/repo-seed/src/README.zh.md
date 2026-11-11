---
description: "维护 CLI 及其领域检查。"
---

# CLI 源码

[English](README.md) | 中文

## 摘要

[cli.ts](cli.ts) 负责呈现、退出码和固定组合，[CLI 请求](cli-requests.ts)从已解析选项选择操作。操作接收明确宿主路径并返回结构化结果。[包使用说明](../README.zh.md)维护安装与公开命令。

## 目录

- [领域](#modules)
- [验证](#validation)

<a id="modules"></a>

## 领域

Foundation 负责共享的 [Markdown 语法](foundation/formats/markdown.ts)、[YAML](foundation/formats/yaml.ts)、[Schema](foundation/formats/frontmatter-schema.ts)、[OKF](foundation/okf/run.ts)、[i18n](foundation/i18n/README.zh.md)、配置化[文档检查](foundation/checks/README.zh.md)与 [Skills 元数据](foundation/checks/README.zh.md)。[Wiki](modules/wiki/README.zh.md) 和 [Notes](modules/notes/README.zh.md) 各自维护模块政策与资源选择。

[CLI 接线](cli.ts)选择普通函数调用，[共享执行器](foundation/checks/run.ts)聚合结果且不导入模块。[资源适配](foundation/resources/materials.ts)接收明确包根并保留字面样例，[初始化](foundation/resources/init.ts)应用选定资源计划并创建宿主缺失文件。不设置 operations 转发层或模块注册表。

<a id="validation"></a>

共享路径、文件发现与 Git 访问归 foundation/workspace。宿主配置读取归 foundation/workspace/config.ts，CLI 使用模块拥有的字段组合根校验，结构化结果归 foundation/result.ts。运行设置归宿主 .agents/repo-seed-config.yml，各消费能力校验自己的分区。

## 验证

在仓库根运行 `pnpm run lint` 和 `pnpm run test:tools`。[包验证契约](../README.zh.md#validation)定义开发及安装包检查。纯测试及辅助脚本归仓库测试树，安装后检查继续保留必需运行样例。

## 开发备注

无。
