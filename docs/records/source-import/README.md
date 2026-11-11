---
description: "Read source-import evidence at its recorded revision and find surviving decision owners."
---

# Source-import history

English | [中文](README.zh.md)

## Summary

Use this entrance to read the source, adaptation and acceptance evidence for BelVeth's completed imports. Current development starts at the [project documentation](../../README.md) and [CLI contract](../../../packages/repo-seed/README.md). The [closure decision](../../../.agents/notes/implemented/process/2026-11-09-source-import-closure.md) records the source cutoff; the [documentation-home decision](../../../.agents/notes/implemented/process/2026-11-10-source-import-documentation-home.md) defines current storage.

## Table of Contents

- [Read Git archives](#archive)
- [Find historical evidence](#reading)
- [Design status and remaining obligations](#design-status)
- [Document ownership](#layout)
- [Preservation and new imports](#ownership)

<a id="archive"></a>

## Read Git archives

Two retained ancestor commits identify different snapshots. Original source, patches and version-specific results remain at `511e68abda0a203c1a57ac2e425d5220eb2a220f`. Ledgers, the completed design collection and the full former navigation remain at `7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23`. No root migration directory is required.

Historical links point to this entrance. Their ref and path query parameters preserve the exact commit and original repository path; anchor preserves an original fragment when present. The link title supplies a git show command. This is a local Git reading convention, independent of a published web page.

Read one report and one ledger in a checkout containing both commits:

```sh
git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md
git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/files.json
```

Export the final migration snapshot, containing 29 files including both retained designs and the old navigation, to a temporary directory:

```sh
archive_dir=$(mktemp -d)
git archive --output="$archive_dir/source-import.tar" 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23 migration
tar -xf "$archive_dir/source-import.tar" -C "$archive_dir"
```

The earlier 891 originals, patches and result files are read at 511e68a, not from this later snapshot. A shallow checkout must obtain the required history first. Export does not restore daily working copies, and checkout deletion does not proportionally reduce a full Git clone.

<a id="reading"></a>

## Find historical evidence

The [full topic index](README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2FREADME.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/README.md") preserves the four groups covering documentation methods, capability adoption and exit, OpenKnowledge/CLI delivery, and repository organization. Its recorded paths describe that snapshot. Read designs for intended scope and reports for actual results and limitations.

The [per-design audit](decision-audit.json) maps all 21 retired designs to current decision owners, preserved choices and evidence limits. The [execution record](acceptance.md) records the retirement checks. Current reasons remain in [Agent Notes](../../../.agents/notes/README.md), including the [unified CLI decision](../../../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.md), rather than only in Git history.

<a id="design-status"></a>

## Design status and remaining obligations

The two retained Chinese designs preserve their original dates, status and body; only navigation follows this location. Their explicit pairing exemptions preserve historical text. Design approval, implementation and behavior acceptance are separate facts; old pending labels inside the completed collection remain historical observations.

| Design | Evidence and current reading |
|---|---|
| [Markdown modules and progressive disclosure](designs/2026_09_22-01-Markdown模块引入与渐进式披露设计.md) | Module organization is implemented. Its [report](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmarkdown-modules%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/markdown-modules/acceptance.md") covers 10 of 24 scripted adoption paths and lacks the required real-Agent user journeys. That acceptance obligation remains open. |
| [OpenKnowledge headless framework](designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md) | Base CLI extraction is implemented. Generic plugins remain a [deferred proposal](../../../.agents/notes/proposed/process/2026-09-22-open-knowledge-headless-reuse.md), outside outstanding source-import work. Current product work follows the fixed-composition [MVP design](../../designs/2026_10_16-01-BelVeth-MVP知识维护设计.md); substantive Wiki content and its maintenance index remain separately unaccepted. |

<a id="layout"></a>

## Document ownership

This directory owns the history entrance, two retained designs and the retirement evidence. The [historical ledger](README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Ffiles.json#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/files.json"), [adaptation log](README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fchanges.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/changes.md") and [completed designs](README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed") retain their original bytes in Git. Project explanations and product designs belong to [docs](../../README.md); delivered rules and templates belong to [CLI assets](../../../packages/repo-seed/assets/).

<a id="ownership"></a>

## Preservation and new imports

Source licenses, NOTICE and attribution remain delivered obligations. The current Node.js 24 CLI and reproducibility of old Node.js 22/MIT packages have separate support boundaries; removing historical files does not terminate an unknown support commitment. [Notes archive verification](../../../packages/repo-seed/src/modules/notes/README.md) retains its trusted baseline and permanent frozen-history protection.

New formal evidence follows [engineering record rules](../README.md); routine output stays in ignored .artifacts directories. A deliberate new upstream import records source version, license, adaptation and actual acceptance separately, without refreshing old ledgers or recreating the root migration directory.

## Dev Note

None.
