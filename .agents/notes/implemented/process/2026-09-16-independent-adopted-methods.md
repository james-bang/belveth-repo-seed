---
type: Decision
title: "Independent adopted methods"
decision_status: implemented
---

English | [中文](2026-09-16-independent-adopted-methods.zh.md)

## Problem

A project cannot use shared methods independently when their operative rules delegate to another product's history or assume its paths, hooks and architecture. Conditional prefaces alone leave conflicting instructions inside the workflow, while product-specific checker exceptions can change a project's validation results.

## Decision

Adopted rules and skills contain their complete reusable methods and necessary rationale. Project-specific commands, branches, hooks and facts come from the target project's actual owners. The seed retains complete upstream originals and clause-level adaptations in the pinned [source archive](../../../../docs/records/source-import/README.md#archive); adopted projects retain licensing without requiring that source corpus.

The shared [seed-design-agent-tools method](../../../../modules/writing/assets/skills/seed-design-agent-tools/SKILL.md) covers model-facing tool definitions, Skill design and context loading. Its separate task trigger makes these rules discoverable without loading broader documentation guidance. It ships with common methods independently of Notes and i18n; its upstream text requires no product-specific adaptation. The root task route points to that single source, while the [import record](../../../../docs/records/source-import/README.md#2026-11-12--agent-experience) owns the revision and license evidence. This adds guidance, without a new runtime capability or checker.

Language switchers use relative counterpart links. Pairing has no upstream repository URL or generated-filename exceptions; source discovery does not assume every lib directory is generated. Notes validate their own tree and current format without forbidding a project's separate RFC tree or inheriting another repository's historical cutoff date. Existing historical records can remain in their own system instead of inventing missing alternatives to convert them.

## Alternatives considered

**Keep product branches behind a general applicability preface:** leaves local mandatory instructions and assumed guarantees for the reader to filter, so it does not make methods independently usable.

**Ship a source-reference package with every adopted module:** preserves explanations with less rewriting, but makes projects carry another product's historical context. Complete distilled methods plus source evidence in the seed preserve both independent use and traceability.

**Configure absolute language-switcher URLs:** adds configuration for external README rendering outside the current repository-reading use case. Relative links work within the repository and across branches; external publishing support can be designed when needed.

**Fold model-facing interface design into documentation or prose guidance:** loses its distinct task trigger and loads unrelated material. A separate common Skill adds one discovery entry while keeping the full rules available on demand.

## Consequences

Distillation requires per-clause review to preserve conditions, exceptions and examples; a smaller file or green test count is not sufficient. Absolute upstream switcher support and product-specific exemptions are intentionally removed. Compatibility identifiers and the documentation toolchain remain, while shared methods use the project's own verification commands.

The [adoption decision](2026-09-15-cross-language-adoption.md), [Notes lifecycle](2026-09-15-notes-lifecycle.md) and [module writing contracts](2026-09-16-module-writing-contracts.md) remain active: module selection, trusted archive baselines and local SCHEMAs still constrain changes. This decision refines source independence, not those mechanisms; none is fully superseded or archived.

## Verification

The [accepted design](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_16-02-DSH%E4%B8%9A%E5%8A%A1%E5%8E%BB%E8%80%A6%E4%B8%8E%E9%80%9A%E7%94%A8%E6%96%B9%E6%B3%95%E6%89%93%E7%A3%A8%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_16-02-DSH业务去耦与通用方法打磨设计.md") owns scope. [Clause-level distillation](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdecoupling%2Fdecoupling-distillation.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/decoupling/decoupling-distillation.md") records original requirements, retained methods and capability changes. The [acceptance record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdecoupling%2Fdecoupling-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/decoupling/decoupling-acceptance.md") distinguishes actual checks, new/existing-project exercises, semantic review and uncovered environments.

The seed-design-agent-tools import is checked against its fixed upstream text. Package acceptance compares the installed host copy with the repository source; common-resource selection preserves that text with neither, either or both optional Notes/i18n capabilities selected. These checks do not establish Agent invocation or improved model output.
