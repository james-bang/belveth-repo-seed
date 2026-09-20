---
description: "Configure a local Git driver explicitly and retain a recoverable conflict when a pair cannot be verified."
---

# Enable pairing merges

English | [中文](merge-setup.zh.md)

## Summary

Configure a local Git driver explicitly and retain a recoverable conflict when a pair cannot be verified.

## Table of Contents

- [Inspect configuration](#section-1)
- [Register explicitly](#section-2)
- [Configuration commands](#section-3)
- [Resolve and undo](#section-4)

<a id="section-1"></a>

## Inspect configuration

Run from the repository root after installing the documented Node dependencies. Replace `<pair>` with an anchor stem in the configured bilingual scope. Inspect git config --show-origin --get-regexp "^merge\.dsh-translation-pairing\." and `git check-attr merge -- <pair>.i18n.yaml <pair>.md <pair>.zh.md`. A missing Git config key exits 1; inspect other errors. Preserve existing configuration and attributes before editing. For worktrees inspect --show-scope and agree on configuration ownership; do not override another strategy.

<a id="section-2"></a>

## Register explicitly

After confirming no conflicting policy, add the following attribute and repository-local configuration. A clone does not transfer local Git config. Dependency installation does not perform this registration.

<a id="section-3"></a>

## Configuration commands

```text
# .gitattributes
*.i18n.yaml merge=dsh-translation-pairing
```

```sh
git config --local merge.dsh-translation-pairing.name "Bilingual pairing records"
git config --local merge.dsh-translation-pairing.driver "scripts/i18n/merge-translation-pairing-driver.sh %O %A %B %P"
```

<a id="section-4"></a>

## Resolve and undo

Use node --import tsx scripts/i18n/merge-translation-pairing.ts --resolve after restoring dependencies or resolving owner conflicts; it stages safe records and returns failure if other pairing conflicts remain. If a pair requires manual review, resolve both texts, then confirm that pair with `node --import tsx scripts/i18n/verify-translation-pairing.ts --write <pair>`. Run the host documentation aggregate and inspect the staged diff. Records outside the active scope remain unresolved by the pairing driver. Git merge --abort cancels an in-progress merge. To disable, restore the saved attributes and prior values; if these two keys were absent, remove only them with git config --local --unset. Never remove unrelated attributes or configuration.

## Dev Note

None.
