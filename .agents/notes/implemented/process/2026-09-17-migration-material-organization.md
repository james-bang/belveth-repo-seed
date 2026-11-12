# Agent Note: Migration material organization

Status: implemented

English | [中文](2026-09-17-migration-material-organization.zh.md)

The [source-import closure decision](2026-11-09-source-import-closure.md) owns the end of ongoing DSH and CLI/OpenKnowledge target and patch maintenance. This record retains its historical preservation and organization rationale.

The [project documentation decision](2026-11-09-project-documentation-ownership.md) owns project pages and product-design placement; this record owns source-import designs and historical migration evidence.

The [evidence retirement decision](2026-11-10-migration-evidence-retirement.md) owns the Git-only storage boundary. Topic grouping and historical fidelity remain the rationale retained here.

Local report and temporary-directory ownership follows the [validation artifacts decision](../simplification/2026-11-12-local-validation-artifacts.md).

## Problem

Migration evidence accumulates beside adoption entry points. Filename prefixes alone make a topic hard to follow, while moving historical outputs indiscriminately can alter the evidence they preserve.

## Decision

The [source-history decision](2026-11-10-source-import-documentation-home.md) owns the entrance under docs/records/source-import and pinned Git storage of cross-batch ledgers and completed designs. Source-import reports, adaptations, exercises and raw results retain adjacent records paths in the Git archive; designs, source originals and frozen per-file patches retain separate historical owners. [Maintenance tools](../../../../scripts/maintenance/README.md) have their own current code directory. [Migration rules](../../../../docs/AGENTS.md) define placement and preservation; the [accepted design](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_17-01-%E8%BF%81%E7%A7%BB%E6%9D%90%E6%96%99%E5%BD%92%E7%BA%B3%E6%95%B4%E7%90%86%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_17-01-迁移材料归纳整理设计.md") defines this reorganization's scope.

Formal evidence for ordinary repository development belongs in [project engineering records](../../../../docs/records/README.md). Existing engineering topics retain their paths and raw outputs in the Git archive. The migration entrance groups historical topics for retrieval and explains remaining design obligations from recorded evidence; current product direction follows project documentation. This keeps ordinary development from extending the source-import archive without rewriting the evidence already retained there.

The completed design collection is retained at 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23, with current decision owners identified by the [design audit](../../../../docs/records/source-import/decision-audit.json). Two historical designs remain beside the entrance with their unfulfilled acceptance and deferred scope stated explicitly. Neither a folder name nor an old approval label proves current completion.

Raw historical results retain their bytes, including paths valid at execution time. Non-frozen Markdown may repair navigation without changing historical findings. New runs stay in .artifacts unless deliberately retained as separately identified evidence. Frozen Notes retain their independent protection.

## Alternatives considered

**Separate reports, results and logs directories:** splits the evidence needed to understand one topic across several locations.

**Keep every record at the root:** avoids path updates but leaves entry points mixed with an increasing historical corpus. Topic grouping preserves existing filenames and stable ledger entry points without an index generator.

## Consequences

[Capability maintenance ownership](2026-09-21-capability-maintenance-ownership.md) partially supersedes the placement of long-lived capability materials: their inventory and adoption procedure live at the repository root, and [module checks](../../../../scripts/maintenance/README.md) and [adoption acceptance](../../../../packages/repo-seed/tests/acceptance/adoption/README.md) have separate responsibility directories. This record continues to own topic grouping and historical preservation of source-import records.

Links gain a directory level, and moves require coordinated navigation, bilingual confirmation and check coverage; historical storage follows the retirement decision and source-import bookkeeping follows the closure decision. Historical paths inside raw outputs remain intentionally unchanged; they describe their recorded revision rather than the current checkout.

The [adoption decision](2026-09-15-cross-language-adoption.md), [Notes lifecycle](2026-09-15-notes-lifecycle.md), [module writing contracts](2026-09-16-module-writing-contracts.md) and [independent methods](2026-09-16-independent-adopted-methods.md) retain their separate responsibilities. None is superseded; their evidence links follow its maintained location.

## Verification

The [acceptance workflow](../../../../packages/repo-seed/tests/acceptance/workspace.ts) rejects broken links and hard-wrapped paragraphs in [project engineering records](../../../../docs/records/README.md) through the public documentation aggregate. The [organization report](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fmaterial-organization%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/material-organization/acceptance.md") owns its executed results and preservation checks. The [navigation and engineering-evidence report](../../../../docs/records/migration-navigation/acceptance.md) records topic coverage, current routing and local cleanup verification.
