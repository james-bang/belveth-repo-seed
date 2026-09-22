# Agent Note: Decouple Notes from i18n

Status: proposed

English | [中文](2026-09-22-notes-i18n-decoupling.zh.md)

## Problem

Notes requires i18n even when a host only needs English decision records or retains frozen history. The triplet requirement combines decision maintenance with continuing translation obligations.

## Proposal

The [design](../../../../migration/designs/2026_09_22-02-Notes与i18n解耦设计.md) permits Notes with the public foundation alone. English is authoritative for monolingual Notes; bilingual Notes retain equal authority. The project explicitly selects bilingual scope, and missing files do not trigger a language-mode change.

Before leaving bilingual maintenance, synchronize and commit the active triplets. Remove their Chinese files and sidecars from the worktree, repair links, and maintain the English Notes. Preserve the confirmed translations in reachable Git history. Readoption creates reviewed pairs from current English content before restoring equal authority.

Archives accept an English file or a complete bilingual triplet, using the existing manifest. Existing frozen files remain unchanged. Per-file seals and a trusted pre-change baseline continue to reject deletion, modification and manifest forgery. Neither an archive-format field nor inactive translation attachments are needed.

## Alternatives considered

**English authority throughout bilingual maintenance:** simplifies direction but removes the existing ability to author decisions in either language. English authority applies only during monolingual maintenance.

**Keep inactive translations beside active English Notes:** requires handling divergent lifecycle states and distinguishing stale attachments at archival. Removing active translations after committing a recoverable pair avoids that additional state and its format metadata.

**Remove only the declared dependency:** leaves the triplet format, exit restrictions and acceptance assumptions in force, so it does not establish independent adoption.

## Acceptance criteria

Independent hosts must exercise English-only Notes without i18n materials, bilingual updates and failures, exit and readoption, and mixed single-file and triplet archives. Frozen-file deletion and content-plus-manifest forgery must fail against a trusted pre-change baseline, including after a clean clone. The design records the full acceptance requirements; no implementation evidence is claimed here.

## Risks

After exit, old active translations are available through Git history rather than the worktree. Unsynchronized changes must be resolved before removal, and active links must be repaired. A check against a forged current HEAD cannot replace a trusted pre-change baseline. Translation quality still requires review.

## Related

The [Notes lifecycle decision](../../implemented/process/2026-09-15-notes-lifecycle.md), [capability decision](../../implemented/process/2026-09-17-pluggable-capabilities.md), [rollout decision](../../implemented/process/2026-09-18-capability-rollout.md), [Markdown composition decision](../../implemented/process/2026-09-22-markdown-module-composition.md) and [cross-language adoption decision](../../implemented/process/2026-09-15-cross-language-adoption.md) retain their current implemented authority. This proposal would replace only their mandatory Notes/i18n composition and triplet-only obligations. Their independent lifecycle, history, ownership and adoption rationale remains relevant; no record qualifies for archival or consolidation merely because this design is proposed.
