---
type: Decision
title: "Shared document foundation"
decision_status: implemented
---

English | [中文](2026-11-11-document-foundation-refactor.zh.md)

## Problem

Coupling reusable formats to Wiki and mixing parsing with project policies hide dependency direction. Treating i18n as an upper domain obscures its support for configured Wiki, Notes and project-document paths. Duplicated blob hashing and consumer-owned resource mechanisms make extraction prone to changes in parsing, installation paths and persistent formats.

## Decision

The [project architecture](../../../../docs/architecture.md) defines one package with foundation and product modules. Foundation owns Markdown, YAML, Schema, OKF, i18n, configured document checks, Skills metadata, configuration loading, resource delivery, repository access and diagnostics. Wiki and Notes retain their domain rules under `modules/wiki/` and `modules/notes/`. Host configuration supplies actual scopes and policy values, consolidated into `.agents/repo-seed-config.yml`: existing root fields plus `docs` and `i18n` sections. The shared file belongs to foundation; each capability validates its section, and adoption/withdrawal must preserve other sections.

Configured i18n entries load their inputs through foundation; no separate operations facade is needed. The CLI parses arguments, supplies package paths, composes selected ordinary calls and presents results. Foundation's runner independently executes supplied calls without importing modules. Module-specific resource plans retain their own owner; generic file adaptation and initialization belong to foundation. Ordinary functions suffice without a plugin registry, service container or general utility directory. Imports trigger no checks and write no files, Git refs or configuration. Ordinary checks preserve host text, index, refs and Git configuration; explicit init, confirm, apply, merge and seal retain their contracted write scopes and trusted archive baselines.

Preserve both current Markdown parsing semantics, strict i18n sidecars, Note formats and frozen-history behavior. Shared foundation use does not require every document to satisfy OKF. Host locations outside the declared configuration migration, runtime example bodies and public CLI behavior remain stable. The source tree has foundation, modules, CLI and the package-location anchor. Old top-level i18n, Wiki, Notes, checks, Skills and operations implementations are removed; module docs/examples follow code ownership, and the shell launcher stays with the i18n capability at `foundation/src/i18n/merge-translation-pairing-driver.sh`, without a separate package bin directory. Initialization must not rewrite host configuration silently. Configuration has one template/writer and reads only .agents/repo-seed-config.yml; document sidecars and frozen ledgers remain separate data.

This decision partially replaces placement clauses in [Wiki runtime ownership](2026-11-10-wiki-runtime-ownership.md) and [script responsibilities](../process/2026-09-22-script-responsibility-layout.md). Their orchestration, provenance, diagnostics, direct-call, repository-only testing and host-preservation rationale remains active. The [unified CLI](2026-11-09-unified-knowledge-cli.md) and [test-maintenance](../testing/2026-11-10-test-maintenance-scope.md) obligations continue. The [Notes/i18n independence decision](../process/2026-09-22-notes-i18n-decoupling.md) continues to own single-language Notes, explicit bilingual withdrawal/readoption and frozen-history protection. Foundation placement makes bilingual maintenance reusable, not mandatory. Aggregate check selection does not define or cancel content scope. Configuration placement and separate-file clauses partially supersede the [domain-manifest decision](2026-11-09-domain-manifest-layout.md) and [collaboration-config decision](2026-11-10-agent-collaboration-config.md). Their host ownership and frozen-history rationale remains active; neither record is archived or deleted. No existing Note is fully superseded, archived, deleted or rejected.

The implemented [foundation domain boundaries](2026-11-11-foundation-domain-boundaries.md) refine internal ownership and dependencies. This decision continues to own the shipped configuration, parser, host-preservation and delivery guarantees.

The [shared i18n resource decision](2026-11-11-i18n-resource-ownership.md) refines material placement and configured terminology/template selection without replacing these foundation guarantees.

The [prerelease cleanup decision](../simplification/2026-11-12-prerelease-cleanup.md) owns removal of completed plans and old-version upgrade procedures. This record retains its independent architecture, host-ownership and history rationale.

## Alternatives considered

**Keep everything under its current direct consumer:** minimizes path changes but leaves a reusable format subordinate to Wiki and keeps mechanisms mixed with maintenance policy.

**Create separate packages, a plugin protocol or a universal document object:** adds public contracts and coupling without a current consumer requiring them. One package with explicit imports expresses the required dependencies.

**Converge parsers or migrate every document to OKF during extraction:** changes Frontmatter, links, i18n structure or Note formats while obscuring whether regressions come from placement or behavior. Those changes require their own design and evidence.

**Keep i18n as an upper domain or activate it inside every domain:** obscures shared protocols and can duplicate checks. Keep one configured bilingual scope, with fixed CLI composition calling foundation once per pair.

**Make assets mirror foundation:** changes host-delivered paths even though the static resource tree already has its own owners and direct mapping.

## Verification

The following results record the foundation refactor. Current documentation delivery and its reduced acceptance matrix follow the [bundle-retirement decision](../simplification/2026-11-11-optional-document-bundles-retirement.md).

The unfiltered [complete acceptance](../../../../tests/acceptance/all.mjs) passes all eight commands, including all 26 adoption combinations and 74 lifecycle scenarios with no skipped tool cases. Dependency tests enforce inward runtime/type imports and an acyclic graph; parser tests retain the distinct GFM and OKF Frontmatter semantics. CLI regression tests cover findings, partial coverage, independent failure aggregation and resource-write failures.

Configuration tests and real Git probes distinguish worktree, stage-0 and unmerged index entries and preserve the index and refs during read-only operations. The root conversion preserves every configured value and its ordering. Installed-package checks compare actual source/resource bytes; launcher installation and baseline upgrade verify explicit registration and unavailable-runtime conflicts. Shared-section withdrawal/readoption and local lint's global archive protection retain positive and effective negative controls.

Frozen Notes, attribution, eight runtime example files, golden output and all 1005 existing pairing snapshot refs retain their baseline bytes or object identities. These checks establish software behavior on the tested local platform; they do not establish translation quality, remote CI, publication, other platforms or complete Wiki/MVP acceptance.

## Consequences

Parser substitution, YAML permissiveness, source/bundle location changes and missed dynamic paths can alter behavior despite valid TypeScript imports. The project is unpublished and has no old users requiring compatibility; current CLI and persistent formats are maintained by source and tests. Preserving parser differences bounds behavioral risk; real package installation acceptance verifies current source and launcher paths.
