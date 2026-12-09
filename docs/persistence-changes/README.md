---
description: "Record compatibility changes to Repo Seed configuration, bilingual snapshots and frozen archive formats."
---

# Persisted format changes

English | [中文](README.zh.md)

## Summary

Use this directory for changes that affect how Repo Seed reads or writes existing host data. The [persisted-state reference](../subsystems/persisted-state.md) identifies the current readers and writers. A documentation move does not create a format migration.

## Table of Contents

- [Record a format change](#record-a-format-change)
- [Existing compatibility decisions](#existing-compatibility-decisions)

<a id="record-a-format-change"></a>

## Record a format change

Add a change record only for an actual data-format change. Identify the affected files, prior format and owning decision. State which old data the new reader supports, what the writer emits, and how affected users migrate or recover. Link the [upgrade guide](../upgrade-guide/README.md) when users must act.

Keep the three evidence products distinct. A change record describes one compatibility decision. A release comparison needs two actual tags and reproducible schema differences. A historical format reference needs the complete schema reachable from that release's roots. Maintain the latter two only when their tags, schemas and consumers exist. The [shared review rules](../../modules/writing/assets/skills/seed-maintain-docs/references/review.md#persisted-format-changes) define their evidence requirements.

Verify supported old data through the actual reader and new output through its consumer. Record unsupported cases explicitly. Source inspection or a fresh-file test alone does not prove upgrade compatibility. Keep decision rationale in [Agent Notes](../../.agents/notes/) and routine output in ignored artifacts.

<a id="existing-compatibility-decisions"></a>

## Existing compatibility decisions

The existing decisions retain their own evidence. This directory has no separate per-change records yet.

- [Bilingual input ownership and defaults](../../.agents/notes/implemented/architecture/2026-11-11-i18n-resource-ownership.md).
- [Notes, i18n and frozen-history independence](../../.agents/notes/implemented/architecture/2026-11-12-notes-i18n-independence.md).
- [Archive preservation rules](../../modules/notes/assets/references/notes/archiving.md).

## Dev Note

None.
