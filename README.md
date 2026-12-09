---
description: "Keep project decisions and codebase knowledge in Git so the next contributor or coding agent can find the reasoning behind a change."
---

# BelVeth Repo Seed

English | [中文](README.zh.md)

## Summary

BelVeth Repo Seed gives a project a memory that lives alongside its code. When a new contributor or coding agent picks up a task, they can start at `AGENTS.md`, find the decision behind an unfamiliar constraint, and see which alternatives the team considered. The records are Markdown files your team owns and reviews in Git.

## Table of Contents

- [Try it in this repository](#try-memory)
- [Add Repo Seed to your project](#adopt-modules)
- [Choose what to maintain](#capabilities)
- [Development and license](#start)

<a id="try-memory"></a>

## Try it in this repository

Open this source checkout in a new coding agent session and give it this task. You can also follow the same trail yourself. Reading the records requires no installation.

> Start at `AGENTS.md`. Someone has proposed making `repo-seed init` rewrite an existing `AGENTS.md` during upgrades. Which project decision would this change? Find the original record and explain the reason.

Look for `2026-11-13-root-agent-entry.md` under `.agents/notes/implemented/architecture/`. The record explains that teams put their own instructions in this file. On first adoption, Repo Seed can append a marked section. If that section has since been edited, a maintainer reviews the difference. A new contributor can now evaluate the proposal against the reason for that choice. [Read the decision on GitHub](https://github.com/james-bang/belveth-repo-seed/blob/main/.agents/notes/implemented/architecture/2026-11-13-root-agent-entry.md)

In your project, write a Note (a decision record) when a decision will matter again and its rationale is missing from the code, tests and existing docs. The next session can look up that decision before editing. [When to write a Note](modules/notes/assets/references/notes/README.md#when-to-write-one)

<a id="adopt-modules"></a>

## Add Repo Seed to your project

Use Node.js 24 or later. In the Repo Seed source checkout, build the tarball with pnpm 11.7.0. These shell commands use a temporary directory under `/tmp`. If you already have the tarball, skip the build.

```sh
pnpm install --frozen-lockfile
pnpm pack --pack-destination /tmp/belveth-package
```

Switch to the root of the project where you want to keep the records. For this trial, use a Git repository with at least one trusted commit and no existing Repo Seed configuration. Install the tarball there and preview the changes to `AGENTS.md`.

```sh
npm install --save-dev /tmp/belveth-package/belveth-repo-seed-0.1.0.tgz
npx --no-install repo-seed init --checks docs,notes --dry-run
```

After reviewing the preview, apply the same selection and run the checks.

```sh
npx --no-install repo-seed init --checks docs,notes
npx --no-install repo-seed lint
```

Open `AGENTS.md` in your project. Its Notes instructions tell an agent to search `.agents/notes/` before a non-trivial change. The docs instructions point to the writing workflow and its check. Lint reports `passed` or gives a file and location to fix. Your team or agent writes the actual decisions and checks their reasoning. For a shared installation, keep the tarball at a path your teammates and CI can access before recording the dependency.

<details>
<summary>See the documentation instructions added to AGENTS.md</summary>

```markdown
- Follow the [documentation workflow](.agents/skills/seed-maintain-docs/SKILL.md) when editing project documentation.
- Verify documentation changes with `npx --no-install repo-seed lint`, directly or through the host's documented check.
```

</details>

To try documentation checks alone, omit `--checks docs,notes` from both init commands. Plain `init` selects `docs` and works without Git history. For a project that already uses Repo Seed, review its configuration before adding modules. [Try the broken-link example](GUIDE.md#reproduce) · [Extend an existing installation](GUIDE.md#add-capabilities)

<a id="capabilities"></a>

## Choose what to maintain

| When someone asks… | What the project keeps |
|---|---|
| Why did we make this choice? | **Notes** record decisions, alternatives and tradeoffs. The checks validate record structure and protect sealed history. |
| How does this part of the code work? | A **Wiki** gives readers a starting page and links explanations to source. An agent writes and refreshes the pages. |
| Which guide needs updating after my change? | **Docs** gives the author a maintenance workflow and checks for problems such as broken links. The author checks the guide against the code. |
| Has anyone reviewed the translation since this edit? | **i18n** tracks the last reviewed English and Chinese pair and flags changed files for review. |

<a id="start"></a>

## Development and license

The [development guide](GUIDE.md#start) covers building the CLI and running the tests. The [user guide](GUIDE.md) covers configuration, commands and recovery.

See the [contributing guide](CONTRIBUTING.md) to report a bug or open a pull request.

The CLI package is licensed under GPL-3.0-or-later. It incorporates work from Inkeep OpenKnowledge and deepseek-harness. The MIT-derived materials retain their original notices. [License](LICENSE) · [Sources and attribution](NOTICE)
