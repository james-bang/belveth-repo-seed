---
description: "Keep project decisions in Git so contributors and coding agents can find the reasons behind the code."
---

# BelVeth Repo Seed

English | [中文](README.zh.md)

**Repository memory for coding agents.**

An old API route looks safe to remove. A customer still relies on it. You explained why it has to stay in a previous chat. Repo Seed helps you put that decision in Git, where the next agent can find it before changing the code.

<a id="adopt-modules"></a>

## Try it in your project

Use Node.js 24 or later. Install Repo Seed once per machine.

```sh
npm install -g @belveth/repo-seed
```

In each Git repository with at least one commit, run these commands from the repository root.

```sh
repo-seed init
repo-seed lint
```

Commit the generated files. Anyone who clones the project can read the guidance from `AGENTS.md`. To preview the changes, run `repo-seed init --dry-run`. [Setup and upgrade](docs/user/README.md#install-details)

## Keep your first decision

Pick a real decision you expect to explain again. Ask your agent to turn it into a short Markdown note.

> Read `AGENTS.md`. Record what we decided and why. Include any alternatives we actually considered. Show me the note and run the checks.

Review the note and commit it with the related code.

## Find it in the next session

Start a fresh session. Give your agent a task in the same area and ask it to look up the decision before editing.

> Read `AGENTS.md`. Before changing this part of the code, find the relevant project decision and check whether its reason still applies.

Check that the agent points to your note and can explain the reason in its own words.

## Documentation and contributing

The [user guide](docs/user/README.md) covers configuration, a source-linked Wiki, and checks for bilingual documentation. The [contributing guide](CONTRIBUTING.md) covers development, reporting bugs, and opening pull requests.

Read the [code of conduct](CODE_OF_CONDUCT.md), [security policy](SECURITY.md) and [accessibility information](ACCESSIBILITY.md) for community standards and reporting channels.

Repo Seed is licensed under GPL-3.0-or-later. The notices credit OpenKnowledge and deepseek-harness and preserve the terms of MIT-derived materials. [License](LICENSE) · [Source and attribution](NOTICE)
