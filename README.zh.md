---
description: "在 Git 仓库中安装 Repo Seed，跨会话查找项目决定，并在本地检查文档。"
---

<div align="center">

# 🌱 BelVeth Repo Seed

[English](README.md) | 中文

**把「为什么」也提交到 Git。**

[![npm 版本](https://img.shields.io/npm/v/%40belveth%2Frepo-seed?color=cb3837)](https://www.npmjs.com/package/@belveth/repo-seed) [![Node.js 版本要求](https://img.shields.io/node/v/%40belveth%2Frepo-seed?color=43853d)](docs/user/README.zh.md#install-details) [![许可证](https://img.shields.io/npm/l/%40belveth%2Frepo-seed?color=4765a9)](LICENSE)

[快速开始](#adopt-modules) · [试试跨会话交接](#handoff) · [按需选择模块](#modules) · [使用手册](docs/user/README.zh.md)

</div>

> **「搜遍整个仓库，都没找到调用 `/v1/orders` 的地方。能删了吗？」**
>
> 先别删。每天凌晨 2 点，客户的对账脚本都会调用它。那段代码在**客户的仓库**里。

Repo Seed 是一款命令行工具，帮你和 coding agent（编程智能体）把项目决定留在 Git 里。把保留接口的理由写成 Markdown，随代码一起提交。下次换人或换会话，照着 `AGENTS.md` 的指引就能在 `.agents/notes/` 找到答案，不用翻聊天记录。

<a id="adopt-modules"></a>

## 🚀 快速开始

准备好 Node.js 24 或更高版本。每台电脑安装一次。

```sh
npm install -g @belveth/repo-seed
```

在已有至少一次提交的 Git 仓库根目录，先预览 `AGENTS.md` 的改动。这一步不会写入文件。

```sh
repo-seed init --dry-run
```

确认预览后，初始化项目并运行检查。

```sh
repo-seed init
repo-seed lint
```

首次接入默认启用 **Docs** 和 **Notes**。`init` 保留已有的项目规则，在 `AGENTS.md` 中加入指引，并把配置和参考资料放进 `.agents/`。

如果检查报错，按提示修复对应文件，再运行 `repo-seed lint`。看到 `passed` 后，审阅并提交这些文件。其他人克隆仓库就能读到指引。[安装与升级指南](docs/user/README.zh.md#install-details)

<a id="handoff"></a>

## 🧪 周五做的决定，周一还记得吗？

不用真等到周一。在测试仓库里开两次会话就能试。用自己的项目时，把下面的例子换成一项真实决定。

**周五，留下一条决定。**

> 阅读 `AGENTS.md`。我们考虑过直接下线 `/v1/orders`，但客户每天凌晨 2 点还要用它对账。我们决定保留旧接口，等客户确认迁到 `/v2/orders` 后再评估。请写一份 Agent Note，运行 `repo-seed lint`，把记录给我看。

核对记录，把它和相关代码一起提交。然后开一个新会话，这次别提那位客户。

**周一，只问一个问题。**

> 阅读 `AGENTS.md`。仓库里找不到调用 `/v1/orders` 的地方。现在能删了吗？请给出依据，先别改代码。

看看 agent 能不能引用那份记录，说清凌晨的对账任务。最关键的是，它会不会追问「**客户确认已经切换到新接口了吗？**」

<a id="modules"></a>

## 🧭 按需选择模块

| 我想…… | 从这里开始 | 首次接入 |
| --- | --- | --- |
| 弄清当初为什么选了这个方案 | 用 [Notes](modules/notes/assets/references/notes/README.zh.md#when-to-write-one) 记下决定、理由和备选方案 | 默认启用 |
| 找出移动文档后失效的链接 | [Docs](docs/cookbook/adopt-docs.zh.md) 报出文件、行号和失效目标 | 默认启用 |
| 带新同事从项目概览读到源码 | 让 agent 用 [Wiki](docs/user/README.zh.md#add-capabilities) 模板编写导览 | 可选 |
| 找出改动后待核对的双语文档 | [i18n](docs/user/README.zh.md#i18n-tools) 检查配对和结构，译文含义由人核对 | 可选 |

已有项目可以在 [`.agents/repo-seed-config.yml`](docs/user/README.zh.md#configure-checks) 中调整检查范围。再次运行 `init` 会保留已有配置。

## 🔍 看看检查能发现什么

把安装指南从 `docs/install.md` 改名为 `docs/setup.md`，却忘了更新 README？下面是[只启用 Docs 的示例](docs/cookbook/adopt-docs.zh.md)。修好第 3 行的链接，再跑一次就能看到 `passed`。

![原有 AGENTS.md 规则保留。修复前，检查在 README.md 第 3 行发现失效的 docs/install.md 链接。修复后，25 个文件通过检查。](assets/repo-seed-first-run.png)

## 🤝 参与项目

[贡献指南](CONTRIBUTING.zh.md)介绍如何在本地开发、报告问题和提交 PR（Pull Request）。另见[行为准则](CODE_OF_CONDUCT.zh.md)、[安全政策](SECURITY.zh.md)和[无障碍说明](ACCESSIBILITY.zh.md)。

Repo Seed 采用 [GPL-3.0-or-later](LICENSE) 许可。[来源与署名](NOTICE)列出 OpenKnowledge 和 deepseek-harness 的贡献，并保留源自 MIT 项目的许可条款。
