---
description: "Consolidate Repo Seed at the repository root while preserving host data, source notices and actual delivery boundaries."
---

# Single root package

English | [中文](2026-11-12-single-root-package.zh.md)

## Summary

The repository becomes the single @belveth/repo-seed package. Source, assets, tests, build settings and source licenses move from packages/repo-seed to the root. The repo-seed command and installed host destinations remain unchanged. Actual Notes, project configuration and frozen history stay at their existing root paths.

- Date: 2026-11-12.
- Status: approved; atomic root migration validated; complete recovery acceptance pending.
- Baseline: 9df0c5d; the worktree and index were clean.
- Owner: [root-package proposal](../../.agents/notes/proposed/architecture/2026-11-12-single-root-package.md).

## Table of Contents

- [Ownership and layout](#ownership)
- [Package and installation settings](#package-settings)
- [Documentation and licenses](#documentation-and-licenses)
- [Migration and protection](#migration-and-protection)
- [Batches](#batches)
- [Acceptance limits](#acceptance-limits)

<a id="ownership"></a>

## Ownership and layout

The root owns src/, assets/, tests/, scripts/maintenance/, docs/, licenses/, build.mjs, tsconfig.json, vitest.config.ts and package.json. The dist/ and .artifacts/ directories remain ignored generated output. Root .agents remains a real host directory; references and skills point to ../assets/references and ../assets/skills. Configuration and all actual Notes retain their root locations. The executable package-path calculation keeps the existing src/dist-to-parent relationship without adding discovery or fallback.

One root package.json owns dependencies, bin, package metadata, scripts and the publication allowlist. Package name, version, Node requirement and repo-seed command retain their existing values. The allowlist retains dist, src, assets, license texts, the product README and necessary build metadata; it excludes project AGENTS, docs, scripts, tests, actual .agents data, externals and validation output. Root project instructions must not become installed tool instructions.

<a id="package-settings"></a>

## Package and installation settings

Remove the workspace self-dependency, package-filter forwarding and the child test:all delegation that would recurse at the root. Preserve existing public check names as small local aliases where required. One root TypeScript configuration covers src, tests, maintenance scripts and the test-runner configuration, with a negative type-error control for maintenance code. Rebuild the lockfile with one importer and preserve dependency versions where possible.

Keep pnpm-workspace.yaml only for the existing allowBuilds.esbuild installation policy; remove its packages list. The filename does not justify retaining a second package. Verify the pinned pnpm version with a frozen-lockfile install in a clean independent checkout. No new plugin, registry, runtime alias or alternate configuration format is introduced.

## Documentation and licenses

Root README combines the product installation and command contract with source-development guidance. Preserve the existing quick-start YAML and Markdown recipes and public anchors such as adopt-modules, validation and configuration-layout. Links in the published README must resolve within shipped material; repository-only navigation uses explicitly source-checkout paths rather than broken installed links. Preserve project-specific AGENTS instructions while merging the child package's source/test ownership rules, and omit root AGENTS from publication.

Move the existing GPL product LICENSE to root. The former root MIT LICENSE is byte-identical to licenses/DSH-MIT.txt; the former root NOTICE is byte-identical to licenses/DSH-NOTICE.txt. Retain those exact bytes under licenses, carry the product provenance NOTICE to root and update only obsolete location wording. The move does not relicense MIT-derived materials or change the separately retained historical package. Verify license retention by content mapping, not by requiring the old root LICENSE path to remain MIT.

## Migration and protection

Capture status, index, protected file hashes, source notices, original snapshot refs, actual Note paths and delivery bytes before writing. Preserve unrelated changes if any appear; use fixed per-batch staging manifests. Move tracked source and update active imports, links, configuration paths, packaging fixtures, CI and read-only alias checks together. Frozen Notes and retained raw engineering evidence are excluded from rewriting. Historical Git revision/path/query/fragment citations retain their original references.

Retain the existing ignored acceptance reports by moving .artifacts to root. Preserve local dependency and build output in task-owned temporary storage until the new root install works, then remove only those superseded caches. Installed host source links still use node_modules/@belveth/repo-seed/src; existing hosts keep configuration, adopted resources, Notes, seals, Git registration and recovery refs. Deep repository checkout paths change; document that source-developer migration separately from downstream package installation.

## Batches

Each batch follows Plan, Do, Check and Act, receives independent Fresh Review, resolves findings and commits only its explicit scope. No push or publication is included.

| Batch | Plan and Do | Check and Act |
|---|---|---|
| 0 | Record baseline and approved design; audit partial supersession | Baseline docs, bilingual design/Note checks, independent review and design commit |
| 1 | Atomically move the product to root; merge metadata, README and source notices; update scopes, aliases, code and acceptance paths | Root install/build, docs, types, Node/domain tests and real package acceptance; source notices, host data and installed resource comparison; review and scoped commit |
| 2 | Close current ownership records and developer migration guidance; complete independent recovery and publication-boundary acceptance | Unfiltered test:all, all adoption/lifecycle identities, ordinary clone, trusted archive history, package exclusion and source/installed reading checks; final review, named cached pairs and commit |

The atomic implementation batch keeps each committed layout runnable. Additional fixes stay within the owning batch; no intermediate compatibility directory is retained merely to split moves across commits.

## Acceptance limits

Success means one package.json and lockfile importer, no workspace self-dependency, no active checkout dependency on packages/repo-seed, correct root aliases, one shared source, preserved host settings/actual Notes/frozen bytes and notices, and a real tarball that excludes repository-owned material. Existing check identities and negative controls remain covered, including early setup failures, scoped metadata checks, input/write boundaries, pairing recovery and archive forgery.

Report executed platform and dirty-tree provenance. Filesystem discovery and static checks do not prove actual Agent compliance, translation quality, remote CI or unsupported platforms. No real model requests, push or release are included.

## Dev Note

None.
