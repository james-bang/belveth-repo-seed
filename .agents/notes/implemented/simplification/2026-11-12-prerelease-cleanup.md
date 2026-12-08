---
type: Decision
title: "Prerelease plans and compatibility cleanup"
decision_status: implemented
---

English | [中文](2026-11-12-prerelease-cleanup.zh.md)

## Problem

An unpublished product with no users carries upgrade guides, retired-configuration probes and completed design plans. These materials imply support commitments and parallel sources of current behavior that the project does not have.

## Decision

Current behavior belongs to the package README, project architecture, source, delivered rules and active decisions. Completed design files and the obsolete MVP/plugin proposals are removed from the working tree. Their original texts remain at af8e917. The proposals are withdrawn; their unimplemented Wiki content/index and plugin acceptance are not declared complete or carried as product promises. The [unified CLI decision](../architecture/2026-11-09-unified-knowledge-cli.md) retains the rationale for ordinary composition without a plugin framework.

Only .agents/repo-seed-config.yml is read. Old .belveth and split-manifest probes, their migration diagnostics and old-layout relocation exercises are removed. Current YAML validation, unmerged-index rejection, host file preservation, pairing recovery and frozen-history protections remain. The configuration declares `checks` explicitly. Init selects defaults only when it creates a configuration. Existing code repositories can adopt Repo Seed for the first time; that capability is separate from upgrading an earlier product version.

Build uses pnpm run build without the build:cli forwarding alias. Internal cli.ts and dist/cli.js describe the command-line interface; the product package and user command are @belveth/repo-seed and repo-seed.

This partially refines the [root-package](../architecture/2026-11-12-single-root-package.md), [product-identity](../architecture/2026-11-10-repo-seed-product-identity.md), [shared-foundation](../architecture/2026-11-11-document-foundation-refactor.md) [source-import placement](../process/2026-11-10-source-import-documentation-home.md), [domain configuration](../architecture/2026-11-09-domain-manifest-layout.md) [collaboration configuration](../architecture/2026-11-10-agent-collaboration-config.md) and [root collaboration entry](../architecture/2026-11-10-root-collaboration-entry.md) decisions. Their independent package, dependency, attribution, host-ownership and recovery rationale remains active. No implemented Note is archived or deleted; two obsolete proposals are removed because current decisions retain their applicable rationale and no separate rejection guardrail remains useful.

## Alternatives considered

**Keep old-version upgrade instructions and configuration probes:** has no recipient before release and adds paths, diagnostics and test fixtures unrelated to current input.

**Keep completed plans beside current architecture:** preserves direct access but creates competing descriptions after implementation. Git retains the original plans; current architecture and active decisions own behavior and rationale.

## Consequences

Old experimental layouts receive no special detection or migration path. Current configuration errors still fail through the consuming entry. LICENSE and NOTICE, delivered resources, original engineering evidence, frozen Notes and existing snapshot refs retain their identities. Real-Agent behavior, translation quality and remote CI remain separate verification questions; retiring a plan supplies no new evidence for them.

## Verification

Full local test:all passed all 8 checks with no skips: 159 Node tests, 274 domain tests, ordinary-clone recovery, Notes protection and installed-package checks. All 12 adoption identities and 66 lifecycle identities match the pre-cleanup baseline. Protection checks preserve 117 license, resource, raw-evidence and frozen files and 1634 original snapshot refs.

The complete run covers af8e917 plus the implementation changes. Final README trimming and this verification record receive documentation and named staged-pair checks afterward; no executable behavior changes after the complete run. Evidence is local Linux execution, without a model request, remote CI, push or publication.
