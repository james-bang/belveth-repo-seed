---
description: "在空目录接入 Repo Seed Docs，预览根指令变更，再用 lint 发现并修复文档坏链接。"
---

# 接入 Docs 并修复坏链接

[English](adopt-docs.md) | 中文

## 概述

在空目录中接入 Docs，然后用 `repo-seed lint` 发现并修复一处坏链接。在 Repo Seed 写入项目前，先预览 `AGENTS.md` 的改动。修复链接后，检查会输出 `passed` 并退出 `0`。其他接入选项见[使用手册](../user/README.zh.md#install-details)。

## 目录

- [准备文件并预览](#preview)
- [接入并检查](#adopt-and-check)
- [修复链接并复查](#fix-and-check)
- [开发备注](#dev-note)

-----

<a id="preview"></a>

## 准备文件并预览

新建一个空目录，先只执行[安装命令](../../README.zh.md#adopt-modules)。然后用 POSIX shell 创建示例文件并预览。

```sh
mkdir -p docs
printf '# Agent instructions\n\nKeep the project setup guide in docs/setup.md.\n' > AGENTS.md
printf '# Example project\n\nSee the [setup guide](docs/install.md).\n' > README.md
printf '# Setup guide\n\nRun the project from its root directory.\n' > docs/setup.md
repo-seed init --checks docs --dry-run
```

<a id="adopt-and-check"></a>

## 接入并检查

审阅预览，再初始化示例并运行 lint。检查发现坏链接时退出 `1`。

```sh
repo-seed init --checks docs
repo-seed lint
```

<a id="fix-and-check"></a>

## 修复链接并复查

将 `README.md` 中的 `docs/install.md` 改为 `docs/setup.md`。再次检查，命令输出 `passed` 并退出 `0`。

```sh
repo-seed lint
```

```text
Root instructions: appended (AGENTS.md)
README.md:3:1 md-links/target: docs/install.md: target does not exist
passed: … files checked
```

-----

<a id="dev-note"></a>

## 开发备注

<details>
<summary>临时备注</summary>

无。

</details>
