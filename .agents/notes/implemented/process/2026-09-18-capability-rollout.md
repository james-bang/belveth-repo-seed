---
type: Decision
title: "Stable capability rollout and host-owned facts"
decision_status: implemented
---

English | [中文](2026-09-18-capability-rollout.zh.md)

## Problem

The [document-bundle retirement](../simplification/2026-11-11-optional-document-bundles-retirement.md) replaces this record's Reference, Guide, Testing and Postmortem delivery clauses. Those clauses describe the earlier composition; independent rule ownership, host-fact preservation, explicit adoption and safe-withdrawal rationale remains applicable to retained capabilities.

The [Notes/i18n decoupling decision](2026-09-22-notes-i18n-decoupling.md) partially supersedes this record’s mandatory bilingual Notes and i18n-retention requirements. Those clauses describe the original composition; current language forms and exit rules belong to that decision. The independent lifecycle, history, ownership and adoption rationale below remains active.

The [Markdown composition decision](2026-09-22-markdown-module-composition.md) partially supersedes this record’s module taxonomy, skill ownership and adoption entry. Its independent requirements and historical evidence remain valid within their recorded scope.

Optional content and development methods cannot be independently adopted while their rules require bilingual tools or fixed fact-template paths. Rewriting module prose during adoption hides those dependencies, and copying a seed archive manifest can replace host-owned historical seals.

## Decision

Ordinary content modules, base-docs and development methods depend only on the public foundation. Notes retains its required i18n dependency and frozen bilingual triplet contract. The [module inventory](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Flegacy-modules.json#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/legacy-modules.json") declares ownership and required dependencies; [capability verification](../../../../scripts/maintenance/verify-capabilities.ts) checks its mechanical relations separately from source provenance and semantic review.

Stable module rules, skills, templates, tools and companion materials are copied unchanged. Host AGENTS binds actual architecture, contributor instructions, checks, decision ownership and selected maintenance rules. Root navigation and the two scope manifests belong to the host. Fact templates remain distinct from individually identified generated pages; existing facts and history are not overwritten.

Notes history and its archive manifest belong to the host. New projects start empty; existing projects retain their bytes and seals. Only the archive workflow appends seals. The Notes-owned isolated workflow uses its own required toolchain, so it runs after adoption without migration material or development methods. Historical ignore keeps inbound links and frozen verification; it does not create a monolingual Notes mode.

## Alternatives considered

**Keep per-host prose adapters:** obscures missing obligations and creates divergent upgrade material. Byte comparisons instead require defects to be fixed at their module owner.

**Require base-docs for development methods:** confuses templates with evidence and imposes locations on existing projects. Explicit links to real host facts provide the needed evidence without the template package.

**Copy or regenerate the archive manifest during adoption:** can erase historical identity. Preserve existing seals and use a trusted pre-change Git baseline to detect simultaneous record-and-manifest changes.

## Consequences

The [second-batch plan](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_18-03-%E7%AC%AC%E4%BA%8C%E6%89%B9%E8%83%BD%E5%8A%9B%E6%8E%A8%E5%B9%BF%E5%AE%9E%E6%96%BD%E8%AE%A1%E5%88%92.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_18-03-第二批能力推广实施计划.md") extends the [minimal-combination decision](2026-09-18-minimal-capability-adoption.md) without replacing its stable-material or scope rationale. The [adoption decision](2026-09-15-cross-language-adoption.md) is partially superseded in mandatory composition only; source independence, host command preservation and attribution remain active. Writing contracts and Notes lifecycle retain their own obligations. No existing seed record qualifies for deletion or archival merely because combinations expand.

The [overall capability decision](2026-09-17-pluggable-capabilities.md) owns the implemented architecture, replacement and exit rules. This batch's adoption results do not prove protection retained after removal; the [lifecycle record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-lifecycle%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-lifecycle/acceptance.md") owns that separate evidence and its remaining gaps. Full reference-language material and tool dependencies remain supplied; there is no installer, plugin runtime or configuration inheritance.

## Verification

The [adoption workflow](../../../../tests/acceptance/adoption/acceptance.ts) compares stable files across minimal and full combinations in new and existing Python hosts. It records real operations, generated-page origins, expected failures and checker bypass controls. The [semantic review](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-rollout%2Fsemantic-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-rollout/semantic-review.md") covers preserved requirements, methods, counterexamples and retention judgments. Mechanical checks establish neither semantic completeness nor arbitrary host compatibility; executed results and limitations belong to the dated capability-rollout report.
