---
description: "Explain why the portable-adoption decision appeared under docs/designs and how the repository prevents recurrence."
---

# Design decisions written outside Agent Notes

English | [中文](2026-12-09-design-note-placement.zh.md)

## Impact

On 2026-12-09, the portable-adoption design was present under `docs/designs/` although current decision rationale belonged in `.agents/notes/`. The document did not receive the Notes metadata and lifecycle checks at that path. The identified failure concerned documentation ownership, not a reported runtime outage.

## Evidence and cause

At revision `b226470`, root `AGENTS.md` assigned product designs to `docs/`, while `docs/AGENTS.md` assigned current rationale to root Agent Notes. The portable-adoption design was committed as ordinary documentation. General Markdown and bilingual checks could validate it without checking the Notes lifecycle because it was outside the Notes tree.

The cause was contradictory placement instructions combined with no repository check rejecting `docs/designs/`. A valid Markdown document could therefore pass the selected format checks at the wrong owner.

## Resolution and prevention

Commit `8c098e1` placed the decision under [implemented architecture Notes](../../.agents/notes/implemented/architecture/2026-12-09-portable-adoption.md), brought it into the Notes format, repaired references and removed `docs/designs/`. Root instructions now assign proposals and decision rationale to Agent Notes.

The [repository resource check](../../scripts/maintenance/verify-resources.ts) rejects the existence of `docs/designs/`, including an empty directory. The [documentation aggregate](../../CONTRIBUTING.md#checks-and-scope) runs that check. The guard protects this repository's placement decision; it does not classify the meaning of every Markdown paragraph or impose a directory layout on adopting hosts.

## Verification boundary

The fix recorded successful documentation, type and tool checks. Its directory guard was exercised with the prohibited directory present and after removal. Current source and retained Git revisions establish the placement and enforcement described here. The report does not claim that passing mechanical checks proves editorial accuracy or that all possible misplaced rationale is detected.
