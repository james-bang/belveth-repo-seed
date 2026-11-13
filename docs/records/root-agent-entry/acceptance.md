---
description: "Executed evidence for preserved root instruction integration, interruption recovery and first document repair."
---

# Root instruction integration acceptance

English | [中文](acceptance.zh.md)

## Scope and status

Date: 2026-11-13. The approved starting design is retained at `fc64ced:docs/designs/2026-11-13-root-agent-entry.md`; its delivered planning details remain at 8b4a130. Batch one is c36d987 (read-only planning); batch two is 8b4a130 (CLI integration and publication). The final batch adds installed-package interruption acceptance and records the completed decision without changing runtime code. The [decision](../../../.agents/notes/implemented/architecture/2026-11-13-root-agent-entry.md) owns rationale; the [CLI guide](../../../README.md#root-instructions) owns operations.

All eight unfiltered checks pass on runtime revision `8b4a1308832e544b307efcbf638a4eadb819fa6a`, with two uncommitted test files. [Structured full-run results](2026-11-13-checks.json) and [original check evidence](2026-11-13-check-evidence.tar.gz) retain the identity, outputs and underlying reports. Independent review then strengthened assertions in the same package test; that final package run and lint both pass, with runtime and tarball bytes unchanged. The archive distinguishes the full-run reports from the later final package report, retains both test-source variants, and records the final test-source hashes. The earlier source snapshot was reconstructed by reversing exactly the later assertion patch; it was not captured at run start. Final documentation also passes [separate validation](2026-11-13-final-docs.log): 61 pairs and 223 files, including resource-delivery verification.

## Plan

An existing host must preview and append selected root instructions while retaining every original byte and permission. Matching marked or complete manual entries must remain unchanged on repeat; differences and active pairing must require review before resources are written. Explicit resource-only adoption must remain possible. Failed or interrupted writes must report or expose their actual state, preserve a complete old or new root, and permit inspected recovery without deleting unrelated artifacts or assuming resource completeness.

## Do

The planner classifies live Markdown entries independently of examples and supplies either a preserved result, a bounded append or a review difference. CLI integration reuses the selected snippet owner, validates resources, obtains an operation-owned lock, rechecks inputs, delivers resources and publishes a complete root. A missing root uses exclusive publication; an existing root retains its mode. Skip avoids root inspection and retains manual guidance. Resource counts and root written state remain separate.

The final package test runs the actual installed CLI with a test-only filesystem preload; no product test hook is added. Five separate hosts receive SIGKILL during partial configuration writing, partial rule writing, partial root temporary-file writing, existing-root publication and missing-root publication. Tests verify exact five-byte partial outputs, complete root boundaries and original prefix, abandoned-lock refusal, inspected repair, preview, retry and byte-identical repeat. A preexisting temporary file with a valid UUID is retained; only a uniquely identified new operation temporary file with verified bytes is removed.

A fresh Agent first read only the installed host's AGENTS.md, followed its documentation links and selected method, found an actual README bad link, repaired only that link and reran lint. The [Agent evidence](2026-11-13-agent-evidence.tar.gz) retains preparation and tarball identity, raw reading/command records, selected host files, preservation checks and independent supplementary recovery probes. Initial reads and first lint were replayed into the retained transcript before the repair; the original observations agreed, but the persisted transcript is not a record of every original first tool call.

## Check

Environment: Linux, Node.js v24.15.0, pnpm 11.7.0. The complete run starts at 07:36:44 UTC and finishes at 07:49:11 UTC (15:36:44–15:49:11 Asia/Shanghai). Final strengthened package acceptance runs at 07:52:17–07:52:46 UTC. A successful suite includes expected nonzero diagnostic exits and five intentional SIGKILL results; it does not mean every child command exited zero.

| Validation | Observed result |
|---|---|
| Full build, documentation and types | Each exits 0; documentation checks 61 pairs and 223 files |
| Tool regressions | 238 Node tests and 275 domain tests; zero failures and skips |
| Workspace and Notes | 117 workspace command results; 88 bilingual and 72 English-only Notes results; each suite exits 0 |
| Adoption | All 12 requested hosts exercised, with 66 lifecycle results; suite exits 0 |
| Installed package | Full-run and final strengthened reports each retain 117 results, including five intentional SIGKILL events; both suites exit 0 |
| Independent recovery | Five interruption phases, 33 actual commands; root prefix/repeat and valid-UUID foreign temporary file preserved, recovered resources all match |
| Independent compatibility | Eight extra commands cover paired-root refusal, explicit resource-only repeat and a complete matching manual entry; final probes pass |
| Agent document repair | README.md:3 bad-link diagnostic exits 1; corrected link passes lint, 25 files checked; no Git or unselected capability introduced |
| Preservation | Original BOM/CRLF root prefix and mode 0640 preserved; entire root unchanged during the Agent repair; [protected repository files](2026-11-13-preservation.json) match the approved starting commit |

The preserved root hash during the Agent repair is `95d0901e8fafc3130e96b34b9de8e51891dbd4a1a382e4bfdf4f1f051e8bf369`. This is a final byte comparison, not a claim that every future editing process is lossless.

## Act

First-batch Fresh Review identified malformed URI handling, Markdown reference-definition priority and example scope, ambiguous-entry diff presentation, and a proposed-record status contradiction. Those were corrected before c36d987. Second-batch review independently exercised publication and cleanup failures, external input changes and actual result reporting. Real full-capability installation exposed two adjacent hard-wrapped Wiki snippet lines; the source snippet was corrected and an installed-root lint regression added before 8b4a130.

Final Fresh Review required stronger evidence before deleting interrupted output: compare the exact partial bytes, restrict resource comparison to the failed path, preserve a foreign temporary file with a valid UUID, and remove only this operation's identified artifact. The strengthened package test and independent probes pass. An extra reviewer script initially treated a guidance object as text; its original error is retained separately from the successful retry and is not classified as a product failure. An environment-restricted Git scope probe is likewise distinct from runtime checks. Earlier failing tool/package logs and successful retries remain in the check archive.

The root proposal becomes an implemented Note with attachments moved together. The four partially superseded active decisions retain their independent rationale and updated root facts; their historical verification remains unchanged. Completed design files leave the current tree and remain readable at the pinned revisions. [Final Fresh Review](2026-11-13-fresh-review.json) confirms the record, lifecycle, evidence identity and documentation, with no remaining blockers for the scoped commit. No push is included.

## Verification limits

One prepared-host Agent trial, explicitly instructed to start at the root entry, demonstrates a concrete reading and repair path. It is not a human usability study or proof that every client automatically loads AGENTS.md or discovers Skills. No human translation review, remote CI, Windows or other platform acceptance is claimed.

The lock serializes cooperating init processes only. Input rechecks and complete root publication do not establish safety against arbitrary concurrent editors, a transaction for all resources, fsync or power-loss durability. Ordinary resources and configuration can remain partial after interruption; preserve-on-repeat does not prove their validity. Root text preservation does not resolve host-policy semantics or automatically refresh adopted blocks. The formal evidence distinguishes those boundaries from the observed Linux success.
