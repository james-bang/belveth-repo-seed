---
description: "Check Agent Notes and seal immutable bilingual archives."
---

# Notes tools

English | [中文](README.zh.md)

## Summary

Validate proposal and decision records, append new archive seals, and detect changes to frozen history. The [Notes rules](../../.agents/notes/README.md) own lifecycle policy and semantic review.

## Table of Contents

- [Commands](#commands)
- [Archive baseline](#baseline)
- [Implementation and validation](#validation)

<a id="commands"></a>

## Commands

Run from the repository root after [setup](../../README.md#start):

```sh
pnpm run verify-agent-note-classification
pnpm run verify-agent-note-format
pnpm run verify-archived-agent-notes
```

These checks are part of `pnpm run test:docs`. Classification validates lifecycle/class paths; format checks English headers and sections while i18n checks counterparts. Archive verification checks triplets, metadata, and seals. Checks report violations and exit nonzero; they do not repair records.

After reviewing and moving an implemented triplet, add identical archive dates and mechanically record the two blob hashes. `pnpm run verify-archived-agent-notes --write` validates all existing seals before appending new ones to [manifest.json](../../.agents/notes/archived/manifest.json). It never overwrites a changed seal. Missing classes need no placeholder directories; files in present classes still undergo full validation. Ordinary pairing confirmation excludes archives; follow the [archive workflow](../../.agents/skills/dsh-archive-agent-notes/SKILL.md) and never change a sealed triplet.

<a id="baseline"></a>

## Archive baseline

The verifier reads DSH_ARCHIVE_BASE_REF, defaulting to committed HEAD locally. CI supplies the pull request base SHA or push-before SHA with full history. An empty, zero, or unreadable baseline fails; establish a valid pre-change commit rather than using the checked commit itself. A valid commit without a manifest is the empty initial baseline. Changes committed into HEAD require an earlier baseline to detect content and manifest tampering together.

Active links into archives remain checked. Frozen outgoing links, prose formatting, and translation are excluded from ordinary checks; archives are historical evidence, not current authority.

<a id="validation"></a>

## Implementation and validation

[agent-note-tree.ts](agent-note-tree.ts) owns the closed lifecycle and class sets. The classification and format entry points share it. [archived-agent-notes.ts](archived-agent-notes.ts) owns triplet and manifest validation; [verify-archived-agent-notes.ts](verify-archived-agent-notes.ts) reads files and the Git baseline. Tests reside beside their tools; shared Markdown and bilingual helpers remain in their existing modules.

Run `pnpm run lint` and `pnpm run test:tools` for types and tool tests, then `pnpm run test:acceptance:notes` for [the isolated workflow](acceptance.ts). It initializes its own Git history, checks a fresh clone, exercises lifecycle changes and archive violations, and writes .artifacts/notes-acceptance.json. Success removes the temporary fixture; failure retains it. The [migration evidence](../../migration/records/notes/notes-acceptance.md) distinguishes semantic review, local verification, and untested remote or platform behavior.

## Dev Note

None.
