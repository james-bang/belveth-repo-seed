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

Notes owns the lifecycle, six classes and section rules. The [OKF format decision](../architecture/2026-12-08-notes-okf-format.md) defines the metadata for active and newly sealed records. The host chooses bilingual scope separately. The [Notes recording decision](2026-12-08-notes-decision-recording.md) supersedes this record’s writing threshold. This project adopts the default writing rules through its [generated Notes entry](../../../../AGENTS.md). The [Notes rules](../../../../modules/notes/assets/references/notes/README.md#stop-creating-notes) define stopping new records while retaining existing maintenance and archive protection. Their dedicated checks run in test:docs. Local archive checks compare with HEAD; CI supplies the pull request base or push-before commit through DSH_ARCHIVE_BASE_REF. Missing or unreadable event baselines fail rather than falling back to the checked commit.

Empty archive classes may be absent because Git does not store empty directories. The verifier checks the archive tree and hashes for every record. For a new archive group, the application validates any selected bilingual pair. The trusted pre-change manifest identifies already sealed groups, which the verifier checks by path, bytes and membership. Source history remains in pinned Git snapshots; active records describe the seed itself. The source-import entrance (`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/source-import/README.md'`) links historical designs and current decision owners.

## Alternatives considered

**Separate mandatory test:notes:** not selected because it adds another required daily entry point and increases the chance of missed validation. Dedicated Notes commands remain available for diagnosis.

**Require all empty class directories:** not selected because a fresh Git clone cannot retain them without placeholders or invented records. Optional empty classes preserve validation of all real archive contents.

## Consequences

The aggregate checks more files. Stopping new Note creation transfers new decisions to the host’s chosen owner. Existing Notes retain their maintenance obligations. Archive protection depends on the trusted pre-change baseline; local HEAD alone cannot detect a forgery already committed into HEAD. Frozen outgoing links are historical evidence and remain excluded from ordinary maintenance.

## Verification

The [Notes acceptance workflow](../../../../tests/acceptance/adoption/notes-acceptance.ts) exercises an independent clone, state changes, append-only seals, invalid baselines, and committed content-plus-manifest forgery. The migration report (`git show '511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/notes/notes-acceptance.md'`) records actual results and platform limits. The accepted design (`git show '7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_15-02-第二批Notes迁移内容与验收设计.md'`) owns the full migration scope.
