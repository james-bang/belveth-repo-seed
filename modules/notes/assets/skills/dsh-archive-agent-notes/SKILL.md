---
name: dsh-archive-agent-notes
description: Use when adding, auditing, pruning, archiving, restoring, or reviewing Agent Notes in a repository adopting this method; checks every new note for superseded active records, classifies implemented notes by future decision value, deletes rejected notes that no longer prevent a tempting fallacy, and applies the frozen archived/{kind} record and manifest rules.
---

# Archive Agent Notes

Reduce the active decision corpus without erasing history that can still guide work. Judge every note semantically; word count and age are discovery aids, never archive criteria.

Apply this workflow only when the project adopts Notes or retains Notes history. Availability of this skill does not adopt Notes or require a new record. If Notes is not adopted and no history remains, stop this workflow and use the project's existing decision owner. The module links below are conditional on that applicability; a required but missing Notes entry is a configuration gap. Use the project's active commands and current decision owners; examples below are hypothetical calibration cases, not project history.

<!-- repo-seed:if i18n -->
When project configuration selects active Note paths for i18n, read the applicable [maintenance contract](../../../../../foundation/assets/references/i18n/maintenance.md), [translation rules](../../../../../foundation/assets/references/i18n/translation-rules.md) and selected terminology after the Notes owner. Retained translation attachments alone do not enable i18n. Do not load the template by default, translate frozen records or repair their outbound links.
<!-- repo-seed:endif -->

## Read the contracts

Read [the Agent Note rules](../../references/notes/README.md), [the archive instructions](../../references/notes/archiving.md), and the applicable active lifecycle instructions before classifying. Use current code, configuration, package docs, generated catalogs, newer Agent Notes, and inbound links to establish whether a rationale still owns or constrains anything.

## Check supersession when adding a note

Every new Agent Note triggers a scoped audit of active notes covering the same decision, mechanism, or rejected alternative. Classify each full or partial supersession while writing the new note: archive qualifying implemented Notes in the same PR, retain and cross-link partial supersessions or independently useful rationale, reject obsolete proposals, and delete rejected notes that no longer prevent a plausible mistake. Apply the Agent Note consolidation rule when the new owner absorbs every unique proposition; do not defer a known match to a later corpus audit.

