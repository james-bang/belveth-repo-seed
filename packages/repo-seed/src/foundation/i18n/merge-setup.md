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
- [Narrow the merge scope](#section-5)
- [Remove and recover registration](#section-6)

<a id="section-1"></a>

## Inspect configuration

Run from the repository root after installing the documented Node dependencies. Replace `<pair>` with an anchor stem in the configured bilingual scope. Inspect git config --show-origin --get-regexp "^merge\.dsh-translation-pairing\." and `git check-attr merge -- <pair>.i18n.yaml <pair>.md <pair>.zh.md`. A missing Git config key exits 1; inspect other errors. Preserve existing configuration and attributes before editing. For worktrees inspect --show-scope and agree on configuration ownership; do not override another strategy.

<a id="section-2"></a>

## Register explicitly

After confirming no conflicting policy, add the repository-local configuration below. Use the broad attribute only when every matched sidecar is in active scope; otherwise [narrow its patterns](#section-5). A clone does not transfer local Git config. Dependency installation does not perform this registration.

<a id="section-3"></a>

## Configuration commands

```text
# .gitattributes
*.i18n.yaml merge=dsh-translation-pairing
```

```sh
git config --local merge.dsh-translation-pairing.name "Bilingual pairing records"
git config --local merge.dsh-translation-pairing.driver "sh node_modules/@belveth/repo-seed/src/foundation/i18n/merge-translation-pairing-driver.sh %O %A %B %P"
```

For an existing installation registered to `src/i18n/merge-translation-pairing-driver.sh`, explicitly replace that driver value with the command above after upgrading. Check origin, scope and attributes first; preserve other Git values and attributes. Installing or probing the new runtime does not change an existing registration.

<a id="section-4"></a>

## Resolve and undo

Use repo-seed i18n merge --resolve after restoring dependencies or resolving owner conflicts; it stages safe records and returns failure if other pairing conflicts remain. If a pair requires manual review, resolve both texts, then confirm that pair with `repo-seed i18n confirm <pair>`. Run the host documentation aggregate and inspect the staged diff. Records outside the active scope remain unresolved by the pairing driver. Follow [registration removal and recovery](#section-6) to cancel a merge or disable the driver while preserving unrelated work and configuration.

<a id="section-5"></a>

## Narrow the merge scope

Keep attribute ownership aligned with the [active bilingual scope](../../../assets/foundation/references/i18n/maintenance.md#leave-and-rejoin). If a broad `*.i18n.yaml` rule belongs to this adoption, replace it with patterns selecting only active sidecars. Preserve other attributes and strategies. For example, when only the Guide tree remains active, the host-owned rule is:

```text
docs/guide/**/*.i18n.yaml merge=dsh-translation-pairing
```

Inspect effective attributes for representative paths inside and outside the new scope using `git check-attr merge -- <pair>.i18n.yaml`. Attribute matching does not read the pairing manifest, so scope edits alone cannot change Git's driver selection. Perform a real merge in each scope: active records must use pairing verification; inactive records must use the host's selected strategy and retain their documents and last-confirmed sidecars. Do not resolve an inactive record by silently confirming its texts.

<a id="section-6"></a>

## Remove and recover registration

Before full removal, confirm that retained content and capabilities have no remaining need for pairing merges, resolve any unfinished merge and identify who owns each configuration value. Inspect both origin and scope, including shared worktree configuration. Save the exact affected attribute entries and prior values before edits; a shared configuration change can affect another checkout.

Restore only the attributes and keys owned by this adoption. If a key had a value before adoption, restore that value in its original scope. If it did not exist, unset only that key; for the repository-local registration above the commands are:

```sh
git config --local --unset merge.dsh-translation-pairing.name
git config --local --unset merge.dsh-translation-pairing.driver
```

Run an unset only for a key that exists; an absent key needs no removal. A host that never registered the driver has no registration to undo. Preserve unrelated drivers, attributes, hooks and configuration keys; do not remove a whole `.gitattributes` file or merge configuration section. Check effective attributes and configuration after restoration, then exercise the host's resulting merge strategy before removing unused pairing tools and callers.

If removal is interrupted by a configuration conflict or unresolved merge, retain the diagnostic, restore only this change's files, entries and configuration values, and validate the original pairing strategy. `git merge --abort` cancels an in-progress merge; inspect the result and preserve unrelated working changes. Do not use a whole-repository reset. Retain Git history and snapshot refs throughout removal and recovery; they store confirmed text, not disposable cache.

## Dev Note

None.
