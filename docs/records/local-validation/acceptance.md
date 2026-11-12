---
description: "Trace local validation report simplification and retirement of temporary task material."
---

# Local validation artifacts

English | [中文](acceptance.zh.md)

## Summary

On 2026-11-12, local acceptance reporting was simplified and selected historical evidence was separated from temporary task output. The [decision](../../../.agents/notes/implemented/simplification/2026-11-12-local-validation-artifacts.md) owns reporting and cleanup policy. The [cleanup manifest](cleanup.json) identifies the generator commit, retired paths and measured disk usage.

## Contents

- [Generator validation](#generator)
- [Historical evidence](#history)
- [Cleanup and limits](#cleanup)

<a id="generator"></a>

## Generator validation

The initial source was 8a8bfca8bc16c4d15ab35d726fe279ad67bd4ffd. The worktree was clean before implementation. Reports identify each execution's source commit, dirty state, time and actual scope.

The [aggregate report](evidence/generator-acceptance.json) and [raw log](evidence/generator-tests.log) record all eight checks passing. After the review fix for reading the adoption manifest during finalization, [focused failure controls](evidence/generator-failure-controls.log) passed all 11 cases, and [final tool verification](evidence/generator-tools.log) passed 155 Node tests and 273 domain tests with zero skips. The final adoption run retained all 12 adoption and 66 lifecycle identities.

Independent review identified a second manifest read in the failure-reporting path. Capturing its bytes and hash during the initial read removed that dependency. A missing-manifest regression verifies a failed report, preserved workspace and its location. Packaging and material-assembly failures have the same evidence checks. Atomic publication tests verify replacement and cleanup of unsuccessful temporary writes. Successful real package, adoption and Notes runs removed their owned workspaces.

<a id="history"></a>

## Historical evidence

The [retention index](evidence/retention.json) records original locations, retained locations, byte counts and SHA256 identities. Original reports, logs and review text retain their historical claims and paths. They describe their own source versions and coverage.

| Evidence | Source identity and retained material |
|---|---|
| Foundation refactor | c95cf07 and its [final state](evidence/foundation-state.json), [aggregate](evidence/foundation-acceptance.json), [raw log](evidence/foundation-tests.log), [final documentation check](evidence/foundation-final-docs.log) and [review](evidence/foundation-review.txt) |
| Foundation domains | c4826e7 and its [audit](evidence/domains-audit.json), [source identities](evidence/domains-source-identities.json), [aggregate](evidence/domains-acceptance.json), [raw log](evidence/domains-tests.log) and [review](evidence/domains-review.txt) |
| Shared i18n migration | b3f2679, [migration result](evidence/i18n-migration.json), exact [old](evidence/i18n-before.tgz) and [new](evidence/i18n-after.tgz) tarballs, [custom snapshot](evidence/i18n-custom-snapshot.json), [aggregate](evidence/i18n-acceptance.json), [audit](evidence/i18n-audit.json) and [review](evidence/i18n-review.txt) |
| Optional bundle retirement | 85c91a6 and 499cd1b, [validation provenance](evidence/retirement-provenance.json), [tested source archive](evidence/retirement-tested-source.tar.gz), [aggregate](evidence/retirement-acceptance.json), [audit](evidence/retirement-audit.json), [scenario comparison](evidence/retirement-scenarios.json), [final checks](evidence/retirement-final-checks.json) and [review](evidence/retirement-review.txt) |
| Reference relocation | 4b405de and e1ce7a4, [installed-upgrade result](evidence/reference-upgrade.json) |
| Asset domains | 8b776d8 and 6dbbcc7, [aggregate](evidence/assets-acceptance.json), [original delivery hashes](evidence/assets-original-delivery.json), [comparison](evidence/assets-delivery-comparison.json), [fixed inputs](evidence/assets-fixed-inputs.json), [protection result](evidence/assets-protection.json) and [review](evidence/assets-review.txt) |
| Earlier installed package | Original a79057c5f7a4 [report](evidence/legacy-package-acceptance.json) and [log](evidence/legacy-package-tests.log) |

The i18n tarballs contain separately retained uncommitted work, so their recorded digests identify the actual migration inputs. The before/after custom prompt snapshots have identical bytes and share one retained copy. The optional-retirement archive preserves the tested Git tree 9ed83c04b58d0dd8dd6aa6ee62cda08a64528e41. Its provenance distinguishes that full-test tree from the final documentation tree and lists the closing checks.

<a id="cleanup"></a>

## Cleanup and limits

The cleanup copied selected evidence and verified its hashes before removing named task directories and obsolete individual files. Current fixed-name reports and eight check logs remain under packages/repo-seed/.artifacts. Root licensing, frozen Notes, runtime examples, golden snapshots and original translation snapshot refs were checked separately.

The [cleanup manifest](cleanup.json) records the measured reduction. Reporting regressions and scripted acceptance establish local software behavior. Historical evidence keeps its original coverage and validation limits; source commit and dirty status alone do not identify every uncommitted byte. Process interruption can leave a temporary directory, and each fixed report retains its own execution identity.

## Dev Note

None.
