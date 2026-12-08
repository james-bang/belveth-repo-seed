---
type: Decision
title: "Markdown module composition"
decision_status: implemented
---

English | [中文](2026-09-22-markdown-module-composition.zh.md)

## Problem

The [document-bundle retirement](../simplification/2026-11-11-optional-document-bundles-retirement.md) replaces this record's Reference, Guide, Testing and Postmortem delivery clauses. Those clauses describe the earlier composition; independent rule ownership, host-fact preservation, explicit adoption and safe-withdrawal rationale remains applicable to retained capabilities.

The [Notes/i18n decoupling decision](2026-09-22-notes-i18n-decoupling.md) partially supersedes this record’s mandatory bilingual Notes and i18n-retention requirements. Those clauses describe the original composition; current language forms and exit rules belong to that decision. The independent lifecycle, history, ownership and adoption rationale below remains active.

File inventories and parallel document categories made capability selection harder than the writing task. Architecture and subsystem references shared one purpose, while tutorials, recipes and contributor setup all taught tasks. Skill discovery also cannot be controlled by a Markdown capability switch.

## Decision

The [accepted design](../../../../docs/records/source-import/README.md?ref=af8e9179fc9ab8525572757438f1696c43573d8c&path=docs%2Frecords%2Fsource-import%2Fdesigns%2F2026_09_22-01-Markdown%E6%A8%A1%E5%9D%97%E5%BC%95%E5%85%A5%E4%B8%8E%E6%B8%90%E8%BF%9B%E5%BC%8F%E6%8A%AB%E9%9C%B2%E8%AE%BE%E8%AE%A1.md#archive "git show af8e9179fc9ab8525572757438f1696c43573d8c:docs/records/source-import/designs/2026_09_22-01-Markdown模块引入与渐进式披露设计.md") uses public documentation rules and all supplied skills as foundation, with six optional modules: Reference, Guide, Testing, Notes, Postmortem and i18n. Each has a directory and entry Markdown. Project AGENTS requires only the entries it uses; entries route the agent to task-specific rules and templates. Background links do not adopt a capability. No parser, runtime loader, installer or checkbox registry is added.

Reference owns architecture, local contracts and behavior lookup. Guide owns tutorials, recipes and contributor operations, preserving retry, cleanup, recovery and data protection. Testing owns accepted evidence and policy; shared skills select checks for a change. Notes owns decisions and lifecycle, Postmortem owns incident evidence, and i18n owns bilingual maintenance. Existing facts and decision history keep their owners; templates never replace verified content.

Notes requires explicit i18n adoption and active-record coverage. Other content modules require only foundation. All skills remain available but their invocation and task conditions remain binding; extended translation remains manual-only. Exact specialist links to optional Notes or i18n materials are conditional references, not mandatory foundation dependencies. The architecture checker still validates their real target ownership and rejects every other undeclared dependency. The public link checker tolerates only those exact absent references when the corresponding entry is absent; delivered targets and adopted module links still require valid files and anchors. Semantic review must establish actual adoption from project instructions; file presence does not establish it.

Markdown requirements guide agent work, but do not execute configuration changes. The agent follows module instructions to preserve and configure actual commands, scanning and registrations. Removing an entry does not remove tool configuration or historical obligations. The internal module inventory remains delivery metadata, not the user activation interface.

## Alternatives considered

**One Project module:** couples system description, development operations and test policy despite their distinct outputs. Separate ownership lets a project introduce only the required documents.

**Each topic or audience as a capability:** creates competing entry points without independent obligations. Document types and audience-specific templates remain inside their owning module.

**Automatic dependency activation or a Markdown parser:** hides project choices and creates a second configuration protocol. Explicit requirements and missing-dependency diagnostics keep the composition visible.

**Exempt all skill links:** conceals broken references and real dependencies. A fixed source-and-target list for two specialized workflows preserves the rest of the checks.

## Consequences

Projects introduce modules through ordinary instructions and links, then read deeper material for the current task. Unadopted files can remain on disk. This is instruction-based progressive disclosure, not runtime skill isolation. Static checks cannot prove agent behavior or translation quality.

The [earlier capability decision](2026-09-17-pluggable-capabilities.md), [writing-contract decision](2026-09-16-module-writing-contracts.md), [minimal adoption decision](2026-09-18-minimal-capability-adoption.md) and [rollout decision](2026-09-18-capability-rollout.md) are partially superseded in taxonomy, skill ownership and user entry. They remain active for independent delivery, compatibility, content and lifecycle rationale. No record qualifies for complete consolidation or archival. Notes, frozen-history, attribution, provenance and maintenance-ownership decisions retain their independent obligations.

## Verification

The [implementation record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmarkdown-modules%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/markdown-modules/acceptance.md") owns current commands, results, content mapping and unverified behavior. Earlier acceptance remains evidence of its recorded revision only. Design approval and passing static links do not prove a real agent followed the intended journey.
