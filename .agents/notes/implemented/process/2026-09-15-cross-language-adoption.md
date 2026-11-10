# Agent Note: Cross-language module adoption

Status: implemented

English | [中文](2026-09-15-cross-language-adoption.zh.md)

## Problem

The [Notes/i18n decoupling decision](2026-09-22-notes-i18n-decoupling.md) partially supersedes this record’s mandatory bilingual Notes and i18n-retention requirements. Those clauses describe the original composition; current language forms and exit rules belong to that decision. The independent lifecycle, history, ownership and adoption rationale below remains active.

A reusable seed must distinguish host facts from templates and its own migration machinery. Copying the whole seed into a host can impose absent-module rules or replace business commands with documentation checks.

## Decision

Content modules use the shared documentation methods, while host code keeps its own language and verification commands. The [minimal-combination decision](2026-09-18-minimal-capability-adoption.md) partially supersedes mandatory bilingual composition: public documentation and Guide can be adopted without i18n. The [capability-rollout decision](2026-09-18-capability-rollout.md) extends independent adoption to the other ordinary content modules and development methods; Notes retains i18n. Module adoption follows an explicit checklist. [Repository maintenance tools](../../../../scripts/maintenance/README.md) and [adoption fixtures](../../../../packages/repo-seed/tests/acceptance/adoption/README.md) have separate source owners; the [source-import archive](../../../../docs/records/source-import/README.md#archive) retains historical evidence. Git pairing drivers are configured explicitly, never by dependency installation.

## Alternatives considered

**Start from a complete sample and extract modules:** not selected because sample assumptions can leak into templates and independently selected combinations still require proof. Each module is adapted and verified before combination acceptance.

**Ship DSH generators and TypeScript business-document checks:** not selected because they bind host adoption to a product runtime or language. Source references remain available; hosts supply their own business checks.

## Consequences

Adoption requires reviewed configuration merging and filling templates. Source snapshots remain seed evidence; adopted methods are self-contained under the [independent-methods decision](2026-09-16-independent-adopted-methods.md). Mechanical checks do not prove semantic fidelity or business correctness; the Python fixture demonstrates the distinction. The [Notes lifecycle](2026-09-15-notes-lifecycle.md) remains independently authoritative for frozen records.

## Verification

The [adoption workflow](../../../../packages/repo-seed/tests/acceptance/adoption/acceptance.ts) covers selected combinations, clean dependency installation, business regression and checker bypass controls. The [release report](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Ffirst-release%2Ffinal-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/first-release/final-acceptance.md") owns executed evidence and limits; the [accepted design](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_15-03-%E6%9C%80%E5%90%8E%E4%B8%80%E6%89%B9%E8%BF%81%E7%A7%BB%E4%B8%8E%E9%A6%96%E7%89%88%E9%AA%8C%E6%94%B6%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_15-03-最后一批迁移与首版验收设计.md") owns scope.
