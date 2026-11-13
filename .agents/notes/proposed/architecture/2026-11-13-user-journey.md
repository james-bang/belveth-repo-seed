# Agent Note: Task-oriented adoption and copy upgrades

Status: proposed

English | [中文](2026-11-13-user-journey.zh.md)

## Problem

A new maintainer can follow the docs-first README or the CLI's full-combination hint and enter different workflows. Preserved local resource copies also retain instructions projected for their original capability selection, so enabling a capability can leave adopted guidance incomplete.

## Proposal

The [product design](../../../../docs/designs/2026-11-13-user-journey.md) owns interaction details and acceptance. Use existing checks for first-use selection, derive actionable handoff from that selection, and add a read-only comparison against the currently installed package projection.

This proposes changing unconfigured init defaults. The [unified CLI decision](../../implemented/architecture/2026-11-09-unified-knowledge-cli.md) continues to own the fixed composition and existing configuration behavior. The [shared ownership](../../implemented/architecture/2026-11-12-shared-assets-ownership.md) and [Skill alignment](../../implemented/architecture/2026-11-12-shared-skill-parity.md) decisions continue to own host customization and data protection. Update affected current facts when implementing an approved proposal.

## Delivery

The first implementation batch makes fresh init default to docs, with docs and Wiki selected by the Pack flag and explicit --checks for other combinations. Existing configuration remains authoritative. Missing-config diagnostics identify a configured ancestor without changing the target; implicit nested initialization stops before writes. Argument-free help exits successfully.

The second batch adds capability-specific root instruction snippets and ordered follow-up tasks to text and JSON init results. Dry-run distinguishes planned resources; failure output retains actual created paths. Lint reports executed checks. Root instructions remain a manual merge, and delivery does not claim Agent discovery or content review.

The third batch compares selected static resources with the current package projection through resources diff. It reuses material projection, link adaptation and pairing hashes; Wiki comparison selects .belveth and OKF without initializing Notes state. Confined read-only aliases are permitted while init retains its write restrictions. Results preserve custom inputs and completed comparisons on read failure; differences are review work and do not change the successful exit code.

## Alternatives considered

**Teach the complete manual recipe alone.** It preserves existing behavior but leaves the contradictory starting hint and temporary-host comparison burden. **Replace adopted files during init.** This loses untracked customization and confuses package defaults with host content. **Track every adoption base and perform automatic three-way upgrades.** This requires new persistent ownership, migration and conflict semantics; current projected-byte comparison supports reviewed updates with less state.

## Acceptance criteria

Execute the design's four batches against real installations and independent user tasks. Prove selection consistency, actionable handoff and read-only differences, including capability expansion and local customization.

## Risks

A two-way difference cannot attribute a change to the package or host. Starter content and frozen records must stay outside upgrade replacement. Adoption success requires observing the Agent's use of the instructions. This record authorizes no implementation or publication.
