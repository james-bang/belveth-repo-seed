# Agent Note: Fixed MVP composition for project knowledge

Status: proposed

English | [中文](2026-10-16-belveth-mvp-integration.zh.md)

## Problem

Wiki initialization, documentation methods, Notes and bilingual maintenance need one usable workflow. Designing a general plugin system before exercising that workflow adds abstractions without proving that an Agent can build and maintain useful project knowledge.

## Proposal

The [foundation decision](../../implemented/architecture/2026-11-11-document-foundation-refactor.md) replaces this proposal’s layer and i18n-placement clauses. The proposed substantive Wiki content and maintenance index remain unimplemented acceptance work; this record remains proposed.

The [MVP design](../../../../docs/designs/2026_10_16-01-BelVeth-MVP知识维护设计.md) defines a fixed Wiki, Notes and i18n composition behind `repo-seed`. Separate CLI presentation, application operations, domain modules and shared mechanisms. Each domain owns its rules, resources and file scope; only actual shared mechanisms move into common code.

Deliver substantive content in all five Wiki categories, with an overview and a rebuildable maintenance index. Commit messages own documentation maintenance details; the index points to them. Seed delivers resources, while the adopting Agent integrates the root instructions and builds source-grounded content. Preserve existing host instructions, files, language scope, confirmation records and frozen history.

The [headless framework proposal](../process/2026-09-22-open-knowledge-headless-reuse.md) retains the extraction rationale and earlier delivery evidence. This MVP narrows its next integration step to a fixed composition; plugin interfaces and general composition remain deferred. The [legacy packaging decision](../../implemented/architecture/2026-09-23-legacy-package.md) retains the installed-tool boundary; the unified CLI decision owns its current delivery.

The [Notes/i18n independence decision](../../implemented/process/2026-09-22-notes-i18n-decoupling.md) remains applicable: selecting both for the MVP does not make every Note depend on active bilingual maintenance. Existing ownership and frozen-history rationale remains useful; no implemented Note is fully superseded or eligible for archival by this proposal.

Tool integration is owned by the [unified CLI decision](../../implemented/architecture/2026-11-09-unified-knowledge-cli.md): one domain implementation, one resource source and finite `checks` selection are implemented, preserving persistent data and history formats. The [execution record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md") owns validation and old-version support boundaries. Current Legacy source is removed; this neither terminates every old-product support commitment nor accepts the complete MVP content.

The [document-foundation decision](../../implemented/architecture/2026-11-11-document-foundation-refactor.md) refines the internal format and shared-mechanism boundary, placing formats, i18n, document/Skills checks, configuration and delivery in foundation, with Wiki/Notes under modules and host-configured scopes. The CLI provides fixed wiring without a separate operations layer. The fixed product composition does not require i18n to remain an upper domain. This MVP proposal continues to own substantive Wiki content, maintenance commits and index acceptance.

## Alternatives considered

**Build plugin integration first:** defers the usable workflow while requiring extension interfaces before real use identifies their needs. Keep internal module boundaries and revisit plugins after the MVP.

**Accept only an overview or unfilled Wiki directories:** reduces authoring work but does not meet the required coverage of architecture, modules, flows, concepts and guides.

**Maintain full details in both commits and a separate log:** creates duplicate maintenance records. Keep details in commit messages and allow the generated index to lag until a later maintenance operation.

## Acceptance criteria

Install the built distribution in an independent host and exercise onboarding, substantive Wiki authoring, source-driven refresh, bilingual review and confirmation, Notes transitions and sealing, and maintenance commits with index rebuilding. Verify preservation on repeated initialization and failures for broken links, incomplete pairs and modified frozen records. The full design owns the command and acceptance details; this Note reports no product implementation or runtime result.

## Risks

Fixed composition postpones general extension, while default bilingual content requires semantic review beyond mechanical checks. Shared file or Git mechanisms must not erase domain-specific scope or confirmation rules. Design acceptance and successful document checks do not prove the integrated MVP works.
