# Metadata and links

## Summary

README metadata supports retrieval where the project’s format owner requires it. Template selection follows the actual document job and consumer entry path. Repository links use renderer-valid relative URLs.

## Table of Contents

- [README metadata](#readme-metadata)
- [The kind system](#the-kind-system)
- [Description quality](#description-quality)
- [Repository links and path mentions](#repository-links-and-path-mentions)
- [Dev Note](#dev-note)

## README metadata

Use the metadata required by the owning module or parser. If it uses a `description`, state what the page covers and when to read it. Avoid duplicating the title, manifest name, or reader path merely to fill fields. Do not add `tags` without a governed taxonomy and a real search consumer. Keep keys consistent with the existing format and omit volatile code inventories.

## The kind system

The [optional templates](../SKILL.md#kind-system-and-templates) distinguish a group map, component reference, library, and configuration bundle by consumer behavior. For a page enrolled through `docs.packageReadmes`, the declared kind and the frontmatter must agree. If the target project already selects templates by `kind`, read its actual mapping and use only supported values. A new value requires a distinct template, an unambiguous owner, and the project’s focused mapping check. Verify the manifest, entry, loader, and activation before classifying; folder names and dependency installation alone are insufficient.

## Description quality

Agents search frontmatter `description` values to shortlist pages before loading full documents. Write each value like a Skill description: state what the page covers and when a reader should open it. Use one or two concrete sentences, include searchable domain terms, and distinguish the page from nearby owners. Do not summarize every section, claim superiority, repeat the title, advertise vaguely, preserve change history, or write a technical status report.

Good: `An append-only audit-log library for maintainers choosing retention, reading records, or diagnosing flush failures.`

Weak: `The best and most advanced storage implementation with lots of optimizations.`

## Repository links and path mentions

Keep link destinations machine-checkable and mentions context-relative. Use fragment-only links for the current page's menu. Use full URLs for external resources.

A leading `/docs/...` Markdown URL can resolve outside the repository on GitHub and escape local link checks. Use relative URLs from the current file for repository documents, including navigation links. Write logical path mentions relative to the discussion. If the project publishes a website, verify its link projection separately; do not replace canonical repository links with site-specific routes.

## Dev Note

None.
