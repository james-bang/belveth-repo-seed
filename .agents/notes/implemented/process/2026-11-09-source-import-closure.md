---
type: Decision
title: "Close ongoing source-import maintenance"
decision_status: implemented
---

English | [中文](2026-11-09-source-import-closure.zh.md)

The [evidence retirement decision](2026-11-10-migration-evidence-retirement.md) owns current Git-only storage and retirement of the working-tree evidence checker. This record retains the source cutoff, end of target-hash bookkeeping and attribution obligations.

## Problem

Ordinary CLI edits require a second representation of the same change in target hashes, adaptation patches and a migration log. This couples current development to a completed import. Historical originals and attribution still need preservation, and dropping their checks with the target-hash obligation would erase a useful safeguard.

## Decision

DSH and CLI/OpenKnowledge source-import maintenance is closed at repository commit `75d41bdd9ea96f52df44b0ffdcf201880cb503a4`. At closure, the [ledger](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Ffiles.json#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/files.json"), [adaptation log](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fchanges.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/changes.md"), source originals and patches were frozen at that cutoff; their original bytes are retained in the [Git archive](../../../../docs/records/source-import/README.md#archive). The existing files and historicalFiles lists both describe recorded imports; historical target paths and hashes do not constrain current implementation. Git, active Notes and tests maintain later changes.

Closure established hash verification of working-tree originals, patches and registered references, rejecting missing or changed bytes without refreshing them. The retirement decision replaces that working-tree storage and check with pinned Git access. Joint changes to the ledger and its inputs remain a Git diff and review responsibility. Current source evolution needs no provenance refresh. Source licenses, NOTICE and attribution remain delivered obligations.

The ordinary documentation aggregate checks current documents and delivered resources. The complete self-check retains resource and Notes checks; historical evidence is read through the Git archive. Maintenance code lives under scripts/maintenance. The [source-history decision](2026-11-10-source-import-documentation-home.md) owns the documentation entrance under docs/records/source-import and Git-only retention of ledgers and completed designs. Current project documentation belongs under docs. Design proposals and decision rationale follow the [project documentation decision](2026-11-09-project-documentation-ownership.md).

Local upstream reference checkouts live under root externals, ignored by the parent Git repository and excluded from this project's bilingual scope. They retain their own Git history and source notices. These working references do not change the adopted implementation or replace the pinned import evidence.

A deliberate new upstream import records its source version, license, adapted scope and actual acceptance under a separately identified topic. It does not reopen or rewrite the frozen ledger. This policy closes routine bookkeeping, not the ability to import future changes or the duty to attribute them.

This partially supersedes provenance-maintenance clauses in the [Legacy package](../architecture/2026-09-23-legacy-package.md), [maintenance ownership](2026-09-21-capability-maintenance-ownership.md), [migration organization](2026-09-17-migration-material-organization.md), [script responsibility](2026-09-22-script-responsibility-layout.md) and [test layout](2026-11-09-test-and-maintenance-layout.md) decisions. Their independent-installation, host ownership, safe-withdrawal, topic-grouping, direct-import and history-preservation rationale still guides changes. They remain active; no Note qualifies for archival or deletion. The [project documentation decision](2026-11-09-project-documentation-ownership.md) retains its separate ownership and input-selection rationale.

## Alternatives considered

**Keep refreshing exact patches and target hashes:** retains source-to-current-code comparison, but duplicates Git and makes normal development maintain a completed import process without an ongoing upstream-synchronization requirement.

**Delete the ledger, originals, patches or evidence check:** reduces files but loses attribution detail and detection of accidental historical damage. Freeze and verify the retained inputs instead.

**Keep current-target verification behind a separate command:** removes the daily invocation but keeps a maintenance contract that each later source edit would invalidate. Historical target hashes remain observations rather than current-code requirements.

## Consequences

Current changes have one implementation history. The project gives up continuously regenerated upstream-to-current patches; comparisons use the fixed source snapshot and Git history when needed. Hash verification proves recorded-byte consistency, not license compliance, semantic fidelity or resistance to coordinated ledger edits. [The execution record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fsource-import-closure%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/source-import-closure/acceptance.md") owns PDCA, independent review and validation limits. Frozen Notes retain their dedicated protection.
