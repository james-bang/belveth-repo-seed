---
type: Decision
title: "Flat module layout"
decision_status: proposed
---

English | [中文](2026-12-08-flat-module-layout.zh.md)

## Problem

The Foundation directory contains shared operations, application delivery, and most of the Docs and i18n implementations. A module's entry can be small even when its code, materials, and tests have a distinct owner. This makes it hard to locate a change or remove one product capability from a build.

## Proposal

Place Formats, Workspace, OKF, Writing, and Adoption alongside Docs, Wiki, Notes, and i18n under `modules/`. Formats owns pure parsing and pairing-record text. Workspace owns project files, configuration reads, and Git. OKF owns the shared format rules and reference. Writing owns common documentation rules and Skills. Adoption owns resource projection, delivered pairing hashes, writes, and root entry integration. Keep the common module and result types at the root of `modules/` and compose the single package in the CLI.

Docs owns its checks and budget command. Wiki owns its Markdownlint adapter. i18n owns bilingual scope, confirmation, snapshots, prompts, and merges. Notes owns decision records and seals. Compose the i18n precheck for new selected bilingual Notes explicitly, using the candidate bytes that Notes seals. Docs, Notes, and i18n request the same Writing resource trees. Wiki and Notes request the same OKF reference.

Land the shared formats and workspace first, then the Docs and Wiki checks, followed by i18n and Notes sealing. Finish with the shared resource and Adoption moves. This proposal refines the physical layout in [Foundation domain boundaries](../../implemented/architecture/2026-11-11-foundation-domain-boundaries.md), [module protocol](../../implemented/architecture/2026-11-14-module-protocol.md), and [shared asset ownership](../../implemented/architecture/2026-11-12-shared-assets-ownership.md).

## Alternatives considered

Moving all of Foundation into one module is a smaller rename. It still leaves capabilities split between their registration and implementation. A dynamic loader would allow third-party installation. The current single package and explicit static composition already cover the required combinations.

## Acceptance criteria

A real installed package can adopt Docs, Notes, and Wiki separately, preserve the host entry and resource paths, and compare adopted resources. Builds with Docs or i18n removed can run their remaining modules. The selected bilingual seal, a Git merge, and a resource refresh from an old installation verify the affected boundaries.

## Risks

Moving package paths changes some links in adopted copies and the manually registered Git driver path. Review the resource diff, preserve host edits, and register the new driver path. Plain imports must stay acyclic. Delivered pairing hashes must reflect the final projected bytes even when the host selects only Docs or Notes.
