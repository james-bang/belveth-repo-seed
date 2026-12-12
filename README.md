---
description: "Set up Repo Seed in a Git repository, find project decisions across sessions, and check documentation locally."
---

<div align="center">

# 🌱 BelVeth Repo Seed

English | [中文](README.zh.md)

**Commit the “why” with your code.**

[![npm version](https://img.shields.io/npm/v/%40belveth%2Frepo-seed?color=cb3837)](https://www.npmjs.com/package/@belveth/repo-seed) [![Node.js requirement](https://img.shields.io/node/v/%40belveth%2Frepo-seed?color=43853d)](docs/user/README.md#install-details) [![License](https://img.shields.io/npm/l/%40belveth%2Frepo-seed?color=4765a9)](LICENSE)

[Quick start](#adopt-modules) · [Try a handoff](#handoff) · [Choose modules](#modules) · [User guide](docs/user/README.md)

</div>

> **“I searched the whole repo. Nothing calls `/v1/orders`. Can we delete it?”**
>
> Hold on. A customer’s reconciliation script calls it every night at 2 a.m. That code lives in **their repo**.

Repo Seed is a command-line tool that helps you and your coding agent keep project decisions in Git. Write a Markdown note explaining why the route stays and commit it with the code. The next teammate or agent can follow `AGENTS.md` to the note in `.agents/notes/` without digging through your chat history.

<a id="adopt-modules"></a>

## 🚀 Quick start

Use Node.js 24 or later. Install once per machine.

```sh
npm install -g @belveth/repo-seed
```

Go to the root of a Git repository with at least one commit. Preview the changes to `AGENTS.md` without writing any files.

```sh
repo-seed init --dry-run
```

Review the preview, then initialize the project and run the checks.

```sh
repo-seed init
repo-seed lint
```

A fresh setup enables **Docs** and **Notes** by default. `init` keeps existing project rules, adds guidance to `AGENTS.md`, and puts configuration and reference material in `.agents/`.

If a check fails, fix the reported file and run `repo-seed lint` again. When you see `passed`, review and commit those files. Anyone who clones the repo can read the guidance. [Setup and upgrades](docs/user/README.md#install-details)

<a id="handoff"></a>

## 🧪 Will Monday’s agent remember Friday’s decision?

No need to wait until Monday. Try this in two sessions in a test repo. In your own project, substitute a real decision.

**On Friday, leave a note.**

> Read `AGENTS.md`. We considered retiring `/v1/orders` outright, but a customer still uses it for reconciliation every night at 2 a.m. We decided to keep the route and reconsider once the customer confirms the switch to `/v2/orders`. Write an Agent Note, run `repo-seed lint`, and show me the note.

Review the note and commit it with the related code. Start a fresh session and leave out the part about the customer.

**On Monday, ask one question.**

> Read `AGENTS.md`. I can’t find any calls to `/v1/orders` in this repo. Can we delete it now? Show me the evidence. Don’t change any code yet.

Check whether the agent cites the note and explains the nightly job. Most importantly, does it ask “**Has the customer confirmed the switch to the new route?**”

<a id="modules"></a>

## 🧭 Choose your modules

| I want to… | Start here | Fresh setup |
| --- | --- | --- |
| Find out why we chose this approach | Use [Notes](modules/notes/assets/references/notes/README.md#when-to-write-one) to record decisions, reasons, and alternatives | Default |
| Find links that broke when I moved a page | [Docs](docs/cookbook/adopt-docs.md) reports the file, line, and missing target | Default |
| Guide new teammates from overview to source | Ask your agent to write a tour using [Wiki](docs/user/README.md#add-capabilities) templates | Optional |
| Spot bilingual pages due for review after edits | [i18n](docs/user/README.md#i18n-tools) checks pairs and structure. People review meaning | Optional |

For an existing project, adjust the scope in [`.agents/repo-seed-config.yml`](docs/user/README.md#configure-checks). Running `init` again preserves your configuration.

## 🔍 See a check in action

Renamed `docs/install.md` to `docs/setup.md` and forgot to update the README? In this [Docs-only example](docs/cookbook/adopt-docs.md), fix the link on line 3 and rerun the check to see `passed`.

![Existing AGENTS.md rules stay intact. The check flags a broken link to docs/install.md on line 3 of README.md. After the fix, all 25 files pass.](assets/repo-seed-first-run.png)

## 🤝 Contribute

The [contributing guide](CONTRIBUTING.md) covers local development, bug reports, and pull requests. See also the [code of conduct](CODE_OF_CONDUCT.md), [security policy](SECURITY.md), and [accessibility information](ACCESSIBILITY.md).

Repo Seed is licensed under [GPL-3.0-or-later](LICENSE). The [notices](NOTICE) credit OpenKnowledge and deepseek-harness and preserve the terms of MIT-derived materials.
