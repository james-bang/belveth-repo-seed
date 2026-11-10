# Agent Note: Test maintenance scope

Status: implemented

English | [中文](2026-11-10-test-maintenance-scope.zh.md)

## Problem

Repeated equivalent fixtures and shared negative controls increase maintenance and subprocess work without adding an independently varied input. Tests also keep a configuration wrapper alive even though runtime code uses another entry. Reducing this repetition must retain delivery combinations, diagnostic details and history-sensitive protections.

## Decision

[Configuration tests](../../../../packages/repo-seed/tests/wiki/markdown-config.test.ts) call the native resolver used by Wiki lint. The test-only discovery wrapper is removed. Identical malformed-JSON and missing-inheritance fixtures share cases while retaining result, problem-count and parser or filesystem-detail assertions.

Old-root rejection selects configuration, contract and nested legacy-manifest representatives. Each keeps old-only and mixed layouts, lint, initialization and dry-run modes, migration diagnostics and unchanged-host assertions. The production rule rejects the old root itself without inspecting its child names.

[Adoption acceptance](../../../../packages/repo-seed/tests/adoption/acceptance.ts) keeps all 26 new/existing delivery combinations and their resource, scope, host-preservation and successful aggregate assertions. Common link, wrapping, budget and disabled-link-checker controls run in the new/existing public and full hosts. Common pairing-drift and disabled-pairing-checker controls run in the new/existing full hosts. Per-module scope negatives, archive controls and selected content, Notes and i18n lifecycle scenarios retain their own coverage.

The [source/test placement decision](../process/2026-11-10-test-source-separation.md) continues to own repository-only tests and delivered runtime examples. Its independent placement and preservation rationale remains active. No Note is fully superseded, archived or deleted.

## Alternatives considered

**Retain every equivalent expansion:** keeps repeated execution while varying inputs that the production rule does not inspect.

**Delete delivery combinations or history-sensitive tests:** removes independent selected-resource, host-history, recovery and seal coverage. Representative shared controls do not replace those assertions.

## Consequences

Case and process counts can decrease while distinct behavioral assertions remain. Full adoption reports still name every exercised combination; filtered runs remain partial evidence. Rule regressions, installed-source checks and deliberate failing controls protect different responsibilities. License attribution, runtime examples, golden output and frozen history retain their bytes. Routine check results belong to ignored artifacts.
