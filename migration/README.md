---
description: "Find completed source imports, frozen originals and version-specific migration evidence."
---

# Migration evidence

English | [中文](README.zh.md)

## Summary

This directory preserves source imports and their version-specific evidence. Begin current development at the [repository entrance](../README.md) and [project documentation](../docs/README.md). The [closure decision](../.agents/notes/implemented/process/2026-11-09-source-import-closure.md) records the cutoff for DSH and CLI/OpenKnowledge provenance.

## Table of Contents

- [Find historical evidence](#reading)
- [Design status and remaining obligations](#design-status)
- [Directory layout](#layout)
- [Preservation and new imports](#ownership)

<a id="reading"></a>

## Find historical evidence

Choose a topic, read its design for intended scope, then use its execution report for actual results and limits. Reports describe their recorded revision, not the current checkout. The [overall design](designs/completed/2026_09_11-01-belveth-repo-seed-设计与移植打磨指南.md) introduces the initial import.

### Documentation import and writing methods

These records establish the imported documents and the writing methods selected for adoption.

| Topic | Evidence |
|---|---|
| Public documentation and i18n | [First-batch acceptance](records/batch-one/acceptance.md) |
| Agent Notes | [Notes acceptance](records/notes/notes-acceptance.md) |
| First release | [Final acceptance](records/first-release/final-acceptance.md) |
| Writing contracts | [Schema acceptance](records/schema/schema-acceptance.md) |
| Independent methods | [Decoupling acceptance](records/decoupling/decoupling-acceptance.md) |
| Markdown modules | [Implementation and acceptance limits](records/markdown-modules/acceptance.md) |

### Capability adoption and withdrawal

These records preserve adoption combinations, host protection and withdrawal behavior at their tested revisions.

| Topic | Evidence |
|---|---|
| Minimal capability combinations | [Acceptance](records/minimal-capabilities/acceptance.md) |
| Capability rollout | [Acceptance](records/capability-rollout/acceptance.md), [semantic review](records/capability-rollout/semantic-review.md) |
| Withdrawal and replacement | [Lifecycle acceptance](records/capability-lifecycle/acceptance.md) |
| Maintenance ownership | [Ownership acceptance](records/capability-ownership/acceptance.md) |
| Notes without i18n | [Decoupling acceptance](records/notes-i18n-decoupling/acceptance.md) |
| Removal of unconsumed materials | [Targeted acceptance](records/entropy-reduction/acceptance.md), [full adoption run](records/entropy-reduction/full-acceptance-2026-09-22.md) |

### OpenKnowledge and CLI delivery

These records connect source analysis, extraction and installed behavior, including actual Agent exercises where recorded.

| Topic | Evidence |
|---|---|
| OpenKnowledge extraction | [Source review](records/open-knowledge/source-review.md), [CLI source map](records/open-knowledge/cli-source-map.md), [test adoption](records/open-knowledge/cli-tests-20260923/acceptance.md) |
| Static contracts and Pack entrance | [Mapping](records/static-contracts/source-mapping.md), [acceptance](records/static-contracts/acceptance.md), [entrance revision](records/static-contracts/entrance-snippet-20260924/acceptance.md) |
| Legacy package and host configuration | [Final acceptance](records/legacy-package/20260923-final-acceptance.md), [host configuration](records/legacy-package/20260923-host-config.md) |
| Unified CLI | [Integration acceptance and old-version support limits](records/legacy-cli-integration/acceptance.md) |

### Repository organization and source closure

These existing engineering records retain their topic paths and original outputs alongside the source-import history.

| Topic | Evidence |
|---|---|
| Migration material organization | [Acceptance](records/material-organization/acceptance.md) |
| Design ownership | [Routing acceptance](records/design-routing/design-routing-acceptance.md) |
| Script responsibilities | [Layout acceptance](records/script-layout/acceptance.md) |
| Script documentation | [README acceptance](records/scripts-readme/scripts-readme-acceptance.md) |
| Tests and maintenance tools | [Layout acceptance](records/test-layout/acceptance.md) |
| Project documents and delivered rules | [Ownership acceptance](records/documentation-ownership/acceptance.md) |
| Source-import closure | [Closure acceptance](records/source-import-closure/acceptance.md) |
| Domain manifests | [Layout acceptance](records/domain-manifest-layout/acceptance.md) |
| Wiki runtime | [Layout acceptance](records/wiki-runtime-layout/acceptance.md) |
| Maintenance TypeScript configuration | [Configuration acceptance](records/maintenance-config-layout/acceptance.md) |

<a id="design-status"></a>

## Design status and remaining obligations

Design approval, implementation and acceptance are separate facts. Completed designs retain their historical wording; their reports establish what was executed. The two designs outside completed have different remaining scope.

| Design | Evidence and current reading |
|---|---|
| [Markdown modules and progressive disclosure](designs/2026_09_22-01-Markdown模块引入与渐进式披露设计.md) | Module organization is implemented. The [report](records/markdown-modules/acceptance.md) covers 10 of 24 scripted adoption paths and explicitly lacks the required real-Agent user journeys. It remains an incomplete acceptance obligation. |
| [OpenKnowledge headless framework](designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md) | Source extraction and subsequent CLI delivery have completed specialist designs and evidence above. General plugins remain a [deferred proposal](../.agents/notes/proposed/process/2026-09-22-open-knowledge-headless-reuse.md). Current product work follows the fixed-composition [MVP design](../docs/designs/2026_10_16-01-BelVeth-MVP知识维护设计.md); plugin work is not an outstanding source-import task. |

<a id="layout"></a>

## Directory layout

| Location | Historical responsibility |
|---|---|
| [files.json](files.json) and [changes.md](changes.md) | Frozen per-file attribution, adaptation rationale and recorded hashes |
| [designs/](designs/) | Historical source-import designs and remaining scope described in [design status](#design-status) |
| [designs/completed/](designs/completed/) | Completed designs with original wording and coverage limits |
| [records/](records/) | Topic-grouped reports, exercises and raw evidence |
| [upstream/](upstream/) | Fixed source originals |
| [patches/](patches/) | Frozen adaptation patches |

The [organization decision](../.agents/notes/implemented/process/2026-09-17-migration-material-organization.md) preserves topic grouping and historical fidelity. BelVeth product designs belong to [project documentation](../docs/README.md), and current decision rationale belongs to root [Agent Notes](../.agents/notes/README.md).

<a id="ownership"></a>

## Preservation and new imports

The ledger retains its existing `files` and `historicalFiles` lists unchanged. Both describe historical imports; target paths and hashes are observations at the recorded version. Current edits do not require ledger entries, refreshed patches or adaptation-log updates. The fixed evidence does not replace source licenses or attribution, which remain part of package delivery.

New formal evidence for ordinary repository development belongs in [engineering records](../docs/records/README.md). Routine outputs stay in ignored .artifacts directories. Existing records here retain their paths, contents and recorded coverage limits.

[Preservation rules](AGENTS.md) govern evidence edits. Run `pnpm run verify-migration` for recorded originals, patches and references; its [maintained contract](../scripts/maintenance/README.md#history) explains the failure and review boundaries. The full self-check includes it, while ordinary documentation checks cover current documents and resources. A deliberate new upstream import records its own source, version, license, adaptation and acceptance under a separate topic without modifying frozen evidence.

## Dev Note

None.
