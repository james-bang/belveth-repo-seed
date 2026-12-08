---
type: Decision
title: "Shared assets and host ownership"
decision_status: implemented
---

English | [中文](2026-11-12-shared-assets-ownership.zh.md)

## Problem

Maintaining shared rules in package assets and root adopted copies creates competing editing points. Grouping Notes guidance with initial host state obscures ownership. A whole-root alias combines distributable defaults with actual project configuration, decisions and sealed history.

## Decision

Current source ownership follows the [flat module layout](2026-12-08-flat-module-layout.md).

The [project architecture](../../../../docs/architecture.md) assigns each reference and Skill to its source module. Adoption owns the example repo-seed-config.yml. Notes format, classification, implemented-record maintenance and archival guidance belong to references/notes; executable checks remain in modules/notes/src. That module creates small reading entries and initial archive state only for a new host, while an existing tree or trusted baseline with missing state fails before writing resources. The CLI uses one static projection for initial delivery and resource comparison. Only initialization asks modules to prepare host state. A module without a root entry preserves the root file or its absence.

Each item in .agents/references and .agents/skills links to its owning module source. Actual configuration, Notes and frozen archive files remain real and host-owned. The 38 former shared files have no substantive customization after location-dependent links and pairing metadata are accounted for. Hosts receive regular resource copies and can review customizations with `resources diff`.

Root docs/i18n scope and active navigation select physical source paths once. Worktree and cached pairing checks therefore use the same paths without a general Markdown alias resolver. Selected translation inputs may traverse aliases only when their lexical and resolved paths stay inside the project. Configuration loading, initialization and other project-path writes retain symlink rejection. Scoped Skill metadata checks map source paths to discovered Skills and report physical checked paths. Daily resource checks reject changed alias types or targets and protect real host directories and configuration.

This partially refines the [package ownership](2026-09-23-legacy-package.md), [i18n input](2026-11-11-i18n-resource-ownership.md), [foundation domain](2026-11-11-foundation-domain-boundaries.md) and [project-document ownership](../process/2026-11-09-project-documentation-ownership.md) decisions. Their independent package, host-content, scope, lifecycle, recovery and dependency contracts remain active; no older Note is fully superseded, deleted or archived by this change.

The [single-root package decision](2026-11-12-single-root-package.md) owns the checkout location, root manifest and publication boundary. This record retains its independent product, host-data and recovery rationale.

The [task-oriented adoption decision](2026-11-13-user-journey.md) adds current-package comparison for copied static resources, including confined read-only aliases. It retains configuration and write-path restrictions, host customization and actual lifecycle data ownership; this record continues to own the source aliases and data separation.

Wiki owns its starter pages, references, code and tests under `modules/wiki/`. The same material projection used by Notes delivers the [Wiki authoring references](../../../../modules/wiki/assets/references/wiki/SCHEMA.md) to `.agents/references/wiki/` and compares them on request. `content.dir` determines the starting overview and log destinations, knowledge links from the root entry and the Wiki check scope. This keeps published knowledge independent of the authoring instructions.

## Alternatives considered

**Whole-root symlink:** mixes actual configuration and records with shipped defaults. **Generated tracked shared copies:** requires synchronization despite the repository owning the editable package tree. **Moving records into assets:** ships project evidence to unrelated hosts. **General link and pairing alias resolution:** adds worktree/index path rules where explicit source scope already gives one identity. Per-item aliases preserve the host-data boundary with less machinery. **Copy Wiki references into the content tree:** keeps authoring material beside the pages but puts it in the tree people read and publish.

## Consequences

Shared references and Skills have one physical editing source; Notes entries bind guidance without copying its body. Host configuration remains separate from the default template. Developers navigate and edit canonical source paths, while installed hosts use adapted copied links. Symlink checkout support is required for this repository's development layout; executed clone evidence covers Linux, not untested platforms. Existing archive instructions retain their frozen bytes as history, and current archive policy lives in the shared reference.

Read-only input aliases do not authorize writes or external reads. Missing, unreadable, external, dangling and cyclic inputs fail without fallback. Actual Agent compliance and translation quality remain separate from filesystem discovery, metadata and mechanical pairing checks; no model requests, remote CI, push or publication were performed.

## Verification

Batch 0 recorded a clean baseline and reviewed the bilingual design. Batch 1 preserved all 63 installed resource paths and bytes during flattening; documentation, types, 155 Node tests, 273 domain tests and actual package acceptance passed. Batch 2 separated Notes guidance, added initialization protection and passed documentation, types, 158 Node tests, 273 domain tests, both Notes language workflows and full adoption acceptance.

Batch 3 passed the unfiltered eight-check test:all with 161 Node tests, 274 domain tests and zero skips. Ordinary clone checks preserve the two Git 120000 aliases, read shared translation inputs, check cached source pairs and recover confirmed content. The resource verifier rejects wrong alias targets; init rejects writes through aliases; the documentation aggregate rejects broken source links; i18n check rejects stale shared pairs. Skill policy mismatches fail both full and canonical scoped lint. Actual tarball installation checks regular copied delivery separately. All 12 adoption and 66 lifecycle identities match the pre-task baseline.

All 105 original active Note files remain present. Eight protected frozen/license files retain their bytes; all 1365 original pairing snapshot refs retain their object IDs, and both retained archive revisions remain ancestors. Host check selection, explicit terminology/template choices and budget values are preserved; moved source scope paths are remapped. Independent reviews corrected stale fixture paths, guide-link depth, migration scope and decision navigation. Full acceptance ran on the changed working tree before commit; final documentation and cached pairing are checked after closing this record.

On 2026-12-08, a locally installed tarball delivered Wiki references to `.agents/references/wiki/` in a Git project with `content.dir: docs/knowledge`. An Agent generated an overview, an architecture page and a flow page. After a source commit changed the delivery threshold from 50 to 75, a separate Agent refreshed the flow and advanced `source_commit`. The architecture page and the first log entry retained their bytes. The installed lint passed, and resource comparison covered the references while leaving Wiki content to the host. Diagram rendering was outside this verification.
