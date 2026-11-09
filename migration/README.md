---
description: "Find completed source imports, frozen originals and version-specific migration evidence."
---

# Migration evidence

English | [中文](README.zh.md)

## Summary

This directory preserves source imports and their version-specific evidence. Begin current development at the [repository entrance](../README.md) and [project documentation](../docs/README.md). The [closure decision](../.agents/notes/implemented/process/2026-11-09-source-import-closure.md) records the cutoff for DSH and CLI/OpenKnowledge provenance.

## Table of Contents

- [Find historical evidence](#reading)
- [Directory layout](#layout)
- [Preservation and new imports](#ownership)

<a id="reading"></a>

## Find historical evidence

Choose a topic, read its design for intended scope, then use its execution report for actual results and limits. Reports describe their recorded revision, not the current checkout.

| Topic | Design and evidence |
|---|---|
| Initial documentation import | [Overall design](designs/completed/2026_09_11-01-belveth-repo-seed-设计与移植打磨指南.md), [public documents and i18n](records/batch-one/acceptance.md), [Notes](records/notes/notes-acceptance.md), [first release](records/first-release/final-acceptance.md) |
| Writing contracts and independent methods | [Schema](records/schema/schema-acceptance.md), [decoupling](records/decoupling/decoupling-acceptance.md), [Markdown modules](records/markdown-modules/acceptance.md) |
| Independent adoption and withdrawal | [Minimal capabilities](records/minimal-capabilities/acceptance.md), [rollout](records/capability-rollout/semantic-review.md), [lifecycle](records/capability-lifecycle/acceptance.md), [Notes without i18n](records/notes-i18n-decoupling/acceptance.md) |
| Packaging and host configuration | [Legacy package](records/legacy-package/20260923-final-acceptance.md), [host configuration](records/legacy-package/20260923-host-config.md) |
| OpenKnowledge extraction | [Source review](records/open-knowledge/source-review.md), [CLI source map](records/open-knowledge/cli-source-map.md), [test adoption](records/open-knowledge/cli-tests-20260923/acceptance.md) |
| Static contracts and Pack entrance | [Mapping](records/static-contracts/source-mapping.md), [acceptance](records/static-contracts/acceptance.md), [entrance revision](records/static-contracts/entrance-snippet-20260924/acceptance.md) |
| Unified CLI and repository organization | [CLI integration](records/legacy-cli-integration/acceptance.md), [test layout](records/test-layout/acceptance.md), [project documentation](records/documentation-ownership/acceptance.md), [source closure](records/source-import-closure/acceptance.md) |

<a id="layout"></a>

## Directory layout

| Location | Historical responsibility |
|---|---|
| [files.json](files.json) and [changes.md](changes.md) | Frozen per-file attribution, adaptation rationale and recorded hashes |
| [designs/](designs/) | Source-import designs whose implementation or required acceptance remains incomplete |
| [designs/completed/](designs/completed/) | Completed designs with original wording and coverage limits |
| [records/](records/) | Topic-grouped reports, exercises and raw evidence |
| [upstream/](upstream/) | Fixed source originals |
| [patches/](patches/) | Frozen adaptation patches |

The [organization decision](../.agents/notes/implemented/process/2026-09-17-migration-material-organization.md) preserves topic grouping and historical fidelity. BelVeth product designs belong to [project documentation](../docs/README.md), and current decision rationale belongs to root [Agent Notes](../.agents/notes/README.md).

<a id="ownership"></a>

## Preservation and new imports

The ledger retains its existing `files` and `historicalFiles` lists unchanged. Both describe historical imports; target paths and hashes are observations at the recorded version. Current edits do not require ledger entries, refreshed patches or adaptation-log updates. The fixed evidence does not replace source licenses or attribution, which remain part of package delivery.

[Preservation rules](AGENTS.md) govern evidence edits. Run `pnpm run verify-migration` for recorded originals, patches and references; its [maintained contract](../scripts/maintenance/README.md#history) explains the failure and review boundaries. The full self-check includes it, while ordinary documentation checks cover current documents and resources. A deliberate new upstream import records its own source, version, license, adaptation and acceptance under a separate topic without modifying frozen evidence.

## Dev Note

None.