When the project entry [stops new-note creation](../../references/notes/README.md#stop-creating-notes), apply the same semantic audit to an external decision that replaces an active Note. Record and cross-link the new decision without rewriting the old Note into its opposite. An external owner does not qualify for the Notes consolidation-and-deletion rule: retain existing Notes with their factual, lifecycle and selected bilingual duties, and archive only those meeting the ordinary future-value criterion. Stopping creation alone never justifies archival; a conclusion-only replacement cannot erase unique compatibility guarantees or named verification gaps.

## Classify by future value

Apply these lifecycle-specific outcomes:

- **Implemented — keep active:** retain a note when its rationale, alternatives, negative guarantees, durable/wire semantics, ownership boundary, security rule, or reintroduction condition is likely to guide a future change. Length does not matter.
- **Implemented — archive:** archive a note when the shipped decision is complete and its body is unlikely to guide future work, such as one-off UI chrome, a narrow adapter, a minor closed bug, superseded implementation detail, or process history whose current behavior is obvious elsewhere.
- **Proposed — never archive:** keep a live proposal active; if it is no longer worth pursuing, reject it with an honest reason and satisfy the rejected lifecycle format.
- **Rejected — keep only as a guardrail:** retain a rejection only when the losing proposal remains a tempting, meaningful mistake and the note explains why it loses.
- **Rejected — delete:** delete the Note and all its files when the rejected idea is obsolete, superseded, no longer plausible, or unlikely to prevent re-litigation. Repair or delete inbound links.

Do not archive toward a quota. Inspect every note in scope, classify analogous groups under one principle, use best judgment for close cases, and record genuinely borderline decisions for the handoff.

If only frozen history remains, keep Notes and the public foundation, inbound-link checks and actual archive verification against a trusted pre-change baseline. Do not narrow active-record discovery, remove required checks or clear archive history to make an exit pass. An empty manifest or reference instructions alone create no permanent retention duty; use the [Notes exit conditions](../../references/notes/README.md#stop-creating-notes) for the actual record state.

## Calibrated examples

These hypothetical examples calibrate future decision value; neither length nor age decides the result.

Archive implemented notes such as:

- a finished sidebar layout adjustment: its current UI fully describes the behavior, with no remaining accessibility, ownership, or other decision constraint;
- an argument adapter whose callers and interfaces now document all required behavior: implementation detail alone adds no future decision value;
- a completed documentation navigation generator: current tooling owns its behavior, and the note retains no unique design trade-off.

Keep implemented notes such as:

- a short event-log decision defining which data is authoritative and when it becomes durable: those boundaries constrain future storage changes;
- one shared configuration-root resolver: separate components must not silently choose different homes;
- workspace data-directory identity rules: changing paths can affect durable data and ownership;
- parallel validation scheduling: borderline if it merely describes commands, but keep it while resource limits and ordering rationale still guide tuning;
- removal of unsupported media input: keep the coordinated conditions for reintroducing that input until those conditions have been fulfilled or superseded.

For rejected notes:

- keep a rejected package merge while the shared-looking code still tempts maintainers to collapse a necessary ownership boundary;
- delete a rejected streaming-display proposal when the display architecture on which it depended no longer exists and the rationale protects no surviving contract;
- delete a rejected terminal-metadata removal when a later decision has fully absorbed every useful rationale and resolved the question; apply consolidation and inbound-link rules before deletion.

## Archive one implemented Note

1. Check the project’s selected language scope. Complete any [language transition](../../references/notes/README.md#language-maintenance) while the Note is active. Move the primary `yyyy-mm-dd-topic.md` and all same-stem attachments together from `implemented/<kind>/` to `archived/<kind>/`; `implemented` is deliberately absent from the archive path.
2. Make no body edits. Insert only `Archived: YYYY-MM-DD` immediately below `Status: implemented` in the primary record. Only when i18n selects the original implemented path, insert the same date in its paired document.
3. If i18n selects the original implemented-record path, re-record the sidecar hashes mechanically for the two metadata-only edits. Unselected attachments remain opaque; retain them with the primary. Do not translate, reformat, update facts, or repair links inside the note.
4. Search for inbound links from active prose. Redirect them to current authority, retarget them to the archived path only when the historical snapshot is intentionally cited, or delete them. Never verify or repair links out of the archived note.
5. Use the trusted pre-change commit for all verification. A changed old seal, an added attachment to an already sealed group, or a missing baseline must be resolved before recording new seals. Run `repo-seed notes seal --base <commit>`. The CLI validates any pair selected at the original implemented path and related Note metadata, then proves existing seals against the trusted pre-change commit before adding the new record group. Archive-path ignores cannot bypass preparation; sealed groups cannot acquire attachments. Run the normal verifier afterward.

After the Note is sealed, never edit, move, translate, reformat, or delete it. Archived notes remain valid inbound-link targets but are historical snapshots, not authority for current behavior.

## Validate and report

Run the archive verifier’s focused tests and `repo-seed lint`, plus the documentation aggregate, type checks and tool tests bound by the [project entry](../../../../../AGENTS.md). Check `git diff --check` and run the [Notes lifecycle workflow](../../../../../README.md#notes-archives) when lifecycle or archive behavior changes. Confirm the selected commands cover the actual diff; a missing command or unrun check is a verification gap. No separate development-method skill is required.

Report active implemented notes kept, implemented notes archived, rejected notes kept/deleted, proposed notes rejected if any, and every genuinely borderline case with its word count and chosen outcome. Do not claim archived outbound links are valid: the archive verifier intentionally never checks them.
