# Agent Note: Shared assets and host ownership

Status: proposed

English | [中文](2026-11-12-shared-assets-ownership.zh.md)

## Problem

Shared rules are manually maintained in both packaged assets and adopted root copies. Directory grouping also mixes Notes guidance with initial host state. A whole-root alias would combine default configuration and distributable rules with actual project decisions and sealed history.

## Proposal

Follow the [approved design](../../../../docs/designs/2026-11-12-shared-assets-ownership.md): flatten assets, move Notes guidance into references/notes and alias only root references and Skills. Keep project configuration and actual Notes real. Restrict symlink support to confined read-only inputs and canonical source navigation; keep writes strict.

This refines the adopted-copy mechanism in the [package decision](../../implemented/architecture/2026-09-23-legacy-package.md) and shared input location in the [i18n decision](../../implemented/architecture/2026-11-11-i18n-resource-ownership.md). Their package independence, host ownership, explicit scope, lifecycle and recovery contracts remain active; neither record is fully superseded or eligible for deletion by this proposal.

## Alternatives considered

**Whole-root symlink:** mixes host configuration and actual records with shipped defaults. **Generated tracked shared copies:** needs synchronization despite this repository already owning the editable package tree. **Moving records into assets:** ships project evidence to unrelated hosts. Directory aliases for shared material keep the actual record boundary explicit.

## Acceptance criteria

Execute batches 0–3 with independent Fresh Review and scoped commits. Preserve protected files and snapshot refs; check real installed copies, shared aliases, clone recovery and rejection of invalid reads/writes. Final tool and documentation checks must pass without narrowing lifecycle or bilingual coverage.

## Verification

Batch 1 flattened the assets tree and preserved all 63 installed resource paths and bytes against the pre-task source. Documentation, type checks, 155 Node tests, 273 domain tests and actual package acceptance passed with no skips; independent review findings about fixture paths and stale ownership prose were resolved.

Batch 2 moved shared Notes guidance, reduced host entries and rejected initialization over missing current or committed archive state. Documentation, types, 158 Node tests, 273 domain tests, both Notes language workflows and full adoption acceptance passed. All 12 adoption and 66 lifecycle identities match the baseline. Review corrected archived-link depth, host migration scope and navigation to actual decisions; no frozen files changed.

## Risks

Relative links resolve differently at source and host paths. Read-only alias support must not permit writes or external reads. Existing adopted customizations require semantic comparison before replacement. Filesystem checks do not establish actual Agent compliance; platform evidence is limited to the exercised environment.
