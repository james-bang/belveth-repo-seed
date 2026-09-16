---
description: "Select modules for a new or existing target project, preserve its own facts and history, and verify the result without upstream snapshots."
---

# Adopt the seed modules

English | [中文](adoption.zh.md)

## Summary

Select modules for a new or existing target project, preserve its own facts and history, and verify the result without upstream snapshots.

## Table of Contents

- [Select files](#section-1)
- [Merge host configuration](#section-2)
- [Route selected rules](#section-3)
- [Checks and provenance](#section-4)
- [Initialize and validate](#section-5)

<a id="section-1"></a>

## Select files

Use [modules.json](modules.json) as the file and dependency checklist. The entry/shared/i18n foundation accompanies every content module. Notes brings its rules, archive skill and tools; development methods bring the three skills plus base document templates. Copy selected directories and shared helpers once. Preserve LICENSE and NOTICE: for a new project copy them; for an existing project keep its own license and merge the complete seed LICENSE and NOTICE (including attribution and the upstream license text) into its notices. Keep only the empty archive rules and manifest on initial Notes adoption; do not copy seed implemented notes.

<a id="section-2"></a>

## Merge host configuration

For a new repository, establish its README, AGENTS, package identity, business commands and Git baseline. For an existing project, first inspect and preserve its README, AGENTS, package identity, existing scripts, CI, business tests and decision records; merge navigation and rules rather than replacing these owners. Merge documentation dependencies from seed package.json without changing their ranges; preserve host dependencies and resolve conflicts explicitly. In a new tools-only package copy the seed lockfile; with an existing package regenerate and review the merged lockfile. Copy tsconfig and Vitest config only if absent; otherwise add the selected tools to the host configuration or use separately named tool configs. Do not overwrite an existing test or lint command: use docs:lint/docs:test:tools aliases and update every caller when needed.

<a id="section-3"></a>

## Route selected rules

Merge links to selected module READMEs into the host entry. Treat docs templates as instructions to fill, not project facts. Rewrite optional-module links to the host owner or remove them with their conditional branch when not selected. In particular, without Notes remove its mandatory read/write/archival branches from root and shared skills; retain no archive command. Selected methods must be independently readable; no DSH product branch or source snapshot is required. Use the existing decision owner when Notes is absent, without adding Notes commands or write obligations. Replace migration-only navigation in adopted READMEs with the local command and rule owners. Never disable broken-link checking to make a partial copy pass.

<a id="section-4"></a>

## Checks and provenance

Compose test:docs from the shared Markdown, budget, skill metadata, pairing and prompt checks, adding the three Notes checks only when selected. Omit verify-migration and seed acceptance commands in the host. Do not copy migration/upstream: the selected rules contain their complete active requirements; immutable originals and adaptation evidence stay in seed. A remaining required link to a source snapshot is an adoption defect, not a link to remove or flatten into plain text. Do not copy migration designs, reports, patches, ledger or acceptance fixtures. Remove source-test files and their fixtures when adopting daily tools only; keep them together when adopting tool development. Adjust Markdown discovery to the host documentation and verify with a broken link in every newly adopted directory.

<a id="section-5"></a>

## Initialize and validate

Install with pnpm install --frozen-lockfile after reviewing the lockfile. Fill the selected templates from real code, commands and operations; update both languages and run verify-translation-pairing --write for each reviewed pair. Commit confirmed content so a fresh clone can recover it. Exercise a one-sided edit, inspect gen-translation-brief, synchronize and confirm the pair, then recover the former text through its recorded Git blobs and confirm it again. First-time Notes adoption starts with an empty manifest and a real Git baseline; never overwrite a project’s existing Notes or frozen manifest; preserve existing ADR/RFC records without inventing old alternatives or converting them automatically. Exercise a proposed-to-implemented transition, archive the completed record, and prove frozen edits fail; retain DSH_ARCHIVE_BASE_REF for trusted pre-change CI comparison. Run documentation checks and the host business tests separately, report outcomes and missing evidence. [Acceptance implementation](scripts/adoption-acceptance.ts) exercises Notes, Guide without Notes, all modules, and development methods without Notes, each as a new and an existing Python CLI project. Existing fixtures commit README, AGENTS, business commands, RFC and license/attribution before adoption, then verify preservation. This covers a dependency-free Python project with a tools-only Node package; it does not prove arbitrary package/configuration merges, remote CI or publication platforms.

## Dev Note

None.
