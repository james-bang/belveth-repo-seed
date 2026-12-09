---
type: Decision
title: "Append first root instructions without replacing host content"
decision_status: implemented
---

English | [中文](2026-11-13-root-agent-entry.zh.md)

## Problem

Resource delivery leaves a manual root-instruction merge between installation and the first useful document check. Automatic rewriting of a shared instruction file could lose host policy, duplicate existing guidance or leave incomplete instructions after a failure.

## Decision

Init creates or appends one bounded root AGENTS.md entry by default, using the selected-capability snippet owner. Preserve every original byte, including BOM and mixed line endings. Matching marked or complete manual entries stay unchanged; differing or ambiguous entries require review. Preview is read-only. Explicit --no-agent-entry bypasses root inspection and retains manual handoff, without bypassing resource validation.

This repository keeps the marked entry generated for its configured checks and maintains its own policies outside the block. The [resource check](../../../../scripts/maintenance/verify-resources.ts) validates the entry through the same planner as init.

The [init template decision](2026-12-08-init-guidance-templates.md) owns the source and rendering of module guidance and the common introduction.

Root pairing obligations block mutation, including retained AGENTS.zh.md or AGENTS.i18n.yaml companions and active configured scope. Matching entries need no mutation. No automatic translation, confirmation, capability adoption or semantic conflict resolution follows from appending text. Existing instructions and the appended entry remain host-owned.

Validate the whole resource plan before writes. Cooperating root-integration processes use an exclusively created local lock, with configuration/root rechecks and ownership-limited cleanup. Create missing resources before publishing a complete root through a unique temporary file; preserve existing mode and never replace a newly appeared file when the root was absent. Report actual publication, including written true when later cleanup fails. Locks do not exclude arbitrary editors; an exclusive editing window is required, and input rechecks do not establish filesystem compare-and-swap or power-loss durability.

Resources retain their preservation-only direct writer: interruption can leave incomplete configuration or static files. Recovery first inspects configuration and intended selection, then compares resources, repairs only verified incomplete output, and removes only identified abandoned operation artifacts after confirming no init is running. Retry preserves matching root bytes; it neither rolls back resources nor treats a leftover lock or temporary file as authority.

This partially supersedes manual-only first integration in the [user journey](2026-11-13-user-journey.md), [unified CLI](2026-11-09-unified-knowledge-cli.md), [root collaboration entry](2026-11-10-root-collaboration-entry.md) and [collaboration configuration](2026-11-10-agent-collaboration-config.md) decisions. Their composition, configuration, navigation, resource-upgrade and history rationale remains active; no whole record qualifies for consolidation or archival. [Shared ownership](2026-11-12-shared-assets-ownership.md) still governs adopted copies. Completed design details remain in Git at `8b4a130:docs/designs/2026-11-13-root-agent-entry.md`; the approved starting design is at fc64ced.

## Alternatives considered

**Keep manual integration for every first adoption.** It retains a repetitive editing step despite the tool already generating the required snippet.

**Rewrite or semantically merge the complete instruction file.** It cannot preserve arbitrary host policies deterministically and makes review of unrelated content necessary.

**Automatically refresh an existing generated block using stored ownership hashes.** It adds state and replacement behavior beyond first integration; requiring review of differences needs no adoption receipts.

## Verification

The acceptance record (`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/root-agent-entry/acceptance.md'`) retains the three PDCA batches, independent review corrections, all eight unfiltered checks, real installed-package interruption and recovery, and one independent Agent's first document repair. Evidence separates root publication from partial resource writes, configured checks from actual Agent reading, and final preservation from cross-client or human usability claims.

## Consequences

Default init can create or append root instructions on an existing host. It cannot replace an existing block, automatically upgrade its meaning, resolve policy conflicts or prove that a client reads it. Capability, content-root or snippet changes can therefore require manual review. Root integration comparison belongs to init --dry-run; resources diff remains limited to selected static resources. No ownership registry, forced update, automatic stale-lock removal or bulk temporary-file cleanup is added. Linux acceptance does not establish other-platform behavior.
