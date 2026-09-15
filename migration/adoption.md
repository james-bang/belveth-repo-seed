---
description: "Select modules, merge their required files into a host repository, and verify the resulting project without DSH."
---

# Adopt the seed modules

English | [中文](adoption.zh.md)

## Summary

Select modules, merge their required files into a host repository, and verify the resulting project without DSH.

## Table of Contents

- [Select files](#section-1)
- [Merge host configuration](#section-2)
- [Route selected rules](#section-3)
- [Checks and provenance](#section-4)
- [Initialize and validate](#section-5)

<a id="section-1"></a>

## Select files

Use [modules.json](modules.json) as the file and dependency checklist. The entry/shared/i18n foundation accompanies every content module. Notes brings its rules, archive skill and tools; development methods bring the three skills plus base document templates. Copy selected directories and shared helpers once. Keep only the empty archive rules and manifest on initial Notes adoption; do not copy seed implemented notes.

<a id="section-2"></a>

## Merge host configuration

Keep the host README, AGENTS, package identity, existing scripts, CI and business tests. Merge documentation dependencies from seed package.json without changing their ranges; preserve host dependencies and resolve conflicts explicitly. In a new tools-only package copy the seed lockfile; with an existing package regenerate and review the merged lockfile. Copy tsconfig and Vitest config only if absent; otherwise add the selected tools to the host configuration or use separately named tool configs. Do not overwrite an existing test or lint command: use docs:lint/docs:test:tools aliases and update every caller when needed.

<a id="section-3"></a>

## Route selected rules

Merge links to selected module READMEs into the host entry. Treat docs templates as instructions to fill, not project facts. Rewrite optional-module links to the host owner or remove them with their conditional branch when not selected. In particular, without Notes remove its mandatory read/write/archival branches from root and shared skills; retain no archive command. Keep DSH product branches conditional. Replace migration-only navigation in adopted READMEs with the local command and rule owners. Never disable broken-link checking to make a partial copy pass.

<a id="section-4"></a>

## Checks and provenance

Compose test:docs from the shared Markdown, budget, skill metadata, pairing and prompt checks, adding the three Notes checks only when selected. Omit verify-migration and seed acceptance commands in the host. Keep the source .txt references reached by selected methods under migration/upstream, preserving bytes; they are evidence, not host instructions. Do not copy migration designs, reports, patches, ledger or acceptance fixtures. Remove source-test files and their fixtures when adopting daily tools only; keep them together when adopting tool development. Adjust Markdown discovery to the host documentation and verify with a broken link in every newly adopted directory.

<a id="section-5"></a>

## Initialize and validate

Install with pnpm install --frozen-lockfile after reviewing the lockfile. Fill the selected templates from real code, commands and operations; update both languages and run verify-translation-pairing --write for each reviewed pair. Commit confirmed content so a fresh clone can recover it. Notes starts with an empty manifest and a real Git baseline; retain DSH_ARCHIVE_BASE_REF for trusted pre-change CI comparison. Run documentation checks and the host business tests separately, report outcomes and missing evidence. [Acceptance implementation](scripts/adoption-acceptance.ts) exercises the Notes, Guide-without-Notes and full combinations on a Python CLI host.

## Dev Note

None.
