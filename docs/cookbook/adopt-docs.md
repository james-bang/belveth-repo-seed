---
description: "Adopt Repo Seed Docs in an empty directory, preview root instruction changes, and fix a broken link reported by lint."
---

# Adopt Docs and fix a broken link

English | [中文](adopt-docs.zh.md)

## Summary

Enable Docs in an empty directory and use `repo-seed lint` to find and fix a broken link. Preview the `AGENTS.md` change before Repo Seed writes to the project. After you fix the link, the check reports `passed` and exits `0`. For other setup options, see the [user guide](../user/README.md#install-details).

## Table of Contents

- [Prepare files and preview](#preview)
- [Adopt and check](#adopt-and-check)
- [Fix the link and check again](#fix-and-check)
- [Dev Note](#dev-note)

-----

<a id="preview"></a>

## Prepare files and preview

In a new empty directory, run only the [package installation command](../../README.md#adopt-modules). Then use a POSIX shell to create the example files and preview the changes.

```sh
mkdir -p docs
printf '# Agent instructions\n\nKeep the project setup guide in docs/setup.md.\n' > AGENTS.md
printf '# Example project\n\nSee the [setup guide](docs/install.md).\n' > README.md
printf '# Setup guide\n\nRun the project from its root directory.\n' > docs/setup.md
repo-seed init --checks docs --dry-run
```

<a id="adopt-and-check"></a>

## Adopt and check

Review the preview, then initialize the example and run lint. The link finding exits `1`.

```sh
repo-seed init --checks docs
repo-seed lint
```

<a id="fix-and-check"></a>

## Fix the link and check again

Change the link in `README.md` from `docs/install.md` to `docs/setup.md`. Run the check again. It reports `passed` and exits `0`.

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

## Dev Note

<details>
<summary>Working notes</summary>

None.

</details>
