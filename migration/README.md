---
description: "Find completed source imports, frozen originals and version-specific migration evidence."
---

# Migration evidence

English | [中文](README.zh.md)

## Summary

This directory provides source-import designs, historical ledgers and evidence from a fixed Git revision. Begin current development at the [repository entrance](../README.md) and [project documentation](../docs/README.md). The [closure decision](../.agents/notes/implemented/process/2026-11-09-source-import-closure.md) records the cutoff for DSH and CLI/OpenKnowledge provenance.

## Table of Contents

- [Read the Git archive](#archive)
- [Find historical evidence](#reading)
- [Design status and remaining obligations](#design-status)
- [Directory layout](#layout)
- [Preservation and new imports](#ownership)

<a id="archive"></a>

## Read the Git archive

Complete originals, patches and acceptance records are retained in commit `511e68abda0a203c1a57ac2e425d5220eb2a220f`. Historical links on this page identify the fixed revision and original repository path through ref and path query parameters; anchor preserves the original fragment. Link titles provide git show commands. This entrance supports local reading without requiring a published web revision.

Read one artifact in a repository containing that history:

```sh
git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md
```

Export all materials to a temporary directory for offline reading:

```sh
archive_dir=$(mktemp -d)
git archive --output="$archive_dir/evidence.tar" 511e68abda0a203c1a57ac2e425d5220eb2a220f migration/upstream migration/patches migration/records
tar -xf "$archive_dir/evidence.tar" -C "$archive_dir"
```

The export contains the original 891 files, retaining their bytes and historical paths. A shallow clone needs to obtain that commit's history first. Exporting materials does not restore everyday working-tree copies. Full Git history still occupies storage; removing working-tree files does not imply a proportional reduction in clone size.

<a id="reading"></a>

## Find historical evidence

Choose a topic, read its design for intended scope, then use its execution report for actual results and limits. The reports below are read from the fixed Git archive and describe their recorded revision, not the current checkout. The [overall design](designs/completed/2026_09_11-01-belveth-repo-seed-设计与移植打磨指南.md) introduces the initial import.

### Documentation import and writing methods

These records establish the imported documents and the writing methods selected for adoption.

| Topic | Evidence |
|---|---|
| Public documentation and i18n | [First-batch acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fbatch-one%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/batch-one/acceptance.md") |
| Agent Notes | [Notes acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fnotes%2Fnotes-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/notes/notes-acceptance.md") |
| First release | [Final acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Ffirst-release%2Ffinal-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/first-release/final-acceptance.md") |
| Writing contracts | [Schema acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fschema%2Fschema-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/schema/schema-acceptance.md") |
| Independent methods | [Decoupling acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdecoupling%2Fdecoupling-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/decoupling/decoupling-acceptance.md") |
| Markdown modules | [Implementation and acceptance limits](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmarkdown-modules%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/markdown-modules/acceptance.md") |

### Capability adoption and withdrawal

These records preserve adoption combinations, host protection and withdrawal behavior at their tested revisions.

| Topic | Evidence |
|---|---|
| Minimal capability combinations | [Acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fminimal-capabilities%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/minimal-capabilities/acceptance.md") |
| Capability rollout | [Acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-rollout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-rollout/acceptance.md"), [semantic review](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-rollout%2Fsemantic-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-rollout/semantic-review.md") |
| Withdrawal and replacement | [Lifecycle acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-lifecycle%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-lifecycle/acceptance.md") |
| Maintenance ownership | [Ownership acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-ownership%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-ownership/acceptance.md") |
| Notes without i18n | [Decoupling acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fnotes-i18n-decoupling%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/notes-i18n-decoupling/acceptance.md") |
| Removal of unconsumed materials | [Targeted acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fentropy-reduction%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/entropy-reduction/acceptance.md"), [full adoption run](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fentropy-reduction%2Ffull-acceptance-2026-09-22.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/entropy-reduction/full-acceptance-2026-09-22.md") |

### OpenKnowledge and CLI delivery

These records connect source analysis, extraction and installed behavior, including actual Agent exercises where recorded.

| Topic | Evidence |
|---|---|
| OpenKnowledge extraction | [Source review](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fsource-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/source-review.md"), [CLI source map](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-source-map.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-source-map.md"), [test adoption](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-tests-20260923%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-tests-20260923/acceptance.md") |
| Static contracts and Pack entrance | [Mapping](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fstatic-contracts%2Fsource-mapping.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/static-contracts/source-mapping.md"), [acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fstatic-contracts%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/static-contracts/acceptance.md"), [entrance revision](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fstatic-contracts%2Fentrance-snippet-20260924%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/static-contracts/entrance-snippet-20260924/acceptance.md") |
| Legacy package and host configuration | [Final acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-package%2F20260923-final-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-package/20260923-final-acceptance.md"), [host configuration](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-package%2F20260923-host-config.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-package/20260923-host-config.md") |
| Unified CLI | [Integration acceptance and old-version support limits](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md") |

### Repository organization and source closure

These existing engineering records retain their topic paths and original outputs in the Git archive.

| Topic | Evidence |
|---|---|
| Migration material organization | [Acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmaterial-organization%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/material-organization/acceptance.md") |
| Design ownership | [Routing acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdesign-routing%2Fdesign-routing-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/design-routing/design-routing-acceptance.md") |
| Script responsibilities | [Layout acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fscript-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/script-layout/acceptance.md") |
| Script documentation | [README acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fscripts-readme%2Fscripts-readme-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/scripts-readme/scripts-readme-acceptance.md") |
| Tests and maintenance tools | [Layout acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Ftest-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/test-layout/acceptance.md") |
| Project documents and delivered rules | [Ownership acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdocumentation-ownership%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/documentation-ownership/acceptance.md") |
| Source-import closure | [Closure acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fsource-import-closure%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/source-import-closure/acceptance.md") |
| Domain manifests | [Layout acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdomain-manifest-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/domain-manifest-layout/acceptance.md") |
| Wiki runtime | [Layout acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fwiki-runtime-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/wiki-runtime-layout/acceptance.md") |
| Maintenance TypeScript configuration | [Configuration acceptance](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmaintenance-config-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/maintenance-config-layout/acceptance.md") |

<a id="design-status"></a>

## Design status and remaining obligations

Design approval, implementation and acceptance are separate facts. Completed designs retain their historical wording; their reports establish what was executed. The two designs outside completed have different remaining scope.

| Design | Evidence and current reading |
|---|---|
| [Markdown modules and progressive disclosure](designs/2026_09_22-01-Markdown模块引入与渐进式披露设计.md) | Module organization is implemented. The [report](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmarkdown-modules%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/markdown-modules/acceptance.md") covers 10 of 24 scripted adoption paths and explicitly lacks the required real-Agent user journeys. It remains an incomplete acceptance obligation. |
| [OpenKnowledge headless framework](designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md) | Source extraction and subsequent CLI delivery have completed specialist designs and evidence above. General plugins remain a [deferred proposal](../.agents/notes/proposed/process/2026-09-22-open-knowledge-headless-reuse.md). Current product work follows the fixed-composition [MVP design](../docs/designs/2026_10_16-01-BelVeth-MVP知识维护设计.md); plugin work is not an outstanding source-import task. |

<a id="layout"></a>

## Directory layout

| Location | Historical responsibility |
|---|---|
| [files.json](files.json) and [changes.md](changes.md) | Frozen per-file attribution, adaptation rationale and recorded hashes |
| [designs/](designs/) | Historical source-import designs and remaining scope described in [design status](#design-status) |
| [designs/completed/](designs/completed/) | Completed designs with original wording and coverage limits |
| [records/](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records") | Topic-grouped reports, exercises and raw evidence |
| [upstream/](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fupstream#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/upstream") | Fixed source originals |
| [patches/](README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Fpatches#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/patches") | Frozen adaptation patches |

The [organization decision](../.agents/notes/implemented/process/2026-09-17-migration-material-organization.md) preserves topic grouping and historical fidelity. BelVeth product designs belong to [project documentation](../docs/README.md), and current decision rationale belongs to root [Agent Notes](../.agents/notes/README.md).

<a id="ownership"></a>

## Preservation and new imports

The existing files and historicalFiles lists in files.json remain unchanged as historical import observations. Current source needs no target registration, patch refresh or ledger-hash update. Read originals, patches and raw results from the Git archive above; the workspace self-check does not verify the retired copies. Source licenses and attribution remain independently retained in delivery.

New formal evidence for ordinary repository work belongs in [engineering records](../docs/records/README.md), and routine outputs stay in ignored directories. A deliberate new upstream import records its source, version, license, adaptation and actual acceptance separately. Current [Notes archive protection](../packages/cli/src/notes/README.md) and its trusted-baseline requirements remain effective.

## Dev Note

None.
