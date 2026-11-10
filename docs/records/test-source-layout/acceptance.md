# CLI test-source layout acceptance

English | [中文](acceptance.zh.md)

Date: 2026-11-10. Baseline: 9ac8b7a81b7e00d550e9c5eaa5209e2a0211f08f.

## Plan

Move pure domain tests, cleanup and golden output out of delivered source while preserving their cases and assertions. Keep runtime examples, corresponding source, licenses, attribution, unrelated work and frozen Notes. Success requires unchanged domain coverage, test-only material absent from real packages, and working installed checks and clone recovery.

## Do

Twelve specs, one i18n cleanup helper and one golden JSON move to matching directories under packages/cli/tests. Eighteen import destinations, the merge shell-launcher lookup and the golden path follow their actual owners. Vitest discovers specs only under tests; Node command tests retain their existing runner. The package allowlist and TypeScript coverage are unchanged. Source READMEs link the package's stable validation anchor; the [test entrance](../../../packages/repo-seed/tests/README.md) owns development navigation, cleanup and snapshot details.

The [decision](../../../.agents/notes/implemented/process/2026-11-10-test-source-separation.md) partially supersedes two placement clauses while retaining their command, installation, direct-import and history rationale. No Note is archived or deleted. Eight prompt examples stay at their existing source paths because the formal checker reads them after installation; golden output is only a development-test input.

## Check

Checks ran on the pure task candidate on Linux with Node v24.15.0 and pnpm 11.7.0. [Machine evidence](checks.json) records paths, hashes and results; [raw evidence](checks.log.gz) retains logs and complete installation, workspace and Notes results.

| Check | Observed result |
|---|---|
| Locked install, CLI build and lint | Exit 0 |
| pnpm run test:docs | Exit 0; 67 bilingual pairs consistent; aggregate reports 262 files checked |
| pnpm run test:tools | 118 Node tests and 270 Vitest tests across 13 spec files passed; no failures or skips |
| pnpm run test:acceptance:host-package | Complete; 38 commands; installed prompt output matches the unshipped repository golden |
| pnpm run test:acceptance:wiki-package | Passed; 10 recorded checks using a real npm tarball and installation |
| pnpm run test:acceptance:workspace | Complete; 116 commands matched expected exits, including fresh-clone tests and new/old source-path checks |
| pnpm run test:acceptance:notes | Both complete; bilingual 91 and English 75 commands matched expected exits |
| Real package-boundary negative control | A temporary spec in src entered the package and host acceptance rejected it with exit 1; removing the owned input restored passing installation acceptance |

Baseline and final pnpm tarballs contain 225 and 211 files respectively. The removed set is exactly the 14 pure test files, totaling 166,790 bytes, with no added package paths. Unpacked payload changes from 1,198,585 to 1,031,667 bytes, a net decrease of 166,918 bytes including documentation edits. The built CLI is byte-identical to baseline; all 116 assets and eight runtime examples retain their bytes. The existing package allowlist excludes the repository test tree without additional patterns.

Independent source comparison proves the 12 specs differ only in resolved imports, launcher lookup and golden location. Cleanup and golden JSON remain byte-identical; all 54 remaining production TypeScript and shell files retain baseline bytes. The 13 changed shipped Markdown files have 152 valid relative links and anchors, all within the extracted package.

All 132 protected files retain their bytes, including licenses, attribution, assets, runtime examples and sealed Notes. The original complete functional patch applies unchanged to the candidate: seven existing work files are byte-identical, and only the CLI README pair and host-acceptance file gain this task's changes. No functional edit or unrelated diagnostic work enters the task candidate.

The actual mixed workspace builds and type-checks successfully. Documentation exits 1 only for the two pre-existing root/CLI README pairs whose functional changes remain unconfirmed; this task does not confirm them. The full test:all, full adoption matrix, remote CI, other operating systems and real Agent/model translation quality were not rerun or established by these checks.

## Act and Fresh Review

Independent review verified the pure-test classification, imports, corresponding-source preservation, true package inventories, runtime examples, installed snapshot behavior and original-work isolation. Implementation and final evidence review both passed with no remaining blockers. Shared validation anchors also resolved the bilingual fragment mismatch exposed by the first documentation run.

Routine output stays in ignored artifacts; these retained records preserve the selected checks and their limits. Moving tests neither regenerates expected output nor changes runtime behavior or historical support boundaries.
