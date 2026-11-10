# Source-import documentation retirement acceptance

English | [中文](acceptance.zh.md)

Date: 2026-11-10. Working baseline and final migration snapshot: 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23. Original source, patch and result archive: 511e68abda0a203c1a57ac2e425d5220eb2a220f.

## Plan

Remove the root migration directory after checking surviving decisions in its 21 completed designs. Retain ledgers and completed designs in Git, move the entrance and two historical designs to project records, and synchronize rules, links, scan scopes and acceptance. Preserve unrelated work, licenses, attribution, delivered assets and sealed Notes.

## Do

The [per-design audit](decision-audit.json) identifies current decision owners, preserved choices, alternatives and evidence limits for all 21 retired designs. The [unified CLI decision](../../../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.md) carries delivered choices formerly concentrated in a still-proposed plugin record: plain data and functions, direct resource-tree mapping, selective upstream test coverage and permission-skip limits, and static contracts separate from Agent semantic review. No Note changes lifecycle or loses unique rationale. The [documentation-home decision](../../../.agents/notes/implemented/process/2026-11-10-source-import-documentation-home.md) records the four partial placement supersessions.

The [source entrance](README.md) replaces the separate root documentation home. Ledgers and 21 designs retire as 23 working files while keeping exact bytes at 7c3a8c1; the original 891 files remain at 511e68a. Two historical designs move with navigation repairs only and explicit language exemptions. Shared Markdown scope covers their new location, with real link and paragraph negative controls. Workspace acceptance observes the source checkout before copying, retains both Git ancestors in an ordinary clone, and reads both generations of archived material.

## Check

Validation used the pure task candidate on Linux, Node v24.15.0 and pnpm 11.7.0. [Machine evidence](checks.json) records scope, results and preservation; [raw evidence](checks.log.gz) contains logs, complete workflow results and independent comparison details.

| Check | Observed result |
|---|---|
| Locked installation, CLI build and lint | Exit 0 |
| pnpm run test:docs | Exit 0; 64 bilingual pairs consistent and 253 Markdown files checked |
| pnpm run test:tools | 118 Node and 270 Vitest tests passed; no failures or skips |
| pnpm run test:acceptance:workspace after the review fix | Complete; 116 commands matched expected exits, including 58 archived targets |
| Source-directory negative control | Recreating migration failed with exit 1 before fixture copying; removing the owned input restored full workspace acceptance |
| pnpm run test:acceptance:notes | Both modes complete; 91 bilingual and 75 English commands matched expected exits |
| Documented Git reads and export | Both command blocks executed; all 29 exported files matched original SHA-256, totaling 801,373 bytes |

The 23 retired ledger/design files total 703,280 bytes. All 21 audit paths, hashes, original status statements and cited reports match their fixed Git objects. All 151 current historical citations in 53 Markdown files resolve to 58 targets at the correct revision. The 91 existing metadata citations in surviving documents keep their commit, original path, fragment and title; the full old topic index remains in Git. Both moved designs have identical complete Markdown syntax trees after excluding destination, title and position metadata.

All 124 protected files retain their bytes, including delivered assets, licenses, attribution and frozen Notes. The original complete functional patch applies unchanged to the pure candidate: eight working files remain byte-identical, and the two root READMEs only gain this task's navigation changes. Functional CLI documentation and diagnostic work are outside the commit.

The actual mixed workspace builds and type-checks successfully. Its documentation check exits 1 only for the two existing root/CLI README pairs whose functional edits remain unconfirmed. This change does not confirm those edits. The full test:all, full adoption matrix, separate installed-package acceptance, remote CI and other operating systems were not rerun.

## Act and Fresh Review

Independent review verified decision ownership, bilingual meaning, Git identities, moved-design fidelity and preservation. It found that omitting migration from the fixture copy could hide its return in the source checkout; a direct source assertion and a failing-then-passing real-runner control now cover that case. Three prose/reference corrections also landed: precise upstream-case mapping, English agreement and a complete bilingual record-entrance sentence. Final independent evidence review passed with no remaining blockers; its scope, source hashes and raw results match the recorded evidence.

Real-Agent module journeys, generic plugins, substantive MVP content and maintenance-index acceptance remain outside this directory change. Historical pending labels, accepted designs and old report results do not become new completion claims. Old Node.js 22/MIT support and current Node.js 24 CLI behavior keep separate boundaries; a smaller checkout does not imply a proportionally smaller full Git clone.
