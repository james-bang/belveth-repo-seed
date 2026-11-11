# Agent Note: Domain-owned host maintenance manifests

Status: implemented

English | [中文](2026-11-09-domain-manifest-layout.zh.md)

## Problem

A retired package name still owns the apparent location of current documentation and bilingual configuration. Hosts customize these manifests, and confirmation recovery and Git merging consume their declared scope. Renaming a directory without updating those readers or protecting existing host settings would change behavior beyond its apparent scope.

## Decision

Markdown scan scope and document budgets live under .agents/config/docs; bilingual scope lives under .agents/config/i18n. Their filenames and independent schemas remain unchanged. Root instances configure this repository; [CLI assets](../../../../packages/repo-seed/assets) remain the single editable source of host templates. Seed, verification, briefs, cached checks and pairing merge read the corresponding domain path.

The [host procedure](../../../../packages/repo-seed/README.md#configuration-layout) requires existing adopters to move their actual manifests, review any destination conflict and repair adopted links. Seed and lint reject any remaining root .belveth directory, including dry-run, mixed layouts and Wiki-only projects, before initialization writes. It preserves existing new-path files. Readers use the new locations without old-path fallback. Wiki-only initialization receives configuration, the shared contract and Pack without shared documentation materials.

Configuration relocation does not change project-relative content paths, document sidecars, Git confirmation objects, snapshot refs, archive formats or frozen Notes. Ordinary clones recover committed confirmation text using the same history. The [source-import closure](../process/2026-11-09-source-import-closure.md) keeps migration ledgers, originals, patches and registered evidence frozen; historical paths remain observations of their recorded versions. Non-frozen historical Markdown receives only necessary navigation repairs. The accepted MVP design retains its historical layout and implementation limits.

This partially supersedes path-retention clauses in the [unified CLI](2026-11-09-unified-knowledge-cli.md) and [Legacy package](2026-09-23-legacy-package.md) decisions. Their fixed domain selection, installed-tool boundary, host ownership, explicit Git registration and history-preservation rationale remains useful. Both stay active; no Note is archived or deleted.

## Alternatives considered

**Retain the package-name directory:** avoids a host move but leaves current domain configuration named after a retired implementation.

**Read both locations or automatically seed new defaults beside old files:** creates precedence ambiguity and can conceal a host's custom scope. Require an explicit move and reject old inputs before writes.

**Merge every manifest into config.yml:** expands the top-level schema and couples independently maintained domain semantics. The directory move needs no new configuration abstraction.

The [collaboration configuration decision](2026-11-10-agent-collaboration-config.md) supersedes only this record's root-home choice. Domain separation, independent manifest schemas, explicit migration and history preservation remain active.

## Consequences

Current paths describe their responsibilities. Existing adopters must move configuration and update references before enabling the new shared-material workflow; seed does not perform that migration. A destination conflict requires a deliberate merge. A path move alone does not authorize translation confirmation, archive edits or Git driver registration. [The execution record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdomain-manifest-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/domain-manifest-layout/acceptance.md") owns PDCA, independent review and actual validation limits.

## Current configuration owner

The [document-foundation decision](../../proposed/architecture/2026-11-11-document-foundation-refactor.md) replaces this record’s configuration-directory and separate-file clauses in batch 6: runtime values now belong to .agents/repo-seed-config.yml, with independently validated docs/i18n sections. Explicit migration, host ownership, content-relative paths and frozen-history obligations remain in force. This record retains the rationale for those boundaries.
