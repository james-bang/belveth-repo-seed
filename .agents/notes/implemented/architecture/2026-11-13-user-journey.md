---
type: Decision
title: "Task-oriented adoption and copy upgrades"
decision_status: implemented
---

English | [中文](2026-11-13-user-journey.zh.md)

## Problem

A docs-first adopter needs the README, command hints and actual initialization defaults to lead to the same result. Preserved local resource copies retain the instructions projected for their original capability selection, so enabling a capability can leave guidance incomplete. File delivery alone cannot establish Agent discovery or content quality.

## Decision

The [portable adoption decision](2026-12-09-portable-adoption.md) updates the default selection and link targets for newer builds. The installation paths and first-use defaults below describe 0.1.0.

The README installs a maintainer-provided tarball as a host-local development dependency. Delivered source links resolve through `node_modules/@belveth/repo-seed` in the host, and its lockfile records the dependency tree for repeated installation.

The [README](../../../../README.md) gives the first installation. The installed [guide](../../../../docs/user/README.md) includes a reproducible first-use example, configuration and operations.

Fresh init selects docs; the codebase-wiki Pack selects docs and Wiki, and --checks explicitly selects other combinations. Configuration files require an explicit `checks` list. Init preserves valid configuration bytes. When Docs is selected, init validates the effective scan scope and the budget map before delivery. Conflicting flags fail before writes. The invocation directory remains the target; ancestor configuration provides diagnostics and prevents accidental implicit nested initialization. An explicit --project target permits an independent nested project. Argument-free help exits 0.

Initialization returns selected root instruction snippets and ordered follow-up tasks in text and JSON, with preview, actual created files and incomplete delivery distinguished. Init creates or appends a bounded root entry while preserving host bytes. Matching entries remain unchanged; differences require review, and --no-agent-entry retains manual integration. Wiki uses its Pack entrance and actual content root; Notes retains Git and trusted-baseline preconditions; i18n retains explicit scope and review before confirmation. The extended translation Skill remains explicit-only. Lint reports actual executed checks without claiming factual or semantic review.

Resources diff compares selected static copies with the current package projection, reusing capability sections, link adaptation and sidecar hashes. Wiki compares its authoring references. Wiki and Notes share the same OKF reference. Configuration, root/Notes instructions, authored knowledge, actual Notes, archives and Git data are outside replacement comparison. Custom alternative translation inputs are identified without being replaced. Confined read aliases are accepted; external and dangling links fail; initialization keeps its original write restrictions. Successful comparisons exit 0 even with differences; failures exit 2 with completed results retained.

This decision refines first-use defaults in the [unified CLI decision](2026-11-09-unified-knowledge-cli.md), extends read-only comparison under [shared ownership](2026-11-12-shared-assets-ownership.md), and supplies a reviewed refresh route for [Skill alignment](2026-11-12-shared-skill-parity.md). Their fixed composition, host ownership, semantic methods and history protections remain active; none is fully superseded or archived. The approved design remains in Git at `298ccb6:docs/designs/2026-11-13-user-journey.md`.

The [root integration decision](2026-11-13-root-agent-entry.md) owns automatic first integration, preservation and explicit recovery. It supersedes the manual-only first-root handoff; this record retains resource-copy upgrades, other handoff tasks and history protections.

## Alternatives considered

**Use a temporary `npx` run for adoption.** It serves CLI help from the npm cache. Adopted documents need the package under the host's `node_modules` to resolve their source links.

**Teach the complete manual recipe alone.** It leaves contradictory first-use guidance and requires a temporary host for comparison. **Replace adopted files during init.** It loses untracked customization and confuses package defaults with host content. **Track every adoption base and perform automatic three-way upgrades.** It adds persistent ownership, migration and conflict semantics; current projected-byte comparison supports reviewed updates with less state.

## Verification

The acceptance record (`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/user-journey/acceptance.md'`) retains the clean runtime revision, all eight successful checks and an independent Agent's three actual installed-host tasks. Docs-first repair, a source-grounded tour Wiki, and capability expansion with a customized Skill pass final checks. Evidence distinguishes first failures and retries, a temporary operator deletion restored from HEAD, final byte preservation, post-hoc first-result timings, normal scope confirmation and environment assistance.

## Consequences

Existing configuration and original JSON fields remain usable; default init text becomes a summary and adds guidance to JSON. Copies remain host-owned. A two-way difference cannot attribute changes to a host or package, identify files removed from old packages or safely apply every hunk. Review changes individually and retain customization; no adoption receipts, automatic merge or deletion are introduced. Delivery, deterministic lint, actual Agent use and content review provide different evidence. One Agent trial does not establish human usability, cross-client behavior, rendered diagrams or human translation approval.
