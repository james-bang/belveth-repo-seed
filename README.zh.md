---
description: "把项目决定和代码库知识保存在 Git 里，让下一位贡献者或编程 Agent 找到一项改动背后的理由。"
---

# BelVeth Repo Seed

[English](README.md) | 中文

## 摘要

BelVeth Repo Seed 把项目记忆保存在代码仓库里。下一位贡献者或编程 Agent（智能体）接手任务时，可以从 `AGENTS.md` 出发，找到某条约束背后的决定，了解团队当时考虑过哪些方案。这些记录都是 Markdown 文件，由团队在 Git 中维护和审阅。

## 目录

- [在本仓库试一次](#try-memory)
- [在你的项目里接入 Repo Seed](#adopt-modules)
- [选择要维护的内容](#capabilities)
- [开发与许可](#start)

<a id="try-memory"></a>

## 在本仓库试一次

在一段新的编程 Agent 会话里打开本仓库的源码，把下面这个任务交给它。你也可以自己沿着同一条线索查找。阅读仓库里的记录无需安装工具。

> 从 `AGENTS.md` 开始。有人提议让 `repo-seed init` 在升级时重写已有的 `AGENTS.md`。这个提议会改变哪项项目决定？请找出原始记录，解释理由。

在 `.agents/notes/implemented/architecture/` 下可以找到 `2026-11-13-root-agent-entry.md`。记录解释了原因：团队会把自己的工作约定写进这个文件。首次接入时，Repo Seed 可以追加一个带标记的区块。如果后来有人改过这个区块，维护者会看到差异并决定如何处理。接手的人可以据此判断今天的提议是否值得采纳。[在 GitHub 阅读这份决定](https://github.com/james-bang/belveth-repo-seed/blob/main/.agents/notes/implemented/architecture/2026-11-13-root-agent-entry.md)

在你自己的项目里，如果一项决定今后还会影响工作，而代码、测试和现有文档都没有解释它的理由，就写一条 Note（决定记录）。下一次会话可以在动手前查到这项决定。[何时需要写一份 Note](modules/notes/assets/references/notes/README.zh.md#when-to-write-one)

<a id="adopt-modules"></a>

## 在你的项目里接入 Repo Seed

需要 Node.js 24 或更高版本。从 Repo Seed 源码仓库根目录用 pnpm 11.7.0 构建安装包。下面的命令把包写入 `/tmp` 下的临时目录。已有安装包可以跳过构建。

```sh
pnpm install --frozen-lockfile
pnpm pack --pack-destination /tmp/belveth-package
```

切换到你想保存项目记忆的仓库根目录。这次试用需要一个至少有一次可信提交、尚未配置 Repo Seed 的 Git 仓库。在这里安装软件包，预览 `AGENTS.md` 将发生的变化。

```sh
npm install --save-dev /tmp/belveth-package/belveth-repo-seed-0.1.0.tgz
npx --no-install repo-seed init --checks docs,notes --dry-run
```

审阅预览后，按同样的选择初始化并运行检查。

```sh
npx --no-install repo-seed init --checks docs,notes
npx --no-install repo-seed lint
```

打开项目里的 `AGENTS.md`。其中的 Notes 指令提醒 Agent 在重要改动前搜索 `.agents/notes/`，Docs 指令给出维护文档的方法和检查命令。检查通过会显示 `passed`，发现问题会指出文件和位置。实际的决定由团队或 Agent 记录，理由也由他们核实。团队共用时，先把安装包放在同事和 CI 都能访问的位置，再记录依赖。

<details>
<summary>查看写入 AGENTS.md 的文档维护指令</summary>

```markdown
- Follow the [documentation workflow](.agents/skills/seed-maintain-docs/SKILL.md) when editing project documentation.
- Verify documentation changes with `npx --no-install repo-seed lint`, directly or through the host's documented check.
```

</details>

只想试文档检查时，可以省略两条 init 命令中的 `--checks docs,notes`。默认的 `init` 选择 `docs`，没有 Git 历史也能使用。已有 Repo Seed 配置的项目，在增加模块前先审阅配置。[试修一个断链](GUIDE.zh.md#reproduce) · [为已有项目增加模块](GUIDE.zh.md#add-capabilities)

<a id="capabilities"></a>

## 选择要维护的内容

| 你想知道什么 | 项目里有什么可用 |
|---|---|
| 当时为什么这么选？ | **Notes** 记录决定、备选方案和取舍。工具检查记录结构，并保护已封存的历史。 |
| 这部分代码怎样工作？ | **Wiki** 提供阅读入口，并让读者能从说明找到对应源码。Agent 编写和更新页面。 |
| 代码改了，哪些指南也要更新？ | **Docs** 提供维护文档的方法，并能查出断链等问题。作者对照源码核实指南内容。 |
| 这次改动之后，译文有人审过吗？ | **i18n** 记录上次审阅确认的中英文版本，并指出此后发生变动、需要复核的文件。 |

<a id="start"></a>

## 开发与许可

[开发指南](GUIDE.zh.md#start)说明如何构建 CLI（命令行界面）和运行测试。[使用手册](GUIDE.zh.md)介绍配置、命令和故障恢复。

报告问题或提交 PR，请看[贡献指南](CONTRIBUTING.zh.md)。

CLI 软件包采用 GPL-3.0-or-later，包含源自 Inkeep OpenKnowledge 和 deepseek-harness 的工作。源自 MIT 项目的材料保留原许可声明。[许可证](LICENSE) · [来源与署名](NOTICE)
