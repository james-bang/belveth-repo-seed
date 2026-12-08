---
type: Decision
title: "Optional document bundle retirement"
decision_status: implemented
---

English | [中文](2026-11-11-optional-document-bundles-retirement.zh.md)

## Problem

The package carries Reference, Guide, Testing and Postmortem rule/template bundles despite initialization excluding all four. Their 51 files add navigation, bilingual maintenance and acceptance combinations beyond the shared document, i18n and Notes capabilities currently wanted. Keeping their registry entries after deleting materials would advertise capabilities that cannot be adopted.

## Decision

Remove the four bundles from foundation/assets/docs, the root adoption instructions, the initialization exclusion and the repository-only delivery/exit fixture. Keep public document rules, all shared Skills, i18n, Notes and the Wiki Pack. Existing host content and installed copies retain their own ownership; this source deletion does not remove host files or change configuration fields, persistent records, driver registration or licensing.

Acceptance retains public documents, standalone i18n, single-language and bilingual Notes, the complete retained combination and empty Notes on both new and existing hosts. Host-owned report examples exercise bilingual scope, confirmation, missing pairs, snapshot recovery, explicit driver registration, real merges, withdrawal and readoption without adopting a Guide bundle. Remove retired format/template-generation and format-retirement scenarios. Keep shared-rule exit, binding replacement, business checks, history preservation and effective disabled-checker controls. Real tarball acceptance rejects the four retired directories.

The [writing-contract](../process/2026-09-16-module-writing-contracts.md), [composition](../process/2026-09-22-markdown-module-composition.md), [minimal-adoption](../process/2026-09-18-minimal-capability-adoption.md), [capability](../process/2026-09-17-pluggable-capabilities.md) and [rollout](../process/2026-09-18-capability-rollout.md) records are partially superseded in delivered format selection. They remain active for independent requirements, alternatives, explicit activation, host ownership and safe withdrawal. No frozen Note or historical result is rewritten. Five template links in the retained source-import design use the existing Git-archive convention; its body remains unchanged.

The complete pre-removal tree is recorded at `c4826e74ed0762c4bb8a3f0d870b3e596ff49d30`. Historical source-import citations continue to use their existing pinned revisions and original paths. Reintroduction requires a concrete document consumer, a bounded contract and actual adoption evidence; a restored template alone does not establish a maintained capability.

## Alternatives considered

**Move the bundles to another active directory:** preserves the same maintenance and adoption cost while obscuring whether the package supports them. Git retains their exact former source.

**Remove the public writing foundation as well:** would remove the shared methods still consumed by project documents, Notes and i18n. The removal is limited to the four requested bundles.

**Keep the former adoption combinations:** requires missing templates and gives unsupported formats apparent coverage. Retain format-independent behavior through host-owned examples and remove only retired capability scenarios.

## Verification

Preparation commit 85c91a6 passed lint, the tool build/tests and documentation checks from its independent staged tree, which retained all 51 optional source files. The six explicitly selected new/existing public, i18n and full hosts passed 26 lifecycle scenarios; 147 Node and 273 domain tests passed without skips.

The resource-retirement snapshot passed unfiltered `pnpm run test:all`: all eight checks passed, covering build, documentation, types, tools, copied-workspace recovery, Notes protection, adoption and real package installation. All 12 retained adoption and 66 lifecycle identities match the previously validated target matrix exactly; 147 Node and 273 domain tests passed without skips. Continuing checks and business commands are preserved; only eight retired format-exit scenarios are removed. Routine results belong in ignored package artifacts. Historical counts in earlier refactor records describe those recorded revisions, not the current matrix.

## Consequences

Projects use their own architecture, guide, testing-policy and incident-record conventions under the shared documentation rules. The package does not supply their specialized templates or content requirements. File removal reduces the working tree and package payload; Git history remains available. Passing mechanical checks does not establish factual quality, translation quality, Agent reading behavior, remote CI or untested platform support.
