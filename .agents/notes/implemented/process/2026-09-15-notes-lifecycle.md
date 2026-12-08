---
type: Decision
title: "Notes lifecycle and archive baseline"
decision_status: implemented
---

English | [中文](2026-09-15-notes-lifecycle.zh.md)

## Problem

The [Notes/i18n decoupling decision](2026-09-22-notes-i18n-decoupling.md) partially supersedes this record’s mandatory bilingual Notes and i18n-retention requirements. Those clauses describe the original composition; current language forms and exit rules belong to that decision. The independent lifecycle, history, ownership and adoption rationale below remains active.

The seed needs durable decision rationale and a way to retire records without silently rewriting history. An archive hash file alone cannot detect edits to both the archived text and that hash file.

## Decision

Notes use OKF Markdown with `type: Decision` and a `decision_status` that matches the lifecycle directory. Notes owns the lifecycle, six classes and section rules. The host chooses bilingual scope separately. The [project entry](../../../../AGENTS.md) enables the requirement to record non-trivial changes and names the owner for new decisions; [Notes rules](../../../../modules/notes/assets/references/notes/README.md#when-to-write-one) define stopping new records while retaining existing maintenance and archive protection. Their dedicated checks run in test:docs. Local archive checks compare with HEAD; CI supplies the pull request base or push-before commit through DSH_ARCHIVE_BASE_REF. Missing or unreadable event baselines fail rather than falling back to the checked commit.

Empty archive classes may be absent because Git does not store empty directories. The verifier checks the archive tree and hashes for every record. A new archive group requires an implemented OKF primary and `archive_date`; the application validates any selected bilingual pair. The trusted pre-change manifest identifies already sealed groups, which the verifier checks by path, bytes and membership. Source history remains in pinned Git snapshots; active records describe the seed itself. The [source-import entrance](../../../../docs/records/source-import/README.md) links historical designs and current decision owners.

## Alternatives considered

**Separate mandatory test:notes:** not selected because it adds another required daily entry point and increases the chance of missed validation. Dedicated Notes commands remain available for diagnosis.

**Keep a separate text header:** duplicates metadata parsing and keeps decision records outside the shared OKF format. YAML frontmatter carries the lifecycle alongside the shared document fields.

**Require all empty class directories:** not selected because a fresh Git clone cannot retain them without placeholders or invented records. Optional empty classes preserve validation of all real archive contents.

## Consequences

The aggregate checks more files. While Notes creation is enabled, meaningful changes require maintained bilingual rationale; stopping creation transfers new decisions to the host owner and leaves existing triplet obligations in force. Archive protection depends on the trusted pre-change baseline; local HEAD alone cannot detect a forgery already committed into HEAD. Frozen outgoing links are historical evidence and remain excluded from ordinary maintenance.

## Verification

The [Notes acceptance workflow](../../../../tests/acceptance/adoption/notes-acceptance.ts) exercises an independent clone, state changes, append-only seals, invalid baselines, and committed content-plus-manifest forgery. The [migration report](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fnotes%2Fnotes-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/notes/notes-acceptance.md") records actual results and platform limits. The [accepted design](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_15-02-%E7%AC%AC%E4%BA%8C%E6%89%B9Notes%E8%BF%81%E7%A7%BB%E5%86%85%E5%AE%B9%E4%B8%8E%E9%AA%8C%E6%94%B6%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_15-02-第二批Notes迁移内容与验收设计.md") owns the full migration scope.
