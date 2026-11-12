# AGENTS.md — Archived Agent Notes

Archived Agent Notes under the kind directories are frozen historical snapshots, not current authority. Never edit, reformat, translate, repair, delete, or move a sealed artifact; use an active Agent Note or current documentation for new decisions and facts.

The archival change may only relocate an implemented English file or a complete English/Chinese/sidecar triplet, insert `Archived: YYYY-MM-DD` below `Status: implemented` in each body, and repair or delete active inbound links. A bilingual Note uses the same date on both sides and mechanically re-records its sidecar. Complete any language transition before archival. Do not inspect, verify, or repair links out of archived notes.

Run the [`dsh-archive-agent-notes`](../../../foundation/skills/dsh-archive-agent-notes/SKILL.md) workflow and append new artifact hashes with `pnpm run verify-archived-agent-notes --write`. The normal verifier rejects changed or missing sealed artifacts, incomplete triplets, unknown kind folders, and invalid archive metadata. A sealed triplet cannot become a single-file archive: every sealed path and hash remains protected against the trusted pre-change baseline. Frozen bilingual history requires Notes and the public foundation, without requiring i18n.
