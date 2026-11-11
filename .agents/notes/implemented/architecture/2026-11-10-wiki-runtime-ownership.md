# Agent Note: Wiki runtime ownership

Status: implemented

English | [中文](2026-11-10-wiki-runtime-ownership.zh.md)

## Problem

Wiki orchestration and native Markdownlint configuration live beside top-level CLI operations, while the rules they consume sit beneath a source-origin directory. Finding the maintained behavior requires following an import history instead of one domain owner. Source attribution and the host's existing diagnostics and configuration still require continuity.

## Decision

[Wiki](../../../../packages/repo-seed/src/modules/wiki/README.md) owns the lint implementation, native configuration and the 19 rule, metadata and support modules that its runtime consumes. Existing frontmatter, project-rule and body-rule groups remain within that domain. The aggregate imports wiki/lint directly; test consumers import the owning modules. Source code has no compatibility forwarding tree.

The domain relocation changed relative imports and navigation only, preserving rule implementations, exports, diagnostics, error handling and host configuration at that stage. General Markdown parsing stays with its actual Markdown and i18n consumers. No generic plugin, rule-registration or shared-base abstraction is introduced.

Current source retains the helpers consumed by CLI behavior and its tests. A scoped call-site audit found no consumers for appliesTo summaries and zero-match enumeration, frontmatter prepending, rule-group presentation metadata, own-config extraction or advertised schema mappings. These upstream helpers are removed; actual matching, schema validation, native configuration and diagnostics remain. Source delivery does not establish a public library API, but unknown external imports of removed internal names are not verified. The prompt checker also reads package-owned fixtures at their actual src paths, separately from host-owned templates; it has no virtual scripts-path adapter. Runtime examples and the golden output remain unchanged.

The npm package includes the relocated corresponding source beside its built executable. Its source inventory is compared against the actual tarball installation. Source identity remains in NOTICE, licensing and [frozen import evidence](../process/2026-11-09-source-import-closure.md); current development does not regenerate import patches or rewrite recorded hashes.

The [unified CLI](2026-11-09-unified-knowledge-cli.md) continues to own finite check selection and host boundaries. The [source closure](../process/2026-11-09-source-import-closure.md) owns evidence preservation, and [unconsumed-material removal](../simplification/2026-09-22-remove-unconsumed-material.md) retains its consumer-based deletion rationale. This decision implements domain placement without superseding those independent reasons. No Note is archived or deleted.

## Related proposal

The [document-foundation proposal](../../proposed/architecture/2026-11-11-document-foundation-refactor.md) examines independent ownership for generic format capabilities. Its third implementation batch replaces the placement clauses of this original decision: generic formats and validation now belong to foundation, while modules/wiki owns scope, defaults and orchestration. This decision retains its attribution, diagnostics, explicit consumer migration and preservation obligations.

## Alternatives considered

**Keep maintained rules grouped by upstream origin:** preserves their import layout but makes provenance the apparent owner of current behavior after source-import maintenance is closed.

**Fold all Wiki rules into general Markdown helpers:** gives independent document-maintenance consumers a domain-specific dependency. Their current responsibilities justify separate owners.

**Rewrite parsers or remove rule exports during the move:** combines behavior changes with placement and expands verification beyond the directory problem. Preserve the implementation and prove output equivalence instead.

## Consequences

Maintainers find Wiki runtime behavior in one directory. Internal source-path consumers must update; public commands and host files need no migration. The [execution record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fwiki-runtime-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/wiki-runtime-layout/acceptance.md") owns PDCA, behavior comparison, installed-source evidence and independent review. Existing unrelated work is preserved separately, including changes within the moved lint file. Frozen history remains unchanged.
