---
type: Decision
title: "Script responsibilities and adoption acceptance"
decision_status: implemented
---

English | [中文](2026-09-22-script-responsibility-layout.zh.md)

The [legacy package decision](../architecture/2026-09-23-legacy-package.md) partially supersedes source-location and delivery-shape clauses here. Those clauses describe source-copy adoption; package delivery follows that owner. Independent responsibility, provenance and lifecycle rationale remains active.

The [test and maintenance layout decision](2026-11-09-test-and-maintenance-layout.md) owns current acceptance names and maintenance-test placement. Independent delivery and history-protection obligations remain active.

## Problem

Grouping real-repository checks with independent host acceptance obscures which programs inspect actual state and which create test scenarios. A shared directory combines Markdown semantics, repository discovery and one consumer's test cleanup without stating ownership. Directory changes can also hide files from delivery or type checks and leave adopted hosts with missing dependencies.

## Decision

scripts/maintenance owns module delivery checks and read-only exit preflight, with their unit tests in tests/maintenance. tests/acceptance/adoption owns isolated adoption and lifecycle acceptance, fixtures and host helpers. Both directories remain seed-only and explicitly excluded from delivery; delivered materials must not depend on them, including through canonical symlink targets.

foundation/src/formats owns Markdown parsing and anchors; foundation/src/checks/docs owns configured document policies and link checks; foundation/src/workspace/files.ts owns file discovery. Pure domain tests and the i18n cleanup helper belong to tests under the [test-source separation decision](2026-11-10-test-source-separation.md). Markdown and repository runtime utilities remain delivered; pure test support remains repository-only. Callers import directly across responsibility directories. Shared Notes references remain available even without adopted records, so links must resolve without a capability-specific missing-link exemption, following the [shared-source decision](../architecture/2026-11-12-shared-assets-ownership.md).

Public command names, arguments, acceptance result locations and behavior remain unchanged. Source paths use responsibility directories without forwarding wrappers. Managed scope and type checking include the adoption directory, with separate acceptance execution. Documentation, bilingual pairing, lifecycle removal, clean-clone fixtures and source provenance use the same file ownership. The [full design](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_22-04-%E8%84%9A%E6%9C%AC%E8%81%8C%E8%B4%A3%E5%BD%92%E4%BD%8D%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_22-04-脚本职责归位设计.md") owns the migration mapping and execution requirements.

This decision partially supersedes [capability maintenance ownership](2026-09-21-capability-maintenance-ownership.md) only where operational checks and acceptance share a directory. Root inventory ownership, seed-only delivery, provenance and historical-preservation obligations remain active. The earlier record retains independent rationale and is not eligible for archival or consolidation. Other active Notes retain their decisions and reference current paths; frozen records and unrelated work remain unchanged.

## Related decision

The [document-foundation decision](../architecture/2026-11-11-document-foundation-refactor.md) defines shared foundation placement for runtime mechanisms. Repository-only maintenance/test ownership, direct calls, delivery and history protection remain governed by this decision.

## Alternatives considered

**Rename the whole directory to tests:** the real-repository checkers are directly callable maintenance tools, while acceptance constructs independent hosts and asserts outcomes. They need distinct homes.

**Rename shared to utils or common, or put repository files at the scripts root:** these choices still leave responsibility unclear. Reuse and file count do not determine ownership.

**Put host document policy in modules.json:** host checks need independent policies but do not receive the seed inventory. Shared Notes references make missing-link exemptions unnecessary; adding a generation or configuration-delivery mechanism would not improve that boundary.

**Create global test helpers:** the cleanup helper currently serves only i18n tests. Keeping it beside its consumers avoids an unnecessary shared layer.

## Consequences

Source-path callers must update, while public command entry points remain compatible. Responsibility directories identify code ownership and host delivery scope; cross-directory consumers import the owning implementation without another shared wrapper layer. Pairing follows current target paths. The [source-import closure decision](2026-11-09-source-import-closure.md) freezes provenance patches while preserving source identities and historical bytes.

Missed paths can break clean clones, module removal or delivery even when local imports compile, so complete host acceptance remains necessary. This refactor does not prove arbitrary external host compatibility.

## Verification

Active imports, commands and configuration use current paths. Moved files remain covered by type, ownership, documentation or relevant test checks. Isolated host acceptance checks complete tool delivery without seed-only dependencies; exit workflows verify retention of content, business behavior, attribution and history.

Direct and symlinked dependencies into both seed-only directories have negative coverage. Existing failure injection, read-only preflight, frozen-history protection and restoration cases continue to constrain the implementation. The [implementation record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fscript-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/script-layout/acceptance.md") owns executed results and limitations for documentation, type and tool checks, migration acceptance, Notes acceptance and complete adoption/lifecycle acceptance; filtered runs do not replace complete acceptance evidence.
