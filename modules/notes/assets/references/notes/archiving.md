# Archive Agent Notes

Archived Agent Notes under the kind directories are frozen historical snapshots, not current authority. Never edit, reformat, translate, repair, delete, or move a sealed artifact; use an active Agent Note or current documentation for new decisions and facts.

Move the implemented primary record and every same-stem attachment together. Add `archive_date: YYYY-MM-DD` to the primary OKF frontmatter and keep `decision_status: implemented`. Use the same date in both documents when the record is a selected bilingual pair. Preserve its body, check active inbound links and leave archived outbound links untouched. Follow the host entry for any additional checks before sealing.

Run the [`seed-notes-archive`](../../skills/seed-notes-archive/SKILL.md) workflow and append new artifact hashes with `repo-seed notes seal --base <commit>`. The normal verifier rejects changed or missing sealed artifacts, orphan attachments, unknown kind folders, invalid archive metadata on newly added records, and attachments added to a sealed record. A sealed record group cannot change membership: every sealed path and hash remains protected against the trusted pre-change baseline.
