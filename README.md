---
description: "Use Repo Seed to keep project decisions in Git, find the reasoning in a fresh session, and check documentation links and note structure locally."
---

<div align="center">

# 🌱 BelVeth Repo Seed

English | [中文](README.zh.md)

**New chat? Skip the recap.**

[![npm version](https://img.shields.io/npm/v/%40belveth%2Frepo-seed?color=d74027)](https://www.npmjs.com/package/@belveth/repo-seed) [![Node.js requirement](https://img.shields.io/node/v/%40belveth%2Frepo-seed?color=147870)](docs/user/README.md#install-details) [![License](https://img.shields.io/npm/l/%40belveth%2Frepo-seed?color=12435d)](LICENSE)

![A seed in a red scarf follows a thread from one open book to another across an ink-wash valley.](assets/repo-seed-first-run.png)

[Quick start](#adopt-modules) · [Handoff](#handoff) · [Modules](#modules) · [Guide](docs/user/README.md)

</div>

Repo Seed is a command-line tool for keeping project decisions in Git. A new teammate or a coding agent in a fresh session can follow `AGENTS.md` to learn why you made a choice. You can check links and note structure locally before you commit.

## 🕵️ Would you merge this?

A teammate adds a missing `d` to the CSV header in your shipping export. Every test passes.

```diff
-order_id,adress
+order_id,address
```

<details>
<summary>🔎 Read the decision a teammate left behind</summary>

> **Hold off on that extra `d`.** Our carrier’s importer only recognizes `adress`. If we switch to `address`, it rejects the entire file. We’ll fix the spelling once the carrier successfully imports a file with the new header.

</details>

You or your agent can record the decision, the reasoning, and the alternatives in a Markdown file called an **Agent Note**. Save it in `.agents/notes/` and commit it with the code. The next person who clones the repo gets the note, too.

<a id="adopt-modules"></a>

## 🚀 Quick start

With Node.js 24 or later, install Repo Seed once per machine.

```sh
npm install -g @belveth/repo-seed
```

A fresh setup enables **Docs** and **Notes** by default and requires at least one Git commit. No commits yet? You can [start with Docs alone](docs/cookbook/adopt-docs.md).

From the root of your Git repository, preview the changes to `AGENTS.md` without writing any files.

```sh
repo-seed init --dry-run
```

Once you’ve reviewed the changes, initialize the repo and run your first check.

```sh
repo-seed init
repo-seed lint
```

`init` keeps your project rules, adds guidance to `AGENTS.md`, and puts configuration and reference files in `.agents/`.

When you see `passed`, review and commit the files. If a check fails, fix the reported file and run `repo-seed lint` again. [How to read the results](docs/user/README.md#validation)

<a id="handoff"></a>

## 🧪 Test the handoff

Try this in a test repo with Notes enabled. In your own project, use a real decision.

**First, share the backstory.**

> Read `AGENTS.md`. We decided to keep `adress` in the shipping export for now. Our carrier would reject the file if we switched to `address` today. We’ll wait until they successfully import a file with the new header. Write an Agent Note, run `repo-seed lint`, and show me the note.

Review and commit the note, then search for the typo with Git.

```sh
git grep -n 'adress' -- .agents/notes/
```

**Start a new chat. Leave out the carrier.**

> Read `AGENTS.md`. Can we change `adress` to `address` in the shipping export? Cite the evidence in this repo. Leave the files untouched for now.

The `lint` check verifies the note’s structure. To judge the handoff, see if the agent cites the note, explains the risk, and asks “**Has the carrier successfully imported a file with the new header?**”

<a id="modules"></a>

## 🧩 Pick your modules

| I want to… | Module |
| --- | --- |
| Record why we chose this approach | [📝&nbsp;Notes](modules/notes/assets/references/notes/README.md#when-to-write-one) |
| Find broken links after moving a page | [🔗&nbsp;Docs](docs/cookbook/adopt-docs.md) |
| Ask my agent for a tour of the code | [🗺️&nbsp;Wiki](docs/user/README.md#add-capabilities) |
| Find English and Chinese docs due for review | [🌐&nbsp;i18n](docs/user/README.md#i18n-tools) |

Wiki and i18n are optional. Running `init` again keeps your existing configuration. To add modules, first update [`.agents/repo-seed-config.yml`](docs/user/README.md#configure-checks).

## 🤝 Help improve Repo Seed

Found a bug or want to send a PR? Start with the [contributing guide](CONTRIBUTING.md). See also the [code of conduct](CODE_OF_CONDUCT.md), [security policy](SECURITY.md), and [accessibility information](ACCESSIBILITY.md).

Repo Seed is licensed under [GPL-3.0-or-later](LICENSE). Thanks to OpenKnowledge and deepseek-harness. The [notices](NOTICE) preserve the license terms for MIT-derived materials.
