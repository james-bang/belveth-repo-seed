---
description: "Evidence for task-oriented first adoption, initialization handoff and reviewed resource-copy upgrades."
---

# User journey acceptance

English | [中文](acceptance.zh.md)

## Scope and status

Date: 2026-11-13. The approved design is retained at `298ccb6a6ca9cd7e536fa589e552631f472a12b2:docs/designs/2026-11-13-user-journey.md`. Implementation commits are `4236ff1` (first entry), `71b9980` (handoff) and `b42e744` (read-only comparison). The final batch retains acceptance and current decisions; it adds an upgrade-reading clarification without changing runtime code. The [current decision](../../../.agents/notes/implemented/architecture/2026-11-13-user-journey.md) owns the rationale; the [CLI guide](../../../README.md) owns operations.

The clean runtime baseline `b42e744258eba7b5c2518c239409d947c6f24a22` passes all eight unfiltered checks. [Structured results](2026-11-13-checks.json) and [original check evidence](2026-11-13-check-evidence.tar.gz) retain the source identity, exit results and underlying reports. [Operator evidence](2026-11-13-operator-evidence.tar.gz) retains the preparation, tarball hashes, reports, 54 command records with matching logs, original failures, clarified timing and selected final host files. Final documentation is checked separately after closing this record.

## Plan

A first-time adopter must be able to install, initialize only the chosen capabilities, merge root instructions and repair a real document finding. Wiki work must follow actual source and authorized scope. A host upgrade must show capability projection changes and missing resources, retain customization after review, and preserve content and history ownership. Successful delivery, mechanical checks and content review remain separate results.

## Do

First init selects docs, the Pack selects docs and Wiki, and explicit checks select other combinations. Existing configuration remains authoritative. Ancestor diagnostics keep the target explicit. Handoff provides selected instruction snippets and ordered tasks. Resource comparison reuses projected bytes and adapted sidecars, selects static Wiki rules, and does not initialize real Notes state or replace host files.

An independent Agent read the shipped Chinese README and adopted host materials, then interleaved three tasks on real tarball installations. The old host used `4236ff1`; the new package used `b42e744`. Both artifacts declare prerelease version 0.1.0; their exact identities are the retained revisions and tarball hashes, not different release numbers. The operator did not consult this repository's source, design or tests.

## Check

Environment: Linux, Node.js v24.15.0, pnpm 11.7.0. The full run starts at 02:48:46 UTC and finishes at 03:01:03 UTC.

| Validation | Observed result |
|---|---|
| build, documentation and types | Exit 0 for each |
| Tool tests | 210 Node tests and 275 domain tests; zero failures and skips |
| Workspace, Notes, adoption and package | Exit 0 for each; both Notes language workflows; 12 adoption hosts and 66 lifecycle results; 90 installed-package command results |
| Docs first adoption | Actual bad link at README.md:3 found, repaired and aggregate passed; no Git, Wiki, Notes or i18n introduced |
| Wiki generation | Authorized internal/tour overview, architecture and flow completed; navigation and source reviewed; Python entry prints 24; final lint and actual source-commit marker agree |
| Existing-copy upgrade | 11 missing resources created and nine projection differences reviewed; guide pair confirmed and checked; final resource result is 33 same, zero missing and one intentional customization difference |
| Preservation | Upgrade README bytes, root instruction prefix and Skill customization suffix equal their original host bytes; Wiki business source unchanged; [protected repository files](2026-11-13-preservation.json) match the task baseline |

The operator reported zero product help requests, one environment help request and one normal Wiki scope/page-list confirmation. Task intervals are 150.7 seconds for docs, 258.9 for Wiki and 224.5 for upgrade. These overlap in one Agent session, start at each host's first read, include interleaved work and waits, and exclude shared discovery and final report assembly. They are neither human completion times nor additive labor measurements; no time target is inferred.

The first-useful-result definitions are selected after the trial, separately from completion intervals. [Derived timing](2026-11-13-first-results.json) points to the original command records. The same overlap and waiting limitations apply.

| Task | First useful result | Seconds from host first read |
|---|---|---|
| Docs | Located actionable bad-link diagnostic | 117.1 |
| Wiki | First successful lint of complete content, before final markers | 234.4 |
| Upgrade | First comparison of the newly selected capability projection, before init | 44.6 |

## Act

Independent review of the first batch caught an inaccessible-ancestor false negative, missing English location guidance and a package fixture that precreated configuration. Those were corrected before commit. The second batch review passed its selected-capability handoff and partial-failure checks. Third-batch review additionally verified 43 patch round trips and the final path-selection correction.

The operator misselected diff hunks and temporarily removed a host policy; Git review detected the deletion, and restoration from the host HEAD preserved the exact original suffix. Final preservation is verified; the entire editing process was not lossless. The CLI made no replacement. The upgrade guide now explicitly states that displayed differences include customizations and require selecting individual changes.

Final evidence review identified a misleading confirmedAt field in a supplementary scope record: it is the time the record was written after initial pages, not authorization receipt. The original record remains unchanged. A separate actual confirmation message and the operator's execution order establish authorization before page writes; no exact receipt time was invented. The revised report retains both versions. Final Fresh Review checks this account, the current decision and documentation validation before the scoped commit. No push or publication is included.

## Verification limits

This is one independent Agent trial on three small prepared hosts, not a human usability study. Mermaid source was checked against program behavior but not rendered. The guide pair received Agent semantic review, not human translation review. The monolingual stock-document fixture has no business implementation to validate. Windows, other Agent clients and remote CI were not exercised. Initial cache, proxy and child-process restrictions caused retained failures; a private offline cache and an authorized execution retry resolved them. Normal scope confirmation and environment help are separate from product discovery.
