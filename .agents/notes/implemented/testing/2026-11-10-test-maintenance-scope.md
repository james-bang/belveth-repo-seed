---
type: Decision
title: "Test maintenance scope"
decision_status: implemented
---

English | [中文](2026-11-10-test-maintenance-scope.zh.md)

Local report and temporary-directory ownership follows the [validation artifacts decision](../simplification/2026-11-12-local-validation-artifacts.md).

## Problem

Repeated equivalent fixtures and shared negative controls increase maintenance and subprocess work without adding an independently varied input. Tests also keep a configuration wrapper and a legacy command adapter alive even though users run different entries. Reducing this repetition must retain delivery combinations, diagnostic details and history-sensitive protections.

## Decision

[Configuration tests](../../../../modules/wiki/tests/markdownlint/markdown-config.test.ts) call the native resolver used by Wiki lint. The test-only discovery wrapper is removed. Identical malformed-JSON and missing-inheritance fixtures share cases while retaining result, problem-count and parser or filesystem-detail assertions.

Configuration checks read only .agents/repo-seed-config.yml. Unmerged current configuration still fails staged pairing checks, with worktree and index read separately; ordinary clones recover committed confirmation history. Old-layout rejection and relocation exercises retire with prerelease cleanup.

[Adoption acceptance](../../../../tests/acceptance/adoption/acceptance.ts) keeps all declared new/existing delivery combinations and their resource, scope, host-preservation and successful aggregate assertions. Common link, wrapping, budget and disabled-link-checker controls run in the new/existing public and full hosts. Common pairing-drift and disabled-pairing-checker controls run in the new/existing full hosts. Per-module scope negatives, archive controls and selected content, Notes and i18n lifecycle scenarios retain their own coverage.

Acceptance uses the actual installed public CLI instead of registering old per-check npm scripts or importing installed TypeScript files. Read-only archive validation remains `lint`; sealing uses `notes seal` with an explicit trusted base. Negative controls disable the installed bundle or remove the relevant configured check, then restore the declaration and require its specific public JSON diagnostic. The delivered-source inventory still protects source delivery without testing whether the bundle imports TypeScript.

Narrow date and historical-marker assertions use [Note format unit tests](../../../../modules/notes/tests/format.spec.ts). These isolate the format contract from pairing drift and links introduced by renamed fixtures; independent Notes acceptance retains real history, sealing, forgery and clone scenarios.

[Command tests](../../../../tests/cli/) own CLI configuration, diagnostics and cross-domain behavior. [Acceptance](../../../../tests/acceptance/) owns package installation, workspace recovery and the adoption subtree. The two package acceptance scenarios share one tarball, dependency installation and delivered-byte comparison; host-local quick-start installation remains an independent scenario. Installed source, host boundaries, prompt output, Wiki-only contracts, three content roots and file preservation keep their assertions. One package report records both scenario groups and failures retain their fixture.

Root-package `test:all` uses one repository-owned runner, including build, docs, types, tools, workspace, Notes, adoption and package checks. Per-check logs and `passed`/`failed`/`uncovered` reporting remain. Independent checks run in parallel and consume a shared tarball where they exercise the same release. The adoption parent combines reports from independent hosts in matrix order. The three bilingual Notes branches start from the same committed host. Each branch has its own checkout and dependency tree so an injected checker failure cannot change another branch’s installed CLI. A missing report, a skipped test in either runner, or a partial adoption matrix leaves the full result uncovered and exits 2. Failures exit 1. Isolated subprocess tests verify those reporting states without overwriting the real run report. This partially supersedes installation entrances and total-check orchestration in [test and maintenance layout](../process/2026-11-09-test-and-maintenance-layout.md), retaining its independent scenario and preservation rationale.

The [test layers](2026-12-12-test-layers.md) group the two source runners by ownership and add an installed project journey. The live agent run remains separate.

The [source/test placement decision](../process/2026-11-10-test-source-separation.md) continues to own repository-only tests and delivered runtime examples. Its independent placement and preservation rationale remains active. No Note is fully superseded, archived or deleted.

## Alternatives considered

**Retain every equivalent expansion:** keeps repeated execution while varying inputs that the production rule does not inspect.

**Delete delivery combinations or history-sensitive tests:** removes independent selected-resource, host-history, recovery and seal coverage. Representative shared controls do not replace those assertions.

**Map every old checker to global lint:** unrelated pairing or link failures can obscure narrow format assertions. Public acceptance and isolated domain assertions have separate owners instead.

**Delete either installation scenario:** their unique host, Git, prompt and Wiki contracts cannot be replaced by the other group. Shared preparation removes repeated work without removing coverage.

## Consequences

Case and process counts can decrease while distinct behavioral assertions remain. Full adoption reports still name every exercised combination; filtered runs remain partial evidence. Rule regressions, installed-source checks and deliberate failing controls protect different responsibilities. License attribution, runtime examples, golden output and frozen history retain their bytes. Routine check results belong to ignored artifacts.
