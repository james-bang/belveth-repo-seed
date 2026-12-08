---
type: Decision
title: "Module writing contracts"
decision_status: implemented
---

English | [中文](2026-09-16-module-writing-contracts.zh.md)

## Problem

The [document-bundle retirement](../simplification/2026-11-11-optional-document-bundles-retirement.md) replaces this record's Reference, Guide, Testing and Postmortem delivery clauses. Those clauses describe the earlier composition; independent rule ownership, host-fact preservation, explicit adoption and safe-withdrawal rationale remains applicable to retained capabilities.

The [Markdown composition decision](2026-09-22-markdown-module-composition.md) partially supersedes this record’s module taxonomy, skill ownership and adoption entry. Its independent requirements and historical evidence remain valid within their recorded scope.

A heading skeleton does not tell authors when a document belongs in a module, what conditional facts matter or what evidence establishes completion. Shared writing rules cannot replace these module-specific judgments.

## Decision

Subsystems, Guide, Cookbook and Postmortem each own a bilingual SCHEMA for writing and review. The documentation instructions route authors there; module READMEs provide reader navigation and templates supply starting structure. Guide has separate tutorial and reference templates. Shared prose, evidence and bilingual rules retain their existing owners.

## Alternatives considered

**A global SCHEMA with short module deltas:** adds a rule layer that overlaps the documentation standard. Complete local methods with links to shared rules keep placement and exceptions discoverable together.

**Only README and template prompts:** leaves conditional requirements and completion judgments implicit. Dedicated SCHEMAs explain those judgments without making every possible heading mandatory.

## Consequences

Authors maintain method contracts alongside templates. No semantic checker or automatic synchronization is implied: an author or reviewer must evaluate evidence and missing content. Host code can use any language. The [adoption decision](2026-09-15-cross-language-adoption.md) still owns optional modules and host verification, and the [Notes lifecycle](2026-09-15-notes-lifecycle.md) still owns frozen archives; neither decision is superseded.

## Verification

The [accepted design](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_16-01-%E5%9B%9B%E7%B1%BB%E6%96%87%E6%A1%A3SCHEMA%E4%B8%8E%E6%96%B9%E6%B3%95%E8%92%B8%E9%A6%8F%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_16-01-四类文档SCHEMA与方法蒸馏设计.md") defines scope. [Distillation evidence](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fschema%2Fschema-distillation.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/schema/schema-distillation.md") distinguishes upstream rules, example-derived judgments and seed conventions. The [exercise and acceptance record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fschema%2Fschema-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/schema/schema-acceptance.md") records independent module reviews, actual operations and verification limits; structural checks alone do not establish semantic completeness.
