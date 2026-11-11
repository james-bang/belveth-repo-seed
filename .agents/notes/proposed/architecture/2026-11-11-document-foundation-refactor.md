# Agent Note: Shared document foundation

Status: proposed

English | [中文](2026-11-11-document-foundation-refactor.zh.md)

## Problem

Generic OKF and validation mechanisms live under Wiki, while Markdown mixes shared parsing with project check policies. Treating i18n as another upper domain obscures how it supports Wiki, Notes and project documents across configured paths. Resource adaptation depends on i18n for Git blob hashes, and Notes has another equivalent implementation. These owners hide dependency direction, and internal moves can change parsing, installed paths or persistent formats.

## Proposal

The [refactor design](../../../../docs/designs/2026-11-11-document-foundation-refactor.md) defines one package with foundation and product modules. Foundation owns Markdown, YAML, Schema, OKF, i18n, configured document checks, Skills metadata, configuration loading, resource delivery, repository access and diagnostics. Wiki and Notes retain their domain rules under `modules/wiki/` and `modules/notes/`. Host configuration supplies actual scopes and policy values, with one existing pairing manifest selecting bilingual paths.

Configured i18n entries load their inputs through foundation; no separate operations facade is needed. The CLI parses arguments, supplies package paths, composes selected ordinary calls and presents results. Foundation's runner executes supplied calls without importing modules. Module-specific resource plans retain their own owner; generic file adaptation and initialization belong to foundation. Ordinary functions suffice without a plugin registry, service container or general utility directory.

Preserve both current Markdown parsing semantics, strict i18n sidecars, Note formats and frozen-history behavior. Shared foundation use does not require every document to satisfy OKF. Host resource locations, runtime example bodies and public CLI behavior remain stable. The final source tree has foundation, modules, CLI and the package-location anchor. Old top-level i18n, Wiki, Notes, checks, Skills and operations implementations are removed; module docs/examples follow code ownership, while the shell launcher moves to package `bin/`. Affected resource links/records and installed Git registration require explicit migration; initialization must not rewrite host configuration silently. Implementation proceeds in seven independently validated batches; this record reports a proposal, not shipped work.

The implementation would partially replace placement clauses in [Wiki runtime ownership](../../implemented/architecture/2026-11-10-wiki-runtime-ownership.md) and [script responsibilities](../../implemented/process/2026-09-22-script-responsibility-layout.md). Their orchestration, provenance, diagnostics, direct-call, repository-only testing and host-preservation rationale remains active. The [unified CLI](../../implemented/architecture/2026-11-09-unified-knowledge-cli.md) and [test-maintenance](../../implemented/testing/2026-11-10-test-maintenance-scope.md) obligations continue. The [MVP proposal](2026-10-16-belveth-mvp-integration.md) retains substantive Wiki and maintenance-index acceptance; the plugin proposal remains deferred. The [Notes/i18n independence decision](../../implemented/process/2026-09-22-notes-i18n-decoupling.md) continues to own single-language Notes, explicit bilingual withdrawal/readoption and frozen-history protection. Foundation placement makes bilingual maintenance reusable, not mandatory. Aggregate check selection does not define or cancel content scope. This design fully supersedes, archives, deletes or rejects no existing Note.

## Alternatives considered

**Keep everything under its current direct consumer:** minimizes path changes but leaves a reusable format subordinate to Wiki and keeps mechanisms mixed with maintenance policy.

**Create separate packages, a plugin protocol or a universal document object:** adds public contracts and coupling without a current consumer requiring them. One package with explicit imports expresses the required dependencies.

**Converge parsers or migrate every document to OKF during extraction:** changes Frontmatter, links, i18n structure or Note formats while obscuring whether regressions come from placement or behavior. Those changes require their own design and evidence.

**Keep i18n as an upper domain or activate it inside every domain:** obscures shared protocols and can duplicate checks. Keep one configured bilingual scope, with fixed CLI composition calling foundation once per pair.

**Make assets mirror foundation:** changes host-delivered paths even though the static resource tree already has its own owners and direct mapping.

## Acceptance criteria

- Foundation has no upward runtime/type imports or static cycles. Modules consume foundation without importing CLI or each other; selected module functions can be supplied to the foundation runner without a registry. Imports trigger no automatic checks or writes.
- Existing parsing, rule IDs, public diagnostics, scopes, read-only guarantees, trusted baselines and persistent formats remain equivalent.
- One configured i18n scope supports module paths and partial paths; Wiki-only, Notes-only and inactive scopes preserve their obligations. Cached and merge input planes, strict exclusions, out-of-scope rejection and pair deduplication retain dedicated checks.
- Existing host asset locations, unrelated resource bytes, attribution, runtime example bodies, golden output and frozen history are preserved. Only scoped links/records change; a real installed tarball matches current source. Fresh installation and baseline-upgrade tests cover explicit launcher registration, its unavailable-runtime behavior and removal of the old source directory.
- Each source batch passes the required types, tools and documentation checks with independent review. Final complete acceptance retains 26 adoption combinations and 74 lifecycle scenarios, and reports skips as uncovered.
- Current implementation facts are updated only when shipped. Partial decision owners remain active and cross-linked; design validation does not establish completed refactor or full MVP acceptance.

## Risks

Parser substitution, YAML permissiveness, source/bundle location changes and missed dynamic paths can alter behavior despite valid TypeScript imports. Internal source paths can have unknown external consumers; compatibility covers the public CLI and durable formats, while documented source/launcher relocation requires a host upgrade step rather than a permanent old directory or a general library API. Preserving parser differences bounds behavioral risk; explicit path migration keeps the final ownership clear and requires corresponding installation evidence.
