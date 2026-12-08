---
type: Decision
title: "When to consult and write Agent Notes"
decision_status: implemented
---

English | [中文](2026-12-08-notes-decision-recording.zh.md)

## Problem

An Agent can start editing without seeing a decision that explains a project constraint. Requiring a Note for every non-trivial change can also duplicate reasoning already explained elsewhere and make active decisions harder to find.

## Decision

The Notes module adds a pre-work instruction to the [generated root entry](../../../../modules/notes/module.ts). Before a non-trivial change, search `.agents/notes/` and read the relevant active records. This repository uses the same generated entry as a host that selects Notes.

The [shared Notes rules](../../../../modules/notes/assets/references/notes/README.md#when-to-write-one) require a new Note for a lasting decision whose rationale is missing from code, tests, and existing documentation. Update the existing Note when its implementation facts change. Record a replacement decision separately and review supersession. This supersedes the writing threshold in the [lifecycle and archive baseline decision](2026-09-15-notes-lifecycle.md).

## Alternatives considered

**Require a Note for every non-trivial change.** The size or effect of a change can prompt a search. A substantive fix can follow a decision whose Note still describes current behavior.

**Link only to the general Notes rules from the root.** A reference gives the Agent somewhere to look after it decides to write. The pre-work instruction makes the earlier lookup an explicit step.

## Consequences

The Agent checks relevant decisions before work and judges whether the change adds lasting rationale or changes recorded facts. Code and tests can suffice for a local fix when the relevant Notes are accurate.

## Verification

The [root-entry tests](../../../../tests/cli/agent-entry.test.ts) exercise the instruction through `init` with and without Notes. The [resource check](../../../../scripts/maintenance/verify-resources.ts) compares this repository’s marked root block with the generated block.
