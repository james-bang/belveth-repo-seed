# Metadata, links, and bilingual pairs

## Summary

README metadata supports retrieval where the project’s format owner requires it. Template selection follows the actual document job and consumer entry path. Bilingual pages keep equal authority, one-to-one structure, and exact physical line alignment. The sidecar records the last-confirmed pair; automatic merges require a separately configured pairing merge driver. Repository links use renderer-valid relative URLs.

## Table of Contents

- [README metadata](#readme-metadata)
- [The kind system](#the-kind-system)
- [Description quality](#description-quality)
- [Repository links and path mentions](#repository-links-and-path-mentions)
- [Bilingual line alignment](#bilingual-line-alignment)
- [Bilingual consistency records](#bilingual-consistency-records)
- [Dev Note](#dev-note)

## README metadata

Use the metadata required by the owning module or parser. If it uses a `description`, state what the page covers and when to read it. Avoid duplicating the title, manifest name, or reader path merely to fill fields. Sibling filenames and the sidecar own bilingual pairing; README-local hashes or pairing metadata create competing owners. Do not add `tags` without a governed taxonomy and a real search consumer. Keep keys consistent with the existing format and omit volatile code inventories.

## The kind system

The [optional templates](../SKILL.md#kind-system-and-templates) distinguish a group map, component reference, library, and configuration bundle by consumer behavior. They do not require `kind` frontmatter. If the target project already selects templates by `kind`, read its actual mapping and use only supported values. A new value requires a distinct template, an unambiguous owner, and the project’s focused mapping check. Verify the manifest, entry, loader, and activation before classifying; folder names and dependency installation alone are insufficient.

## Description quality

Agents search frontmatter `description` values to shortlist pages before loading full documents. Write each value like a Skill description: state what the page covers and when a reader should open it. Use one or two concrete sentences, include searchable domain terms, and distinguish the page from nearby owners. Do not summarize every section, claim superiority, repeat the title, advertise vaguely, preserve change history, or write a technical status report.

Good: `An append-only audit-log library for maintainers choosing retention, reading records, or diagnosing flush failures.`

Weak: `The best and most advanced storage implementation with lots of optimizations.`

## Repository links and path mentions

Keep link destinations machine-checkable and mentions context-relative. Use fragment-only links for the current page's menu. Use full URLs for external resources.

A leading `/docs/...` Markdown URL can resolve outside the repository on GitHub and escape local link checks. Use relative URLs from the current file for repository documents, including both language switchers. Write logical path mentions relative to the discussion. If the project publishes a website, verify its link projection separately; do not replace canonical repository links with site-specific routes.

## Bilingual line alignment

Keep English and Simplified Chinese equally authoritative. Match frontmatter key order, headings, blank lines, paragraphs, list items, tables, code fences, link targets, and total physical line count one to one. The English side points every relative link at the `.md` target; the Chinese side points it at the `.zh.md` sibling for targets in the active bilingual corpus; a missing in-scope counterpart is an error, while out-of-scope targets retain their authored path — the pairing gate compares `.md` and `.zh.md` targets as the same document. Translate prose naturally within its corresponding line; do not hard-wrap either language. Keep code blocks byte-identical and reposition first-use terminology annotations without changing line structure.

Line equality is a structural check, not proof of faithful meaning. Review still owns completeness, terminology, natural language, and whether each line expresses the same proposition.

## Bilingual consistency records

Keep the `*.i18n.yaml` sidecar for every bilingual pair. `verify-translation-pairing` consumes its Git blob hashes for last-confirmed-text recovery, verifies its structural signature and records generated regions. Exact physical line alignment remains a review obligation; automatic merging and archive sealing belong to their separately invoked tools. Re-record it with `pnpm run verify-translation-pairing --write <pair>` after either language changes. Do not copy content hashes into README frontmatter: independent edits would change the same header line and turn otherwise mergeable prose into an owner-file conflict.

## Dev Note

None.
