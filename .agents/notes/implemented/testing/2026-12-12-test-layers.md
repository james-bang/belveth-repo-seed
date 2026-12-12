---
type: Decision
title: "Test layers and fresh agent handoff"
decision_status: implemented
---

English | [中文](2026-12-12-test-layers.zh.md)

## Problem

A package can install cleanly even when the next contributor cannot find a decision or apply it. A run that checks only generated files misses this failure. Grouping by test runner also splits the tests of a single module between Node and Vitest.

## Decision

The [test groups](../../../../tests/acceptance/all.ts) separate static checks, module behavior, integration and installed environments. Both source groups use both runners. [Test maintenance scope](2026-11-10-test-maintenance-scope.md) still governs coverage, history and failure reporting.

The [new project](../../../../tests/acceptance/journeys.ts) follows the same business task across installation, maintenance and a fresh clone. The default run uses scripted edits. A separate [Codex run](../../../../tests/acceptance/fresh-agent.ts) gives each task its own session and grades the resulting files, CLI diagnostics and application output. Only the first writer receives the randomly chosen queue in the request. The next session has to recover it from the project.

The handoff comparison changes the current root instructions. Both groups keep the same decision and can inspect Git history. Removing the decision would make the task unanswerable. A correct result in both groups counts as successful handoff with no observed gain from the entry on this task.

Each clone runs both routes. A successful handoff requires the expected configuration and outputs. The [maintainer workflow](../process/2026-12-12-ai-native-sdlc.md) also distinguishes a verified repair inside a session from a correct result checked only by the runner.

## Alternatives considered

**Use one mandatory run for everything.** Credentials, quota and model variability would affect every source change. Keep the scripted journey in CI and run the live workflow explicitly.

**Grade the final reply alone.** A plausible explanation can accompany an unchanged file or a failed command. The runner checks the project independently and retains command evidence for review.

## Consequences

A green deterministic run establishes no agent result. A completed live task can still expose friction in the agent's environment. Review the [reports and session evidence](../../../../CONTRIBUTING.md#fresh-agent) before drawing conclusions about the guidance. Small paired trials cannot establish general usability.
