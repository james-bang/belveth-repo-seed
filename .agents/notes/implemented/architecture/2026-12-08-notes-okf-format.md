---
type: Decision
title: "Use OKF for Agent Notes"
decision_status: implemented
---

English | [中文](2026-12-08-notes-okf-format.zh.md)

## Problem

Wiki and Notes both store knowledge in Markdown. Notes used a title heading and a status line that required their own parsing and authoring rules. A shared format needs to preserve the Notes lifecycle and the evidence protected by existing seals.

## Decision

Active Agent Notes use [OKF Markdown](../../../../modules/okf/assets/references/okf.md). YAML frontmatter carries `type: Decision`, `title`, and `decision_status`. The status matches the lifecycle directory. Rejected records also carry `rejection_reason`. Notes and Wiki share the OKF field checks and reference. The [Notes format rules](../../../../modules/notes/assets/references/notes/README.md#the-file-format) define the decision-specific fields and sections.

The active validator accepts only OKF. [Notes lifecycle and archive baseline](../process/2026-09-15-notes-lifecycle.md) owns the lifecycle directories, classification, and trusted baseline.

A new archive group keeps `decision_status: implemented` and adds `archive_date` in the primary Note. For a selected bilingual pair, both documents carry the same date. The seal records hashes for the whole group. The [archive rules](../../../../modules/notes/assets/references/notes/archiving.md) govern the move and inbound links.

The trusted pre-change manifest identifies existing sealed groups. Validation checks their paths, membership and bytes against the seals. Their content and outbound links remain as sealed, and their metadata stays outside current-format validation. A record absent from that baseline must satisfy OKF before receiving a new seal.

## Alternatives considered

**Keep the separate text header.** This preserves a second set of metadata conventions and parsing for the same title and status fields. YAML carries the Notes-specific lifecycle alongside the shared OKF fields.

**Read both formats during a transition.** No customer project needed to upgrade from the text header at cutover. Supporting both formats would add parser and test work for a transition the active corpus can complete in one change.

**Convert frozen Notes to OKF.** Changing their headers would alter sealed bytes and require replacing their hashes. Those seals preserve the historical records in the form that was reviewed.

## Consequences

An OKF reader can extract the type and title from both Notes and Wiki. A Note still carries its lifecycle when read outside the tree. Moving it to another lifecycle directory requires updating `decision_status` in the same change.

## Verification

The December 8 migration converted 84 active documents in 42 bilingual pairs and refreshed the pair records. The two existing files in the repository’s frozen directory retained their bytes.

[Format tests](../../../../modules/notes/tests/format.spec.ts) reject the old active header. [Seal tests](../../../../tests/cli/seal-notes.test.ts) exercise old archive bytes with and without a trusted seal. [Notes acceptance](../../../../tests/acceptance/adoption/notes-acceptance.ts) exercises single-language and bilingual lifecycle and sealing.
