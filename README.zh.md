---
description: "把项目决定保存在 Git 中，让贡献者和编程 Agent 找到代码背后的理由。"
---

# BelVeth Repo Seed

[English](README.md) | 中文

**为编程 Agent 保留项目记忆。**

一个旧接口看起来可以删了，其实还有客户在用。当初为什么要保留，只在上一次会话里说过。Repo Seed 帮你把这项决定留在 Git 里，让下一个 Agent 在改代码前就能找到理由。

<a id="adopt-modules"></a>

## 在你的项目里试一次

需要 Node.js 24 或更高版本。每台电脑安装一次。

```sh
npm install -g @belveth/repo-seed
```

在每个已有至少一次提交的 Git 仓库根目录运行以下命令。

```sh
repo-seed init
repo-seed lint
```

把生成的文件提交到 Git。其他人克隆仓库后，打开 `AGENTS.md` 就能读到指引。想先看会改什么，运行 `repo-seed init --dry-run`。[接入和升级](docs/user/README.zh.md#install-details)

## 留下第一条决定

选一个你觉得以后还得解释的真实决定，让 Agent 把它写成一条简短的 Markdown 记录。

> 阅读 `AGENTS.md`。记下我们做了什么决定、为什么这么选，以及确实考虑过的备选方案。把记录给我看，再运行检查。

核对记录，把它和相关代码一起提交。

## 在下一次会话里找到它

开一个新会话，给 Agent 一项涉及同一处代码的任务，让它动手前先查这条决定。

> 阅读 `AGENTS.md`。改这部分代码前，先找到相关的项目决定，核对当时的理由现在是否还成立。

看看 Agent 能不能指出你刚保存的记录，并用自己的话说清当时的理由。

## 文档与贡献

[使用手册](docs/user/README.zh.md)介绍配置、可追溯到源码的 Wiki，以及双语文档检查。[贡献指南](CONTRIBUTING.zh.md)介绍本地开发、报告缺陷和提交 PR。

通过[社区行为准则](CODE_OF_CONDUCT.zh.md)、[安全政策](SECURITY.zh.md)和[无障碍说明](ACCESSIBILITY.zh.md)了解社区标准与反馈渠道。

Repo Seed 采用 GPL-3.0-or-later。来源声明列明 OpenKnowledge 和 deepseek-harness 的署名，并保留源自 MIT 项目的许可条款。[许可证](LICENSE) · [来源与署名](NOTICE)
