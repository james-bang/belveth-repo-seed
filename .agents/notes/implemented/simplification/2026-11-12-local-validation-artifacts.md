---
type: Decision
title: "Local validation artifacts"
decision_status: implemented
---

English | [中文](2026-11-12-local-validation-artifacts.zh.md)

## Problem

Acceptance scripts create packages, materials and hosts in separately owned temporary directories. Packaging and material setup can fail before the reporting boundary. Adoption command records duplicate stdout and stderr in a combined output field. Local task backups and checkout copies accumulate alongside current reports.

## Decision

[Acceptance](../../../../CONTRIBUTING.md#test-ownership) owns test-only reporting. Each suite owns one temporary directory containing its package, material copies and hosts. Setup runs within its reporting boundary. Successful runs remove that directory, while failures preserve it and report its location. Report publication uses a complete temporary file and atomic replacement.

Reports retain start/completion times, the source commit, dirty worktree state and actual coverage. A fixed filename represents its last completed run. Commit and dirty status describe provenance without identifying every uncommitted byte. The total runner computes its own result from its subprocesses, continues after failed checks and reports skipped or missing tool summaries as uncovered. Adoption stores stdout and stderr once while preserving separate-stream assertions, expected failures, scenario identities, negative controls and lifecycle state evidence.

Routine output belongs to ignored .artifacts files. Task working copies are temporary. Lasting verification conclusions belong with their decision or PR, identifying the source revision, commands, results and coverage limits. The [documentation-taxonomy decision](../process/2026-12-09-project-documentation-taxonomy.md) owns removal of the report archive. Actual Notes, seals, licenses, confirmed blobs and snapshot refs retain their owners.

This refines the local-output handling in [migration organization](../process/2026-09-17-migration-material-organization.md) and [test ownership](../testing/2026-11-10-test-maintenance-scope.md). Their historical preservation, domain boundaries and test obligations remain active. Neither record is fully superseded.

## Alternatives considered

**Keep a complete checkout for every review.** It retains a recoverable local state but duplicates committed source and dependencies beyond the selected evidence.

**Erase reports on success.** It saves storage but removes the observable results used to assess coverage and failures.

**Combine every command stream.** It removes useful distinctions required by business-command rejection tests.

## Consequences

Temporary resources have one cleanup owner and initialization failures retain evidence. Reports shrink by removing duplicate output, while the existing eight checks and domain-specific assertions continue to establish coverage. Interrupted processes can leave temporary directories. Older reports retain their own execution identity and scope.

The engineering record (`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/local-validation/acceptance.md'`) owns the selected historical evidence, cleanup manifest and executed verification.
