---
description: "Maintain one shared rule source while separating host configuration, Notes records and frozen history."
---

# Shared assets and host ownership

English | [中文](2026-11-12-shared-assets-ownership.zh.md)

## Summary

Flatten packaged assets, place Notes guidance under references/notes, and let this repository read shared references and Skills through two relative directory symlinks. Host configuration, actual Notes and sealed history remain real project-owned files. Other projects continue receiving regular copied resources.

- Date: 2026-11-12.
- Status: implemented; batches 0–3 passed PDCA, independent Fresh Review and scoped validation.
- Baseline: 5fc0973; the working tree was clean before this task.
- Decision owner: [shared-ownership decision](../../.agents/notes/implemented/architecture/2026-11-12-shared-assets-ownership.md).

## Table of Contents

- [Ownership](#ownership)
- [Reading and safety](#reading-and-safety)
- [Migration](#migration)
- [Batches and PDCA](#batches-and-pdca)
- [Verification](#verification)
- [Acceptance limits](#acceptance-limits)

## Ownership

The target assets tree contains references/, skills/, wiki/, repo-seed-config.yml and the asset README triplet. References/notes owns format, classification, implemented-record maintenance and archival guidance. Executable enforcement stays in src/modules/notes. A small Notes entry binds that shared guidance to the host record tree; initial archive state is created only for a new Notes host with no records or prior seals. Missing manifests on existing record trees remain errors.

The root .agents directory remains real. Only .agents/references and .agents/skills point to ../packages/repo-seed/assets/references and ../packages/repo-seed/assets/skills. The root configuration keeps its actual scope and input choices; the packaged configuration remains a default template. Proposed, implemented, rejected and archived records stay under .agents/notes. All existing archive files, including AGENTS.md and manifest.json, retain their paths and bytes.

Shared rules have one editable source. Root Notes entries contain links and host bindings rather than another copy of the rules. Existing archived instructions remain historical evidence. The Wiki starter tree still installs at content.dir, not under the shared reference directory.

## Reading and safety

Shared source Markdown resolves relative links from its physical authored location; copied installation material receives host-relative links through the existing delivery conversion. This repository selects physical shared source paths in docs/i18n scope and active document links, so worktree and cached checks inspect each shared pair once without changing the general Markdown resolver. Copied hosts keep their own explicit scope. Agents discover the existing Skill names and are directed to canonical shared sources for relative navigation.

Only selected read-only translation inputs may traverse symlinks whose final real path remains inside the selected project. Configuration loading and resource writes retain their current symlink rejection. Outside-project targets, dangling links and cycles fail; init must not write through the shared aliases. Package source trees remain regular files and do not gain symlinks.

## Migration

First inventory adopted copies and preserve any substantive host change before replacing them. Normalize location-dependent links, compare actual content and review every other difference. Remap only moved configuration paths while retaining host settings. Keep real records, frozen archive bytes, license notices and all existing pairing snapshot refs. Update active inbound links and pairing records; do not repair historical outbound links or rewrite raw retained engineering evidence.

For existing installed hosts, upgrading the dependency does not replace adopted files. Review and install the new references/notes guidance, update active entry and Skill links, and retain actual Notes, configuration and archive state. The root symlinks are a development arrangement for this repository, not a new requirement for downstream hosts. Validate the copied-host path separately.

## Batches and PDCA

Each batch defines its scope, implements it, executes the relevant checks, receives independent Fresh Review, addresses findings and commits only its manifest. Review findings and validation limits are retained with the owning decision; no batch pushes or publishes.

| Batch | Plan and implementation | Check and commit condition |
|---|---|---|
| 0 | Record baseline, protected files, adopted differences and this design | Baseline documentation check, design review, bilingual confirmation and scoped design commit |
| 1 | Flatten foundation/ and modules/ into references/, skills/, notes/, wiki/ and root default configuration; update active references | Documentation, type and tool checks; real package acceptance; compare unchanged installed resource identities and bytes where applicable |
| 2 | Move Notes guidance into references/notes; reduce host entries; initialize only missing archive state; update Skills and migration guidance | Notes format, tree and seal regressions; English/bilingual lifecycle and adoption acceptance; protected-history comparison |
| 3 | Replace root references/ and skills/ copies with relative symlinks; adapt read-only input and link handling; update current documentation and decision | Full unfiltered test:all, real clone aliases and recovery, copied-package acceptance, invalid-input controls, protected files and refs, final independent review and commit |

## Verification

The unfiltered test:all passed all eight checks with 161 Node tests, 274 domain tests and zero skips. All 12 adoption and 66 lifecycle identities match the baseline. Linux ordinary clone, committed symlink modes, cached source pairs, shared input reads, rejection controls and real copied-package installation passed. Protected files, original snapshot refs and actual Note paths are preserved; details belong to the decision record. Final documentation and cached checks cover the closing record edits.

## Acceptance limits

Success means one physical shared source, host configuration with preserved scope semantics, custom values and explicit input choices, plus unchanged frozen history, discoverable Skills with unchanged invocation restrictions, valid shared and installed links, checked shared bilingual pairs and successful actual package and clone workflows. Negative controls must reject broken links, stale pairs, outside-project reads and writes through symlinks. Existing adoption and lifecycle scenario identities remain covered.

Filesystem discovery and metadata checks establish accessible reading entries, not actual model compliance or translation quality. No model requests, remote CI, push or publication are included. Symlink clone evidence is reported for the executed platform; other platforms are not inferred from it.

## Dev Note

None.
