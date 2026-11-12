---
description: "检查文档链接、格式、预算及 Skill 元数据，不改写宿主文件。"
---

# 项目检查

[English](README.md) | 中文

## 摘要

检查文档链接、格式、预算及 Skill 元数据，不改写宿主文件。

## 目录

- [命令与范围](#usage)
- [实现与验证](#internals)
- [Skills 元数据](#skills)
- [原生 Markdownlint](#markdownlint)

<a id="usage"></a>

## 命令与范围

从仓库根目录运行：

```sh
repo-seed lint
repo-seed docs budgets
```

docs 选择组合[文档政策](docs/README.zh.md)与 Skills 元数据，Wiki 按自身政策与默认值调用 Markdownlint。宿主在共享配置中声明范围与预算，Skills 不是单独的公开检查名。

<a id="internals"></a>

## 实现与验证

[文档政策](docs/README.zh.md)拥有链接、换行、预算及条件引用语义。[共享执行器](run.ts)聚合传入操作，保留诊断和实际覆盖，不导入选定领域。[开发验证](../../../README.zh.md#validation)覆盖直接检查器与公开 CLI。

<a id="skills"></a>

<a id="maintenance"></a>

## Skills 元数据

docs 检查也读取 .agents/skills 下具有 agents/openai.yaml 的直接目录，并与同目录 SKILL.md frontmatter 比较。disable-model-invocation 与 policy.allow_implicit_invocation 必须对仅手动调用行为保持一致，仅手动调用的 skill 不能把 user-invocable 设为 false。无效元数据或政策不一致产生诊断并以非零退出，不改写文件。没有 agents/openai.yaml 的 skills 不在范围内。通过只证明元数据一致，不证明内容质量或实际调用支持。[skills.ts](skills.ts)保留现有 js-yaml 解析器。同步修正所属元数据文件后，重跑宿主检查。

<a id="markdownlint"></a>

## 原生 Markdownlint

Wiki 选择 Markdownlint 政策，并调用[原生配置解析](markdownlint/config.ts)与[执行适配](markdownlint/run.ts)。发现从文档目录向项目根查找，保留候选优先级、本地继承、项目边界和可执行配置拒绝；格式错误的配置属于执行失败。适配器返回结构化诊断，模块默认值和选择继续归 Wiki。[开发验证](../../../README.zh.md#validation)覆盖真实解析入口与 CLI 行为。

<a id="dev-note"></a>

## 开发备注

无。
