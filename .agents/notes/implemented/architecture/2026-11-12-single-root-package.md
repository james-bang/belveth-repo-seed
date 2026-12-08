---
type: Decision
title: "Single root package"
decision_status: implemented
---

English | [中文](2026-11-12-single-root-package.zh.md)

## Problem

A one-product repository maintains two package manifests, a workspace self-dependency and forwarding commands. The directory boundary adds path and documentation ownership work while the installed package already has an explicit delivery allowlist.

## Decision

The repository root is the @belveth/repo-seed package, following the [project architecture](../../../../docs/architecture.md). One manifest, lockfile importer and TypeScript project own product code, tests and maintenance. Root checks run without workspace recursion. pnpm-workspace.yaml retains only the esbuild installation policy. Shared references and Skills use root aliases into assets; configuration, actual Notes and frozen history retain their existing paths as real files or directories. The package excludes root project instructions and private material.

The running package’s manifest supplies the version reported by both `repo-seed --version` and `repo-seed resources diff`. Package acceptance builds and installs a tarball with a changed version in a temporary directory, then checks both commands against that version. [Package acceptance](../../../../tests/acceptance/package.ts)

This partially refines the [package decision](2026-09-23-legacy-package.md), [shared-source decision](2026-11-12-shared-assets-ownership.md), [product identity](2026-11-10-repo-seed-product-identity.md) and [maintenance layout](../process/2026-11-09-test-and-maintenance-layout.md). Their independent installation, host ownership, naming, shared-source identity, write restrictions, lifecycle and recovery rationale remain active. Changing the checkout layout does not fully supersede or archive them.

The [prerelease cleanup decision](../simplification/2026-11-12-prerelease-cleanup.md) owns removal of completed plans and old-version upgrade procedures. This record retains its independent architecture, host-ownership and history rationale.

## Alternatives considered

**Keep a single-package workspace:** retains duplicate manifests and path forwarding without a second product.

**Move code but keep separate runtime manifests:** preserves the ownership ambiguity.

**Copy root host instructions into the package:** distributes this project's data references to unrelated hosts. One root manifest and an explicit publication allowlist preserve the actual boundary.

**Keep a separate source-license directory:** two source texts can live intact under contributor headings in the existing provenance NOTICE. A separate directory adds navigation and package entries without a distinct responsibility. Original text bytes remain required; dropping them or replacing them with links is not this consolidation.

## Consequences

Source development uses root commands and node dist/cli.js; installed hosts continue using repo-seed and their existing installation paths. Deep source-checkout paths change. Root README combines product and development guidance while installed links remain within shipped material. Root GPL licensing and the exact original MIT and DSH attribution texts embedded in NOTICE preserve their respective ownership; consolidation does not relicense them.

## Verification

Batches 0–2 completed PDCA, independent review and scoped commits. Root pnpm 11.7.0 frozen installation, build, types, 161 Node tests and 274 domain tests passed with no skips. All 8 test:all checks passed on Linux with Node 24.15.0. Adoption retained all 12 case identities and 66 lifecycle identities; ordinary clone, trusted archives, package exclusions and installed README links passed. The first full run exposed one stale relative maintenance path in adoption preflight; its targeted case and the subsequent complete run passed after correction.

All 61 shared/Wiki delivery paths and bytes match the baseline. Checks preserved original frozen Notes and raw evidence, 108 existing active Note files, 1503 original snapshot refs, host selections and mapped license texts. The complete run covered the implementation commit plus the two acceptance changes; final documentation and lifecycle updates received documentation and named staged-pair checks. Local execution does not establish real Agent behavior, translation quality, remote CI or untested platform support. No model request, push or publication was performed.
