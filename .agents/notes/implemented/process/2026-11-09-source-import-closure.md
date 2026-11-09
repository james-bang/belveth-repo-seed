# Agent Note: Close ongoing source-import maintenance

Status: implemented

English | [中文](2026-11-09-source-import-closure.zh.md)

## Problem

Ordinary CLI edits require a second representation of the same change in target hashes, adaptation patches and a migration log. This couples current development to a completed import. Historical originals and attribution still need preservation, and dropping their checks with the target-hash obligation would erase a useful safeguard.

## Decision

DSH and CLI/OpenKnowledge source-import maintenance is closed at repository commit `75d41bdd9ea96f52df44b0ffdcf201880cb503a4`. The [ledger](../../../../migration/files.json), [adaptation log](../../../../migration/changes.md), source originals and patches retain their bytes from that cutoff. The existing files and historicalFiles lists both describe recorded imports; historical target paths and hashes do not constrain current implementation. Git, active Notes and tests maintain later changes.

[Evidence verification](../../../../scripts/maintenance/README.md#history) compares retained originals, patches and registered references with their recorded hashes. It fails for missing or changed evidence without refreshing it. Joint changes to the ledger and its inputs remain a Git diff and review responsibility. Current source evolution needs no provenance refresh. Source licenses, NOTICE and attribution remain delivered obligations.

The ordinary documentation aggregate checks current documents and delivered resources. The complete self-check separately runs evidence verification, preserving CI coverage through its existing full-check entry. Maintenance code lives under scripts/maintenance; migration retains historical designs and topic-grouped evidence. Current project documentation and product designs remain under docs.

A deliberate new upstream import records its source version, license, adapted scope and actual acceptance under a separately identified topic. It does not reopen or rewrite the frozen ledger. This policy closes routine bookkeeping, not the ability to import future changes or the duty to attribute them.

This partially supersedes provenance-maintenance clauses in the [Legacy package](../architecture/2026-09-23-legacy-package.md), [maintenance ownership](2026-09-21-capability-maintenance-ownership.md), [migration organization](2026-09-17-migration-material-organization.md), [script responsibility](2026-09-22-script-responsibility-layout.md) and [test layout](2026-11-09-test-and-maintenance-layout.md) decisions. Their independent-installation, host ownership, safe-withdrawal, topic-grouping, direct-import and history-preservation rationale still guides changes. They remain active; no Note qualifies for archival or deletion. The [project documentation decision](2026-11-09-project-documentation-ownership.md) retains its separate ownership and input-selection rationale.

## Alternatives considered

**Keep refreshing exact patches and target hashes:** retains source-to-current-code comparison, but duplicates Git and makes normal development maintain a completed import process without an ongoing upstream-synchronization requirement.

**Delete the ledger, originals, patches or evidence check:** reduces files but loses attribution detail and detection of accidental historical damage. Freeze and verify the retained inputs instead.

**Keep current-target verification behind a separate command:** removes the daily invocation but keeps a maintenance contract that each later source edit would invalidate. Historical target hashes remain observations rather than current-code requirements.

## Consequences

Current changes have one implementation history. The project gives up continuously regenerated upstream-to-current patches; comparisons use the fixed source snapshot and Git history when needed. Hash verification proves recorded-byte consistency, not license compliance, semantic fidelity or resistance to coordinated ledger edits. [The execution record](../../../../migration/records/source-import-closure/acceptance.md) owns PDCA, independent review and validation limits. Frozen Notes retain their dedicated protection.
