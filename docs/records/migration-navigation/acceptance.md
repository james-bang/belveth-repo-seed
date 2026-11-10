# Migration navigation and engineering evidence acceptance

English | [中文](acceptance.zh.md)

Date: 2026-11-10. Baseline: fd9170b2068eacf65d7923bf5d21ba4a060adf71.

## Plan

Classify historical navigation without relocating retained evidence. Cover every migration topic, explain the two designs outside completed from their actual evidence, route new ordinary engineering records to [project records](../README.md), and remove only local ignored cache and empty directories. Preserve all preexisting work and frozen history.

## Do

The bilingual [migration entrance](../../../migration/README.md) groups its existing topics into documentation import, capability adoption, CLI delivery and repository organization. Design status distinguishes missing Markdown-module Agent acceptance from deferred general plugins. The design bodies, original evidence and historical paths retain their bytes.

Root, migration and project instructions select the appropriate evidence owner. The existing [organization decision](../../../.agents/notes/implemented/process/2026-09-17-migration-material-organization.md) records the current placement and preservation rationale. This report uses the project engineering owner; no new topic is added to migration.

Cleanup removed 11 ignored cache files totaling 416,512 bytes, including a local historical tarball, and the three empty directories under migration/scripts. The cache was copied outside the checkout before removal. No tracked file was deleted by cleanup.

## Check

Validation used a baseline export plus only the 19 listed change paths, with independently installed frozen-lockfile dependencies. Linux, Node v24.15.0 and pnpm 11.7.0 were used. The isolated CLI build passed. [Machine evidence](checks.json) records the commands, outputs and preservation comparison.

| Isolated check | Observed result |
|---|---|
| pnpm run test:docs | Exit 0; 305 files checked and 60 bilingual pairs consistent |
| pnpm run verify-migration | Exit 0 |
| Engineering record with a broken link, through test:docs | Exit 1; the missing target is reported |
| Engineering record with unconfirmed English edits, through test:docs | Exit 1; pairing drift is reported |
| Restored engineering records, through test:docs | Exit 0 |

Both migration entrances directly cover all 26 existing record topics. All 916 protected migration files, including every design and existing topic record, remain byte-identical. Together with archived Notes, delivered assets, licenses and host manifests, 1042 protected files were compared. All 10 preexisting work files retain their bytes. The deleted cache and empty script directory remain absent.

The actual mixed worktree passes source-evidence verification. Its documentation command exits 1 for the two preexisting root and CLI README pairing mismatches. These pairs were not confirmed or included in this change. Isolated success does not establish that the mixed worktree passes all checks.

The complete test:all, tool regression suite, workspace, Notes, adoption and installed-package acceptance, remote CI and other platforms were not run for this documentation-only change.

## Act and Fresh Review

Independent Fresh Review verified topic coverage, design status, bilingual meaning, machine evidence and preservation results, with no blocking findings. The existing organization Note was updated in both languages; no Note was added, archived or deleted. This documentation change does not execute the missing Agent journeys, implement plugins, compress historical outputs or change historical acceptance results.
