---
type: Decision
title: "Domain-owned host maintenance manifests"
decision_status: implemented
---

English | [中文](2026-11-09-domain-manifest-layout.zh.md)

## Problem

A retired package name still owns the apparent location of current documentation and bilingual configuration. Hosts customize these manifests, and confirmation recovery and Git merging consume their declared scope. Renaming a directory without updating those readers or protecting existing host settings would change behavior beyond its apparent scope.

## Decision

Markdown scan scope and document budgets belong to the docs section of .agents/repo-seed-config.yml; bilingual scope belongs to i18n, with independent validation. Root instances configure this repository; [CLI assets](../../../../modules/adoption/assets) remain the single editable source of host templates. Initialization, verification, briefs, staged checks and pairing merge read unified configuration from the selected worktree or index.

The [adoption procedure](../../../../docs/guide.md#configuration-layout) binds current configuration and rules. Initialization preserves existing configuration bytes and reads only the one configuration path without probing old layouts. Wiki-only initialization delivers configuration, the shared contract and Pack without shared documentation materials.

Configuration relocation does not change project-relative content paths, document sidecars, Git confirmation objects, snapshot refs, archive formats or frozen Notes. Ordinary clones recover committed confirmation text using the same history. The [source-import closure](../process/2026-11-09-source-import-closure.md) keeps migration ledgers, originals, patches and registered evidence frozen; historical paths remain observations of their recorded versions. Non-frozen historical Markdown receives only necessary navigation repairs.

This partially supersedes path-retention clauses in the [unified CLI](2026-11-09-unified-knowledge-cli.md) and [Legacy package](2026-09-23-legacy-package.md) decisions. Their fixed domain selection, installed-tool boundary, host ownership, explicit Git registration and history-preservation rationale remains useful. Both stay active; no Note is archived or deleted.

The [prerelease cleanup](../simplification/2026-11-12-prerelease-cleanup.md) removes old-layout probes and upgrade obligations; independent configuration ownership and history preservation remain applicable.

## Alternatives considered

**Retain the package-name directory:** avoids a host move but leaves current domain configuration named after a retired implementation.

**Read both locations or automatically seed new defaults beside old files:** creates precedence ambiguity and can conceal a host's custom scope. Require an explicit move and reject old inputs before writes.

**Merge every manifest into config.yml:** expands the top-level schema and couples independently maintained domain semantics. The directory move needs no new configuration abstraction.

The [collaboration configuration decision](2026-11-10-agent-collaboration-config.md) supersedes only this record's root-home choice. Domain separation, independent section schemas and history preservation remain active.

## Consequences

Current paths describe their responsibilities. Host-owned settings and content retain their owners; a resource destination conflict requires a deliberate merge. A path move alone does not authorize translation confirmation, archive edits or Git driver registration. [The execution record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdomain-manifest-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/domain-manifest-layout/acceptance.md") owns PDCA, independent review and actual validation limits.

## Current configuration owner

The [document-foundation decision](2026-11-11-document-foundation-refactor.md) replaces this record’s configuration-directory and separate-file clauses: runtime values belong to .agents/repo-seed-config.yml, with independently validated docs/i18n sections. Host ownership, content-relative paths and frozen-history obligations remain in force. This record retains the rationale for those boundaries.
