# Working-tree migration evidence retirement acceptance

English | [中文](acceptance.zh.md)

Date: 2026-11-10. Source baseline and retained archive: 511e68abda0a203c1a57ac2e425d5220eb2a220f.

## Plan

Retire migration/upstream, migration/patches and migration/records from the working tree while retaining their exact contents in Git. Remove their working-tree checker, command binding and dedicated mutation acceptance. Preserve unrelated work, licenses, attribution, delivered resources and sealed Notes. Current references must identify the original archived material, and ordinary clones must retain access to it.

## Do

The three trees contained 891 files totaling 91,228,550 bytes. Before removal, every file's Git blob identity matched the pinned archive. The old verify-migration implementation and command are removed, including its full-self-check invocation. Workspace acceptance preserves the archive as an ancestor, resolves archive-entry citations and reads an original, patch and report after an ordinary clone. Engineering-record link and paragraph checks replace checks against a retired report; result output belongs in packages/cli/.artifacts/workspace-acceptance.json.

Historical references use the [archive entrance](../../../migration/README.md#archive), retaining the full revision, original path and original fragment. Designs and historical Markdown receive only necessary navigation repairs. files.json remains unchanged. The [retirement Note](../../../.agents/notes/implemented/process/2026-11-10-migration-evidence-retirement.md) records the policy change and partial supersession of three existing decisions; their independent rationale stays active. No sealed Note is altered or archived.

## Check

Validation used a candidate containing only this change, with the archive baseline as its ancestor. Linux, Node v24.15.0 and pnpm 11.7.0 were used. [Machine evidence](checks.json) summarizes the results; [raw outputs](checks.log.gz) retain the scoped log and complete workflow results.

| Check | Result |
|---|---|
| Frozen-lockfile installation, CLI build and lint | Exit 0 |
| pnpm run test:docs | Exit 0; 62 bilingual pairs consistent |
| pnpm run test:tools | 118 Node and 270 Vitest tests passed; zero failures or skips |
| pnpm run test:acceptance:workspace | Complete; all 145 command results match their expected exits |
| pnpm run test:acceptance:notes | Both modes complete; 91 bilingual and 75 English command results match their expected exits |
| Documented Git reading and export commands | Both executed; all 891 exported files match their original SHA-256 and total 91,228,550 bytes |

Independent reference comparison checked 280 occurrences in 68 Markdown files against the baseline. All 91 original targets remain available in Git; fixed revisions, paths and git show titles are accurate. None of this batch's original links had fragments. Workspace acceptance independently resolves all targets and reads each of the three artifact types after a no-local clone.

All 127 protected files, including sealed Notes, licenses, attribution, delivered assets and the historical ledger, remain byte-identical. The original functional patch reapplies unchanged to the pure candidate and recreates the actual mixed worktree: eight original work files remain byte-identical, while two root READMEs contain only additional task-owned navigation and check-binding changes. The original CLI README edits and diagnostic work remain excluded.

The mixed worktree passes build and lint. After confirming only this change's prose corrections, its documentation check still exits 1 solely for the two preexisting root and CLI README pairing mismatches. Full test:all, the 26-case adoption matrix, installed-package acceptance, remote CI and other platforms were not rerun.

## Act and Fresh Review

Fresh Review independently confirmed the archive bytes, reference identities, protected files and original-work separation. Three current-prose findings were corrected: future adoption reports use project records, record-link acceptance names its current owner, and the Legacy Note names maintenance tools instead of a retired migration toolchain. Final evidence review confirmed the corrections and results with no blocking findings; its scope-count correction is included in the machine summary. Historical design approval and acceptance limits remain unchanged. Missing Agent journeys and deferred plugins remain outside this retirement. Working-tree reduction does not imply a proportional reduction in Git history or clone size.
