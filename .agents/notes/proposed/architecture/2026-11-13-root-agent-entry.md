# Agent Note: Append first root instructions without replacing host content

Status: proposed

English | [中文](2026-11-13-root-agent-entry.zh.md)

## Problem

Resource delivery leaves a manual root-instruction merge between installation and the first useful document check. Automatic rewriting of a shared instruction file could lose host policy, duplicate existing guidance or leave incomplete instructions after a failure.

## Proposal

The [design](../../../../docs/designs/2026-11-13-root-agent-entry.md) owns state classification, interaction, publication and acceptance. Let init create or append a bounded root entry by default, with explicit resource-only opt-out. Preserve original bytes, retain matching marked or complete manual entries, and require review for differences, ambiguous markers or root pairing obligations. Deliver resources before publishing a complete root file; retain actual partial results and give a concrete retry path that inspects potentially incomplete resource writes.

This proposal would refine only the manual-integration clause of the [user journey decision](../../implemented/architecture/2026-11-13-user-journey.md). It retains the [unified CLI](../../implemented/architecture/2026-11-09-unified-knowledge-cli.md) composition and [shared ownership](../../implemented/architecture/2026-11-12-shared-assets-ownership.md) protections. These records remain active and describe shipped behavior until implementation is authorized and validated; none qualifies for archival or deletion. Existing instruction files remain host-owned, including the bounded entry.

## Delivery

The first batch adds a read-only entry planner and historical-route recognition beside the snippet owner. It classifies exact marked/manual entries, keeps original bytes outside an append, and rejects ambiguous, paired or swallowed entries. CLI integration now defaults to bounded root integration, with an explicit resource-only opt-out. Locking, input rechecks, complete root publication and actual partial-failure reporting have focused recovery tests; final installed-host interruption acceptance remains pending.

## Alternatives considered

**Keep manual integration for every first adoption.** It retains a repetitive editing step despite the tool already generating the required snippet.

**Rewrite or semantically merge the complete instruction file.** It cannot preserve arbitrary host policies deterministically and makes review of unrelated content necessary.

**Automatically refresh an existing generated block using stored ownership hashes.** It adds state and replacement behavior beyond first integration; the first version can require review of any difference while retaining no adoption receipts.

## Acceptance criteria

Execute the design's UT, ST and real-package E2E cases before shipping runtime changes. Prove exact original-byte preservation, repeatability without duplicate instructions, accurate handling of old manual entries, paired-root protection, preflight failures without resource writes, complete old/new root publication, actual partial results and safe retry after interruption. Review concurrency and platform limits explicitly. Acceptance is recorded per delivered batch; unfinished CLI integration and recovery behavior remain proposed.

## Risks

Appending preserves text but cannot establish semantic compatibility or actual client reading. Legacy recognition is deliberately exact, so other layouts can need manual review. Resource-only opt-out defers root integration; it does not discharge pairing or host policy obligations. A local operation lock does not exclude arbitrary editors, and interrupted operations require inspection. Atomic publication and permission preservation need actual target-platform acceptance; whole-operation rollback and power-loss durability are outside this proposal.
