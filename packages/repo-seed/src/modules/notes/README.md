---
description: "Check Agent Notes and seal immutable English or bilingual archives."
---

# Notes tools

English | [中文](README.zh.md)

## Summary

Validate proposal and decision records, append new archive seals, and detect changes to frozen history. The [Notes rules](../../../assets/modules/notes/README.md) own lifecycle policy and semantic review.

## Table of Contents

- [Commands](#commands)
- [Archive baseline](#baseline)
- [Implementation and validation](#validation)

<a id="commands"></a>

## Commands

The [project entry](../../../AGENTS.md) binds setup, aggregate checks, type checks and tool tests while preserving business commands. From the repository root, use these stable Notes entry points:

```sh
repo-seed lint
```

Include these checks in the host’s documentation aggregate. Classification validates lifecycle/class paths and complete file sets; format checks English headers and sections. Optional i18n checks selected pairs. Archive verification accepts an English file or a complete bilingual triplet and checks metadata and seals. Checks report violations and exit nonzero; they do not repair records.

After reviewing and moving an implemented Note, add its archive date. For a bilingual Note, use the same date in both files and mechanically record the two blob hashes. `repo-seed notes seal --base <commit>` validates all existing seals before appending new ones to [manifest.json](../../../assets/modules/notes/archived/manifest.json). It never overwrites a changed seal. Missing classes need no placeholder directories; files in present classes still undergo full validation. Ordinary pairing confirmation excludes archives; follow the [archive workflow](../../../assets/foundation/skills/dsh-archive-agent-notes/SKILL.md) and never change a sealed artifact.

<a id="baseline"></a>

Header, status and section findings identify the project-relative file and original physical line. Fenced examples do not shift reported positions; problem codes distinguish these violations.

## Archive baseline

The verifier accepts `--base <commit>`, then DSH_ARCHIVE_BASE_REF, defaulting to committed HEAD only for local read-only checks. CI and sealing require an explicit trusted baseline. CI supplies the pull request base SHA or push-before SHA with full history. An empty, zero, or unreadable baseline fails; establish a valid pre-change commit rather than using the checked commit itself. A valid commit without a manifest is the empty initial baseline. Changes committed into HEAD require an earlier baseline to detect content and manifest tampering together.

On adoption, preserve the host’s existing archive and manifest bytes; a new project starts with an empty manifest. Only the archive workflow appends seals. Configure frozen paths with Markdown historical `ignore` and, when adopted, the bilingual manifest’s historical `ignore`, never with a scan exclusion that removes inbound-link targets. Active links into archives remain checked. Frozen outgoing links, prose formatting, and translation are excluded from ordinary checks; archives are historical evidence, not current authority.

<a id="validation"></a>

## Implementation and validation

[agent-note-tree.ts](agent-note-tree.ts) owns the closed lifecycle and class sets. The classification and format entry points share it. [archived-agent-notes.ts](archived-agent-notes.ts) owns single-file, triplet and manifest validation; [verify-archived-agent-notes.ts](verify-archived-agent-notes.ts) reads files and the Git baseline. Pure tests live in the repository test tree; public Markdown and bilingual helpers stay in their existing modules.

Package maintainers run `pnpm run test:acceptance:notes` in the source workspace. The isolated workflow installs the tarball, creates independent Git history, checks a fresh clone and exercises lifecycle changes and archive violations. It writes `.artifacts/notes-acceptance.json` under the CLI package; success removes the temporary fixture and failure retains it. Hosts run their selected Notes checks. Record semantic judgments separately and report untested remote or platform behavior.

## Dev Note

None.
