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
- [Bind facts and route tasks](#section-3)
- [Configure scopes and checks](#section-4)
- [Initialize and validate](#section-5)
- [Acceptance coverage](#section-6)

<a id="section-1"></a>

## Select files

Use [modules.json](modules.json) for files, dependencies and checks. The shared foundation supplies public documentation rules, three writing skills, Markdown tools and shared technical support. Guide, Subsystems, Cookbook, Postmortem, base-docs and development-methods can each be selected independently on that foundation. Notes requires i18n; no other module requires an optional capability. i18n supplies bilingual rules, the translation skill and tools, including the invocation-metadata check used by that skill. Copy each selected directory and shared file once.

For public documentation alone, select the foundation; for monolingual guides, add Guide; for bilingual guides, add Guide and i18n. Keep delivered rules, skills, module README/SCHEMA, templates, tools and their reference documentation unchanged. Copy a selected template to a new project document and fill it with verified facts. Supplied reference materials retain both language versions and their sidecars; those files do not impose translation duties on a monolingual host. Root entries, project documents and tool configuration belong to the host. Do not remove requirements or flatten missing links to make a combination pass.

Retain LICENSE and NOTICE: copy both for a new project; keep an existing project's license and merge seed's full LICENSE and NOTICE, including attribution and upstream license text, into its notices. Notes adoption copies rules and tools, not seed’s active records or frozen history. Initialize an empty archive manifest only when the host has none; preserve existing records and seals byte for byte. The archive manifest is host history, not replaceable module material.

<a id="section-2"></a>

## Merge host configuration

For a new repository, establish its README, AGENTS, package identity, business commands and Git baseline. For an existing project, first inspect and preserve its README, AGENTS, package identity, existing scripts, CI, business tests and decision records; merge navigation and rules rather than replacing these owners. Merge documentation dependencies from seed package.json without changing their ranges; preserve host dependencies and resolve conflicts explicitly. In a new tools-only package copy the seed lockfile; with an existing package regenerate and review the merged lockfile. Copy tsconfig and Vitest config only if absent; otherwise add the selected tools to the host configuration or use separately named tool configs. Do not overwrite an existing test or lint command: use docs:lint/docs:test:tools aliases and route callers through the host entry when needed.

<a id="section-3"></a>

## Bind facts and route tasks

The root AGENTS names adopted capabilities and routes tasks to their rules. Bind behavior to actual source and interfaces, operations to host commands and tests, and decisions to the existing owner. For each content module, link its SCHEMA; keep project content navigation in the host README. For development methods, bind actual architecture, contributor instructions, applicable checks and decision ownership through explicit AGENTS links. Existing locations are valid; the base-docs templates are optional. Keep templates separate from generated fact pages, record their source and fact evidence, and never replace an existing owner with an unfilled template. With i18n, link its maintenance contract and the configured bilingual scope. Resolve missing facts explicitly: an unfilled template is not a fact binding. Preserve existing ADR/RFC records without inventing old alternatives or converting their history. Ordinary content and development methods do not introduce Notes or i18n obligations. The host entry binds those rules only when selected.

<a id="section-4"></a>

## Configure scopes and checks

Configure include and ignore in scripts/markdown/markdown-scope.manifest.json to cover the adopted reference materials and actual host documents. Link and paragraph checks share that scope; scripts/markdown/doc-budgets.manifest.json separately owns standing-document budgets. Do not narrow the scope to hide broken adopted materials. Verify each added document directory with a deliberate broken link.

When i18n is selected, configure include, ignore and excluded in scripts/i18n/translation-pairing.manifest.json. Include selects English source paths and their translated/sidecar companions; ignore removes material from active scanning without forbidding retained pairs; excluded retains its stricter prohibition on translations and sidecars. For example, include ["docs/guide/**/*.md"], ignore [] and excluded [] requires bilingual guides while the root README can remain monolingual. Pair checks, confirmation, briefs, merges and link-locale checks use that same scope. Include all active Notes in bilingual scope. Use historical ignore for frozen Notes while retaining inbound-link checks and archive verification; excluded cannot replace ignore because it forbids retained triplets.

Compose test:docs from the selected checks in the module manifest. Public documentation requires link, paragraph and budget checks; i18n adds pairing, prompt and translation-skill metadata checks. Notes adds its own three checks. Preserve host business commands and declare documentation aliases in the host package; module prose is not rewritten to rename commands. Do not add verify-migration, verify-capabilities or migration acceptance commands to the host. The Notes-owned lifecycle workflow can run in its adopted toolchain. Selected rules must be complete without migration/upstream or other migration material; provenance, designs, reports, patches, ledger and acceptance fixtures stay in seed. Removing a required source link is not a repair. Keep source tests and their fixtures together when adopting tool development.

<a id="section-5"></a>

## Initialize and validate

Install with pnpm install --frozen-lockfile after reviewing the lockfile. Fill new project documents from real source, commands and operations, and execute every documented procedure. Compare stable delivered material with seed to ensure adoption did not rewrite its contracts. Run documentation checks and host business tests separately, reporting outcomes and missing evidence.

For in-scope bilingual content, review both languages and run verify-translation-pairing --write for each pair. Commit confirmed content so a fresh clone can recover it. Exercise a one-sided edit, inspect gen-translation-brief, synchronize and confirm the pair, recover former text through recorded Git blobs, and validate a composed pairing merge. Prove missing counterparts and unavailable baselines fail, while monolingual content outside the declared scope does not require pairing. A green record does not replace semantic review.

When first adopting Notes, establish an empty manifest and a real Git baseline; preserve any existing Notes and frozen manifest. Exercise proposed-to-implemented rewriting, full and partial supersession, rejected-record retention or deletion, and archive a qualifying completed record. Prove frozen body, triplet, location and seal changes fail, including simultaneous body-and-manifest forgery against the trusted pre-change baseline. Completion alone is not an archive criterion. Retain DSH_ARCHIVE_BASE_REF for trusted pre-change CI comparison. This Notes workflow does not establish that removing Notes or i18n preserves all continuing obligations.

<a id="section-6"></a>

## Acceptance coverage

[Acceptance implementation](scripts/adoption-acceptance.ts) uses unchanged stable materials for every tested combination in new and existing Python CLI hosts: public documentation, each ordinary content module with and without i18n, base-docs with and without i18n, development methods alone and with i18n or Notes, Notes with its required i18n, and all modules. Each host compares every stable file, rejects unselected material/checks, and preserves existing entries, business commands, fact owners, RFC history, license and attribution.

Content exercises cover new public behavior, executed input-rejection recipes, and an explicitly labeled boolean-defect postmortem. Base templates remain unchanged while generated pages have individual source and fact records. Development-method exercises use engineering facts outside the base-docs paths. Notes-only hosts run the Notes-owned lifecycle and frozen-protection workflow; existing-host samples retain sealed history.

The fixtures cover a dependency-free Python project with a tools-only Node package; they do not establish arbitrary package/configuration merges, remote CI, publication platforms or translation quality. Capability exit and retained protection after removal require separate lifecycle acceptance. Mechanical results and semantic review provide separate evidence; dated reports belong under the [migration records](records/).

## Dev Note

None.
