# Agent Note: One CLI for project knowledge maintenance

Status: implemented

English | [中文](2026-11-09-unified-knowledge-cli.zh.md)

## Problem

Separate Wiki and Legacy packages duplicate installation, routing and delivery state. Retaining a generic module registry for a fixed composition creates a second description of files and dependencies. Host configuration, confirmation history and frozen Notes nevertheless require continuity.

## Decision

`@belveth/repo-seed` provides `repo-seed init`, aggregate `repo-seed lint`, pairing confirmation and archive sealing, with specialized i18n and budget operations. Each rule has one implementation that receives an explicit host root. The finite `checks` field selects built-in domains; host settings use the `docs` and `i18n` sections of `.agents/repo-seed-config.yml` under the [foundation decision](2026-11-11-document-foundation-refactor.md). Old configuration without `checks` stays Wiki-only. Notes remain usable without i18n.

Resources have one editable source in [assets](../../../../packages/repo-seed/assets). Seed creates missing files, adapts actual resource links and preserves existing host files. Root instructions are merged explicitly; installation and checks never register Git settings. Repository-only resource verification checks actual delivery, while exit preflight retains historical protections without a general dependency traversal.

Wiki initialization alone installs the [OKF reference](../../../../packages/repo-seed/assets/.agents/references/okf.md) at the same host-relative path, .agents/references/okf.md. The Pack routes readers to it from the project root for any configured Wiki location. Local JSON Schemas remain separate inputs to lint.

Pack resources are ordinary Markdown/YAML files whose relative paths mirror the generated content tree; seed uses plain data and functions, without a mapping manifest, template engine or custom-Pack interface. The [CLI contract](../../../../packages/repo-seed/README.md) and [Pack contract](../../../../packages/repo-seed/assets/packs/codebase-wiki/.belveth/SCHEMA.md) own current configuration, static rules and manual entrance integration. Generic plugins remain proposed. Selected upstream behavior tests, local contract tests and independent installed-package checks provide different evidence; the [test mapping](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-tests-20260923%2Fupstream-cases.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-tests-20260923/upstream-cases.md") records retained and excluded cases. Permission-dependent skips are uncovered cases, and mechanical validation does not prove Agent workflow completion or content quality.

This supersedes the separate routing, package build, generated-material and generic registry clauses in the [Legacy packaging](2026-09-23-legacy-package.md), [maintenance ownership](../process/2026-09-21-capability-maintenance-ownership.md) and [capability composition](../process/2026-09-17-pluggable-capabilities.md) decisions. Their installed-tool boundary, source attribution, host ownership and safe-exit rationale remains active. None is fully superseded; frozen records remain unchanged.

The [integration design](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_11_09-01-Legacy%E5%90%91CLI%E6%95%B4%E5%90%88%E4%B8%8E%E9%80%80%E5%BD%B9%E6%96%B9%E6%A1%88.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_11_09-01-Legacy向CLI整合与退役方案.md") and [execution record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md") own migration scope and evidence. Current source maintains the Node.js 24 CLI; the old Node.js 22/MIT package remains reproducible from its recorded source and retained local tarball. Removing current Legacy source does not assert that earlier distributed versions have no users or terminate an unknown support commitment. No package publication is performed.

The [fixed MVP proposal](../../proposed/architecture/2026-10-16-belveth-mvp-integration.md) remains proposed: substantive Wiki content and a maintenance-commit index are separate work. The [headless proposal](../../proposed/process/2026-09-22-open-knowledge-headless-reuse.md) retains its extraction rationale, without introducing a plugin interface here.

The [product identity decision](2026-11-10-repo-seed-product-identity.md) owns the Repo Seed name, package and init command. This record continues to own fixed composition, domain selection, host boundaries and the alternatives above.

## Alternatives considered

**Keep two packages behind one command:** preserves duplicate build, release and resource state without an identified independent maintenance requirement.

**Introduce a temporary public Legacy API:** adds a contract only to remove it after migration. Direct internal functions suffice.

**Delete history-sensitive operations with the old entry:** loses staged-input checks, clone recovery, safe merge and archive protection that callers still need.

## Consequences

Internal callers and manually adopted instructions must move together. Installed acceptance, real Git histories and withdrawal tests protect boundaries that unit tests cannot establish alone. Scope selection is not authorization to remove data or disable historical obligations. Partial results retain findings and report execution failure with exit 2; ordinary lint leaves host files, the index and refs unchanged.
