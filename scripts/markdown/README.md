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
node --import tsx scripts/markdown/verify-md-links.ts
node --import tsx scripts/markdown/verify-md-wrap.ts
node --import tsx scripts/markdown/verify-doc-budgets.ts
```

Link and paragraph checks share [markdown-scope.manifest.json](markdown-scope.manifest.json). The host lists repository-relative globs in `include` and scan exclusions in `ignore`; both arrays are required and `include` must be nonempty. Ignored documents remain valid inbound-link targets, including anchor validation. Configure the complete adopted materials and host content; historical protection belongs to the owning capability. The host registers its command aliases and aggregate in its project entry. Link checks require local targets and Markdown anchors to exist; external URLs are not fetched. Paragraph checks reject prose split across physical lines while preserving structural Markdown such as tables and code fences.

Budget checks use only [doc-budgets.manifest.json](doc-budgets.manifest.json), not the whole corpus. A missing file, invalid ceiling, or exceeded budget fails the check. All three commands report violations and return a nonzero status on failure. Fix the reported source or its authoritative configuration, then rerun the check.

<a id="internals"></a>

Only the exact specialist links listed in [conditional references](conditional-links.ts) may have absent targets when their corresponding optional module entry is absent. Once that entry or target exists, normal target and anchor checks apply. This handles separately delivered optional materials; it does not parse adoption from Markdown or exempt ordinary skill links.

## Implementation and validation

[verify-md-links.ts](verify-md-links.ts) resolves parsed destinations and anchors; [verify-md-wrap.ts](verify-md-wrap.ts) locates multiline prose; [verify-doc-budgets.ts](verify-doc-budgets.ts) counts whitespace-delimited words. Link and paragraph checks use the [Markdown parser](markdown.ts) and [repository file discovery](../repository/repo-files.ts). The parser supplies GFM parsing, traversal, link destinations and headings to Markdown checks and i18n tools; importing these internal modules does not run public checks. Inspect both consumer groups before changing parsing behavior because link checks and bilingual structural comparisons can both be affected.

[Link tests](verify-md-links.spec.ts) exercise target and anchor semantics; [scope tests](markdown-scope.spec.ts) cover host paths, invalid configuration, and inbound links to ignored history. Run the host-defined tool tests and documentation aggregate after changing these tools. Follow [the documentation standard](../../docs/AGENTS.md) when changing formatting rules or budgets.

<a id="dev-note"></a>

## Dev Note

None.
