---
description: "用 Repo Seed 把项目决定写进 Git，让新会话找到当初的理由，并在本地检查文档链接和记录格式。"
---

<div align="center">

# 🌱 BelVeth Repo Seed

[English](README.md) | 中文

**换个会话，不用从头讲起。**

[![npm 版本](https://img.shields.io/npm/v/%40belveth%2Frepo-seed?color=d74027)](https://www.npmjs.com/package/@belveth/repo-seed) [![Node.js 版本要求](https://img.shields.io/node/v/%40belveth%2Frepo-seed?color=147870)](docs/user/README.zh.md#install-details) [![许可证](https://img.shields.io/npm/l/%40belveth%2Frepo-seed?color=12435d)](LICENSE)

![水墨山谷里，一颗系着红围巾的种子沿着红线，从一本书走向另一本书。](assets/repo-seed-first-run.png)

[快速开始](#adopt-modules) · [试试交接](#handoff) · [选模块](#modules) · [使用手册](docs/user/README.zh.md)

</div>

Repo Seed 是一款命令行工具，帮你和 coding agent（编程智能体）把项目决定留在 Git 里。新同事和新会话都能顺着 `AGENTS.md` 找到当初的理由。提交前，你还可以在本地检查文档链接和记录格式。

## 🕵️ 这行改动，你会合并吗？

同事给发货清单的 CSV 表头补了一个 `d`。所有测试都通过了。

```diff
-order_id,adress
+order_id,address
```

<details>
<summary>🔎 翻开上一位同事留下的决定</summary>

> **先别加这个 `d`。** 物流商的导入程序只认 `adress`。改成 `address`，它就会拒收整份文件。等对方用新表头成功导入后，我们再改。

</details>

你或 agent 可以把这样的决定、理由和备选方案写成一份 Markdown 记录，叫作 **Agent Note**。把它放进 `.agents/notes/`，随代码一起提交。下一个人克隆仓库时，也就拿到了这份记录。

<a id="adopt-modules"></a>

## 🚀 快速开始

需要 Node.js 24 或更高版本。每台电脑安装一次。

```sh
npm install -g @belveth/repo-seed
```

首次接入默认启用 **Docs** 和 **Notes**，需要至少一次 Git 提交。还没有提交记录？可以先[只启用 Docs](docs/cookbook/adopt-docs.zh.md)。

在 Git 仓库根目录预览 `AGENTS.md` 的改动。这一步不会写入文件。

```sh
repo-seed init --dry-run
```

确认改动后，初始化并运行第一次检查。

```sh
repo-seed init
repo-seed lint
```

`init` 会保留原有项目规则，在 `AGENTS.md` 里加入指引，把配置和参考资料放进 `.agents/`。

看到 `passed` 后，审阅并提交这些文件。如果检查报错，按提示修复对应文件，再运行 `repo-seed lint`。[查看检查结果说明](docs/user/README.zh.md#validation)

<a id="handoff"></a>

## 🧪 换个会话，考考 agent

在启用了 Notes 的测试仓库里试试。用自己的项目时，请换成一项真实决定。

**第一次对话，给出背景。**

> 请读 `AGENTS.md`。我们决定暂时保留发货清单里的 `adress`。直接改成 `address` 会让物流商拒收文件。等对方用新表头成功导入后再改。请写一份 Agent Note，运行 `repo-seed lint`，把记录给我看。

核对并提交记录，再用 Git 搜搜那个错别字。

```sh
git grep -n 'adress' -- .agents/notes/
```

**另开一次对话，先别提物流商。**

> 请读 `AGENTS.md`。发货清单里的 `adress` 能改成 `address` 吗？请引用仓库里的依据，先别改文件。

`lint` 能检查记录格式。交接有没有成功，就看 agent 能否引用记录，解释改名的风险，并追问「**物流商用新表头导入成功了吗？**」

<a id="modules"></a>

## 🧩 按任务选模块

| 我想…… | 模块 |
| --- | --- |
| 记下为什么选了这个方案 | [📝&nbsp;Notes](modules/notes/assets/references/notes/README.zh.md#when-to-write-one) |
| 找出文档搬家后留下的坏链接 | [🔗&nbsp;Docs](docs/cookbook/adopt-docs.zh.md) |
| 请 agent 写一份源码导览 | [🗺️&nbsp;Wiki](docs/user/README.zh.md#add-capabilities) |
| 找出待复核的中英文文档 | [🌐&nbsp;i18n](docs/user/README.zh.md#i18n-tools) |

Wiki 和 i18n 可按需启用。再次运行 `init` 会沿用已有配置。要添加模块，先更新 [`.agents/repo-seed-config.yml`](docs/user/README.zh.md#configure-checks)。

## 🤝 一起改进 Repo Seed

遇到问题或想提交 PR（Pull Request）？从[贡献指南](CONTRIBUTING.zh.md)开始。另见[行为准则](CODE_OF_CONDUCT.zh.md)、[安全政策](SECURITY.zh.md)和[无障碍说明](ACCESSIBILITY.zh.md)。

项目采用 [GPL-3.0-or-later](LICENSE) 许可。感谢 OpenKnowledge 和 deepseek-harness。[来源与署名](NOTICE)保留了源自 MIT 项目的许可条款。
