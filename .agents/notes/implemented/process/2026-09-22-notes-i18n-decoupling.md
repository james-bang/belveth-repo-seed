---
type: Decision
title: "Decouple Notes from i18n"
decision_status: implemented
---

English | [中文](2026-09-22-notes-i18n-decoupling.zh.md)

## Problem

Coupling every Note to continued translation prevents hosts from maintaining English decision records independently, even when only frozen history remains. Decision maintenance and translation have different continuing obligations.

## Decision

The [independence decision](../architecture/2026-11-12-notes-i18n-independence.md) owns current record grouping, archive preparation and retained-attachment exit. The withdrawal and triplet-only archive choices below record the superseded decision. Independent single-language adoption, equal authority during selected bilingual maintenance, trusted history and review requirements remain binding.

The [design](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_22-02-Notes%E4%B8%8Ei18n%E8%A7%A3%E8%80%A6%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_22-02-Notes与i18n解耦设计.md") permits Notes with the public foundation alone. English is authoritative for monolingual Notes; bilingual Notes retain equal authority. The project explicitly selects bilingual scope, and missing files do not trigger a language-mode change.

Before leaving bilingual maintenance, synchronize and commit the active triplets. Remove their Chinese files and sidecars from the worktree, repair links, and maintain the English Notes. Preserve the confirmed translations in reachable Git history. Readoption creates reviewed pairs from current English content before restoring equal authority.

Archives accept an English file or a complete bilingual triplet, using the existing manifest. Existing frozen files remain unchanged. Per-file seals and a trusted pre-change baseline continue to reject deletion, modification and manifest forgery. Neither an archive-format field nor inactive translation attachments are needed.

## Alternatives considered

**English authority throughout bilingual maintenance:** simplifies direction but removes the existing ability to author decisions in either language. English authority applies only during monolingual maintenance.

**Keep inactive translations beside active English Notes:** requires handling divergent lifecycle states and distinguishing stale attachments at archival. Removing active translations after committing a recoverable pair avoids that additional state and its format metadata.

**Remove only the declared dependency:** leaves the triplet format, exit restrictions and acceptance assumptions in force, so it does not establish independent adoption.

## Verification

The [core tests](../../../../modules/notes/tests/archived-agent-notes.spec.ts), [exit tests](../../../../tests/maintenance/capability-exit.spec.ts) and [independent host workflows](../../../../tests/acceptance/adoption/acceptance.ts) cover English-only Notes, bilingual completeness, exit and readoption, mixed archives and trusted-baseline protection. The [implementation record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fnotes-i18n-decoupling%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/notes-i18n-decoupling/acceptance.md") owns executed results and coverage limits; test source alone does not establish a passing run.

## Consequences

After exit, old active translations are available through Git history rather than the worktree. Unsynchronized changes must be resolved before removal, and active links must be repaired. A check against a forged current HEAD cannot replace a trusted pre-change baseline. Translation quality still requires review.

## Related

The [Notes lifecycle decision](2026-09-15-notes-lifecycle.md), [capability decision](2026-09-17-pluggable-capabilities.md), [rollout decision](2026-09-18-capability-rollout.md), [Markdown composition decision](2026-09-22-markdown-module-composition.md) and [cross-language adoption decision](2026-09-15-cross-language-adoption.md) retain authority for their independent implemented responsibilities. This decision partially supersedes their mandatory Notes/i18n composition and triplet-only obligations. Their independent lifecycle, history, ownership and adoption rationale remains relevant, so all remain active; none qualifies for archival or consolidation.
