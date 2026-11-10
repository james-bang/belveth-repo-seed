---
description: "Evidence for the project collaboration entry and root configuration move."
---

# Collaboration configuration acceptance

English | [中文](acceptance.zh.md)

## Scope and status

Date: 2026-11-10. Baseline: 507022aa2303bbfba13e4a8a5259503af7ceaf7c. The isolated batch candidate passes the checks below. Independent Fresh Review passed with no remaining blockers. [Structured results](checks.json) identify tested input hashes and [raw evidence](checks.log.gz) retains original command logs, every adoption command outcome and selected negative-control output. Repeated successful inventories and lifecycle snapshots remain routine artifacts; the selection records the source artifact hash.

## Plan

Success requires one task-oriented collaboration entry, root configuration under .agents/config, and synchronized readers and delivery resources. New and existing hosts must preserve settings, reject old roots before initialization writes, and retain project-relative scope, cached pairing, Git merging and ordinary-clone recovery. Unrelated work, attribution and frozen history must survive.

## Do

Move four repository settings and three delivered manifests into .agents/config, retaining filenames and independent domain schemas. Add bilingual repository and host collaboration entries and connect root instructions and Pack adoption routes. The CLI creates a missing host entry, preserves existing navigation and requires explicit root-instruction integration. Wiki-local contracts and templates, root .belvethignore, project documentation and engineering records retain their owners.

Update CLI configuration, Markdown scope and budgets, bilingual verification and briefs, cached reads, merge-driver scope and package/resource fixtures together. Seed and lint reject remaining root .belveth layouts without fallback; hosts migrate actual configuration and review conflicts through the [host procedure](../../../packages/repo-seed/README.md#configuration-layout).

## Check

Linux, Node.js v24.15.0 and pnpm 11.7.0. Source and configuration input hashes match checkpoint 73b06065227eb7dd26aa03c103023f027c5bd4a9. Final documentation is checked separately after report completion.

| Command | Observed result |
|---|---|
| pnpm install --frozen-lockfile --offline | Exit 0; initial unbuilt-bin warning retained; executable verified by build and installed-package acceptance |
| pnpm run build:cli | Exit 0 |
| pnpm run lint | Exit 0 |
| pnpm run test:docs | Exit 0; 71 pairs, 274 reported files checked; delivered links and pairs pass |
| pnpm run test:tools | Exit 0; 119 Node and 270 Vitest tests, no failures or skips |
| pnpm run test:acceptance:host-package | Exit 0; 39 commands, installed collaboration-entry broken-link control detected |
| pnpm run test:acceptance:wiki-package | Exit 0; 10 checks, real tarball, three content roots, 90 resource links/anchors per root |
| pnpm run test:acceptance:notes | Exit 0; 91 bilingual and 75 English commands |
| pnpm run test:acceptance:adoption | Exit 0; all 26 new/existing-host cases, 5495 commands |
| pnpm run test:acceptance:workspace | Exit 0; 116 expected exits match, including independent clone and recovery |

All seven moved configurations retain their previous values; three are byte-identical and four only add collaboration README scan or pairing entries. SHA-256 comparison preserves 41 license, frozen-history, retained-record and runtime-example files. Preexisting uncommitted edits within nine tracked files, plus one untracked diagnostic test, remain in the working tree and are excluded from the batch commit. Three-way merging preserves 139 original nonempty added lines after required path adaptation; the two CLI README conflicts retain the original documentation-first quick start. The untracked test changes only its configuration path, and the original wiki/lint.ts bytes remain exact.

## Act

Checks and review corrections cover the Git-driver fixture's old resource-copy path, an active proposal's stale root ownership and a new test variable conflicting with preexisting work. The installed Wiki acceptance verifies adapted sidecar comments and independent Git blob hashes while retaining exact Markdown and Pack-byte checks. The domain-manifest Note stays active with a partial supersession cross-link; no Note is archived or deleted. The reviewed batch is isolated for a scoped commit, without publication.

## Verification limits

The mixed working tree builds and type-checks. Its document aggregate exits 1 only for the existing unconfirmed root and CLI README pairs; those original functional edits are not confirmed or committed here. Initial incomplete delivery/fixture checks and the corrected mixed type failure remain in raw evidence. The single test:all wrapper was not invoked; all constituent commands were run individually. Remote CI, other operating systems and real Agent reading, knowledge quality or model translation were not tested. Mechanical checks do not establish those outcomes.
