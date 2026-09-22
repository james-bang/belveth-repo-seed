---
description: "Check Agent Notes and seal immutable English or bilingual archives."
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

The [project entry](../../AGENTS.md) binds setup, aggregate checks, type checks and tool tests while preserving business commands. From the repository root, use these stable Notes entry points:

```sh
pnpm run verify-agent-note-classification
pnpm run verify-agent-note-format
pnpm run verify-archived-agent-notes
```

Include these checks in the host’s documentation aggregate. Classification validates lifecycle/class paths and complete file sets; format checks English headers and sections. Optional i18n checks selected pairs. Archive verification accepts an English file or a complete bilingual triplet and checks metadata and seals. Checks report violations and exit nonzero; they do not repair records.

After reviewing and moving an implemented Note, add its archive date. For a bilingual Note, use the same date in both files and mechanically record the two blob hashes. `pnpm run verify-archived-agent-notes --write` validates all existing seals before appending new ones to [manifest.json](../../.agents/notes/archived/manifest.json). It never overwrites a changed seal. Missing classes need no placeholder directories; files in present classes still undergo full validation. Ordinary pairing confirmation excludes archives; follow the [archive workflow](../../.agents/skills/dsh-archive-agent-notes/SKILL.md) and never change a sealed artifact.

<a id="baseline"></a>

## Archive baseline

The verifier reads DSH_ARCHIVE_BASE_REF, defaulting to committed HEAD locally. CI supplies the pull request base SHA or push-before SHA with full history. An empty, zero, or unreadable baseline fails; establish a valid pre-change commit rather than using the checked commit itself. A valid commit without a manifest is the empty initial baseline. Changes committed into HEAD require an earlier baseline to detect content and manifest tampering together.

On adoption, preserve the host’s existing archive and manifest bytes; a new project starts with an empty manifest. Only the archive workflow appends seals. Configure frozen paths with Markdown historical `ignore` and, when adopted, the bilingual manifest’s historical `ignore`, never with a scan exclusion that removes inbound-link targets. Active links into archives remain checked. Frozen outgoing links, prose formatting, and translation are excluded from ordinary checks; archives are historical evidence, not current authority.

<a id="validation"></a>

## Implementation and validation

[agent-note-tree.ts](agent-note-tree.ts) owns the closed lifecycle and class sets. The classification and format entry points share it. [archived-agent-notes.ts](archived-agent-notes.ts) owns single-file, triplet and manifest validation; [verify-archived-agent-notes.ts](verify-archived-agent-notes.ts) reads files and the Git baseline. Tests reside beside their tools; shared Markdown and bilingual helpers remain in their existing modules.

Use the project-bound type and tool-test commands, then run [the isolated workflow](acceptance.ts) with `node --import tsx scripts/notes/acceptance.ts`. It copies only the installed Notes toolchain and selected checks into its own Git history, checks a fresh clone, and exercises lifecycle changes and archive violations. It writes .artifacts/notes-acceptance.json; success removes the temporary fixture and failure retains it. Record semantic judgments separately from mechanical checks, and report untested remote or platform behavior.

## Dev Note

None.
