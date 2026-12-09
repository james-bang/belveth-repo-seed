---
description: "Read source-import evidence at its recorded revision and find surviving decision owners."
---

# Source-import history

English | [中文](README.zh.md)

## Summary

Use this entrance to read the source, adaptation and acceptance evidence for BelVeth's completed imports. Current development starts at the [project documentation](../../README.md) and [CLI contract](../../../README.md). The [closure decision](../../../.agents/notes/implemented/process/2026-11-09-source-import-closure.md) records the source cutoff; the [documentation-home decision](../../../.agents/notes/implemented/process/2026-11-10-source-import-documentation-home.md) defines current storage.

## Table of Contents

- [Read Git archives](#archive)
- [Find historical evidence](#reading)
- [Historical designs](#design-status)
- [Document ownership](#layout)
- [Preservation and new imports](#ownership)

<a id="archive"></a>

## Read Git archives

The revision and path in each source-import link identify a file in this edition of the history. See the [evidence policy](../README.md#format) when comparing a public copy with a digest from an earlier run.

Two retained ancestor commits identify different snapshots. Original source, patches and version-specific results remain at `511e68abda0a203c1a57ac2e425d5220eb2a220f`. Ledgers, the completed design collection and the full former navigation remain at `7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23`. No root migration directory is required.

Historical links point to this entrance. Their ref and path query parameters preserve the exact commit and original repository path; anchor preserves an original fragment when present. The link title supplies a git show command. This is a local Git reading convention, independent of a published web page.

Read one report and one ledger in a checkout containing both commits:

```sh
git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md
git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/files.json
```

Export the final migration snapshot, containing 29 files including both historical designs and the old navigation, to a temporary directory:

```sh
archive_dir=$(mktemp -d)
git archive --output="$archive_dir/source-import.tar" 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23 migration
tar -xf "$archive_dir/source-import.tar" -C "$archive_dir"
```

The earlier 891 originals, patches and result files are read at 511e68a, not from this later snapshot. A shallow checkout must obtain the required history first. Export does not restore daily working copies, and checkout deletion does not proportionally reduce a full Git clone.

<a id="reading"></a>

## Find historical evidence

The [full topic index](README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2FREADME.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/README.md") preserves the four groups covering documentation methods, capability adoption and exit, OpenKnowledge/CLI delivery, and repository organization. Its recorded paths describe that snapshot. Read designs for intended scope and reports for actual results and limitations.

The [per-design audit](decision-audit.json) maps all 21 retired designs to current decision owners, preserved choices and evidence limits. The [execution record](acceptance.md) records the retirement checks. Current reasons remain in [Agent Notes](../../../.agents/notes/), including the [unified CLI decision](../../../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.md), rather than only in Git history.

<a id="design-status"></a>

## Historical designs

The working-tree design collection and two obsolete proposals were retired after the project owner confirmed that Repo Seed is unpublished and has no old users. Their original texts remain at af8e9179fc9ab8525572757438f1696c43573d8c. Current behavior belongs to the [architecture](../../architecture.md), [CLI contract](../../../README.md) and active Notes. The [cleanup decision](../../../.agents/notes/implemented/simplification/2026-11-12-prerelease-cleanup.md) records the scope. Withdrawing plans does not complete their unexecuted real-Agent acceptance or introduce a plugin or maintenance-index commitment.

<a id="layout"></a>

## Document ownership

This directory owns the history entrance and retirement evidence. The [historical ledger](README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Ffiles.json#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/files.json"), [adaptation log](README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fchanges.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/changes.md") and [completed designs](README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed") retain their original bytes in Git. Current project explanations belong to [docs](../../README.md); delivered rules and templates belong to [CLI assets](../../../modules/adoption/assets/).

<a id="ownership"></a>

## Preservation and new imports

Source licenses, NOTICE and attribution remain delivered obligations. The current toolchain is Node.js 24 or later; historical experiments do not create an old-version support commitment. [Notes archive verification](../../../GUIDE.md#notes-archives) retains its trusted baseline and permanent frozen-history protection.

New formal evidence follows [engineering record rules](../README.md); routine output stays in ignored .artifacts directories. A deliberate new upstream import records source version, license, adaptation and actual acceptance separately, without refreshing old ledgers or recreating the root migration directory.

### 2026-11-12 · agent-experience

The shared [agent-experience Skill](../../../modules/writing/assets/skills/seed-design-agent-tools/SKILL.md) comes from `packages/preset/agent-preset/skills/agent-experience/SKILL.md` at deepseek-harness commit `fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159`. At import, verification compared its original name and bytes against that revision. The current package exposes the method as `seed-design-agent-tools`. [NOTICE](../../../NOTICE) includes the upstream MIT license and DeepSeek attribution. In the [package acceptance test](../../../tests/acceptance/package.ts), a host with only `docs` selected installed the tarball and ran `repo-seed init`. Its `.agents/skills/agent-experience/SKILL.md` matched this repository's shared source byte for byte.

## Dev Note

None.
