---
description: "Check relative links, paragraph layout, and document budgets without rewriting source files."
---

# Markdown checks

English | [中文](README.zh.md)

## Summary

Check relative links, paragraph layout, and document budgets without rewriting source files.

## Table of Contents

- [Commands and scope](#usage)
- [Implementation and validation](#internals)

<a id="usage"></a>

## Commands and scope

Run from the repository root:

```sh
pnpm run verify-md-links
pnpm run verify-md-wrap
pnpm run verify-doc-budgets
```

Link and paragraph checks scan root READMEs and AGENTS.md, docs/**/*.md, scripts/**/*.md, .agents/skills/**/*.md, active .agents/notes/**/*.md, migration/*.md, migration/designs/**/*.md, migration/records/**/*.md, and migration/scripts/**/*.md. Link checks require local targets and Markdown anchors to exist; external URLs are not fetched. Paragraph checks reject prose split across physical lines while preserving structural Markdown such as tables and code fences.

Budget checks use only [doc-budgets.manifest.json](doc-budgets.manifest.json), not the whole corpus. A missing file, invalid ceiling, or exceeded budget fails the check. All three commands report violations and return a nonzero status on failure. Fix the reported source or its authoritative configuration, then rerun the check.

<a id="internals"></a>

## Implementation and validation

[verify-md-links.ts](verify-md-links.ts) resolves parsed destinations and anchors; [verify-md-wrap.ts](verify-md-wrap.ts) locates multiline prose; [verify-doc-budgets.ts](verify-doc-budgets.ts) counts whitespace-delimited words. Link and paragraph checks use [shared helpers](../shared/README.md) for parsing and file discovery.

[Link tests](verify-md-links.spec.ts) exercise target and anchor semantics through the tool test suite. The [acceptance workflow](../../migration/scripts/README.md) checks that the public aggregate rejects broken links, hard wraps, and budget overflow. Follow [the documentation standard](../../docs/AGENTS.md) when changing formatting rules or budgets.

<a id="dev-note"></a>

## Dev Note

None.
