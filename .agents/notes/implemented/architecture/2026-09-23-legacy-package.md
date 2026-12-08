---
type: Decision
title: "Independently installable legacy tools"
decision_status: implemented
---

English | [中文](2026-09-23-legacy-package.zh.md)

## Problem

Independently installed documentation tools need to locate host configuration, files and Git without treating the installation directory as the project. Reusable rules also need a delivery boundary that preserves host ownership and repository history.

## Decision

Installed tools own executable code and dependencies; hosts own adopted instructions, content, configuration and Git history. The [unified CLI decision](2026-11-09-unified-knowledge-cli.md) owns current package routing and delivery. Its one package replaces the separate Legacy executable and generated materials; historical source remains in Git archives without an old-version support commitment. The [original design](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_23-03-Legacy%E7%8B%AC%E7%AB%8B%E5%8C%85%E4%B8%8E%E6%89%8B%E5%8A%A8%E6%8E%A5%E5%85%A5%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_23-03-Legacy独立包与手动接入设计.md") describes the earlier release boundary.

Resources are maintained under `foundation/assets`, runtime code under `cli/`, `foundation/src/` and `src/modules/`. Root instructions link to package sources; root references and Skills point to the package source; Notes entries bind shared guidance under references/notes. Other hosts keep independently adopted copies. Actual Notes and frozen archives retain root ownership. Host settings remain project-relative in the `docs` and `i18n` sections of `.agents/repo-seed-config.yml`, following the [foundation decision](2026-11-11-document-foundation-refactor.md); no host scripts directory is required. The root package manifest owns product and maintenance dependencies without a self-dependency. Repository exit checks preserve the caller's working directory.

DSH remains a completed source import: licenses and NOTICE preserve identity and adopted commits; historical ledger entries and source patches stay frozen. Git, decisions and tests maintain current behavior. Any deliberate new DSH import records its own provenance. The [source-import closure decision](../process/2026-11-09-source-import-closure.md) closes ongoing CLI/OpenKnowledge target and patch maintenance while retaining its evidence and attribution.

The source-location clauses in the [responsibility decision](../process/2026-09-22-script-responsibility-layout.md) and [maintenance decision](../process/2026-09-21-capability-maintenance-ownership.md) follow these owners. Their independent responsibility, attribution and lifecycle rationale remains applicable; no historical Note is wholly superseded by packaging alone.

The [shared-ownership decision](2026-11-12-shared-assets-ownership.md) owns this repository's physical shared sources, Notes guidance separation and confined read-only aliases. Other hosts retain their own adopted files and configuration; the independent contracts in this record remain active.

The [single-root package decision](2026-11-12-single-root-package.md) owns the checkout location, root manifest and publication boundary. This record retains its independent product, host-data and recovery rationale.

## Alternatives considered

**Historical archive only:** does not preserve operational use.

**Execution only inside the seed checkout:** does not provide independent installation.

**Copy tools and materials into every host:** permits source ownership but makes tool upgrades and dependency maintenance manual. Installed tools better fit independent reuse.

**Automated adoption commands:** require selection, write and conflict semantics outside independent packaging. Manual adoption preserves module selection.

## Verification

[Package and lifecycle evidence](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-package%2F20260923-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-package/20260923-acceptance.md") records independent installation, manual adoption, language variants and failure cases. The [final integration record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-package%2F20260923-final-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-package/20260923-final-acceptance.md") verifies source pairing and historical recovery in a real clone that preserves generated aliases and does not inherit private snapshot refs.

[Host configuration acceptance](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-package%2F20260923-host-config.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-package/20260923-host-config.md") records the new manifest locations, installed guide links and adoption without a host scripts directory.

## Consequences

Changing paths requires coordinated updates to source and copied materials; completed DSH provenance stays frozen. Workspace-only checks cannot establish that runtime dependencies and resources reach installed users; tarball and clone checks protect that boundary. Runtime commands leave the installed package unchanged. Historical evidence and frozen Notes remain protected. Copied host materials require manual review and merging when tool versions change.
