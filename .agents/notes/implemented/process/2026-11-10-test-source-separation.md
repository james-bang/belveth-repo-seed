---
type: Decision
title: "Separate CLI tests from delivered source"
decision_status: implemented
---

English | [中文](2026-11-10-test-source-separation.zh.md)

## Problem

The package ships its corresponding runtime source, but that source tree also contains domain specs, fixture cleanup and a golden snapshot used only by development tests. They are included by the same package allowlist as runtime files. A fixture directory name alone cannot identify removable material because the installed prompt checker reads recorded examples from its package.

## Decision

[CLI tests](../../../../tests/) own pure domain specs, their i18n cleanup helper and the golden prompt snapshot. Domain directories mirror the implementation owners and import source directly. Vitest discovers specs only in tests; Node command tests keep their existing runner. The package TypeScript configuration continues checking both source and tests. Node domain regressions also live beside their Vitest counterparts: Wiki rules and native configuration under modules/okf/tests and modules/wiki/tests/markdownlint, and terminology resources under foundation/tests/i18n. The Node entry recursively selects only `*.test.ts`; Vitest continues selecting only `*.spec.ts`. Cross-domain CLI, configuration and diagnostic tests live under tests/cli, as owned by the [test-maintenance decision](../testing/2026-11-10-test-maintenance-scope.md). Moving domain cases preserves their test bodies and changes only source or executable lookups.

The package allowlist retains src, dist, assets and the existing documentation and license files. Moving pure tests outside src excludes them without a second exclusion list. Installed-package acceptance rejects test cases, cleanup and golden snapshots in delivered source, compares runtime source and resource bytes, and checks that the installed prompt snapshot matches the repository golden. The [contributing guide](../../../../CONTRIBUTING.md) owns package validation and source-checkout testing guidance; source and test trees have no README pages.

The eight prompt examples remain at modules/i18n/src/examples/translation-prompt with identical bytes. The formal prompt checker and its snapshot output read those installed inputs; they do not read the golden JSON. Source files, the shell merge launcher, templates, notices and host behavior retain their current formats and roles. This move introduces no compatibility wrapper, runtime path fallback or snapshot regeneration.

This partially supersedes the source-colocated domain-test clause in [test and maintenance layout](2026-11-09-test-and-maintenance-layout.md) and the test/helper placement clauses in [script responsibility](2026-09-22-script-responsibility-layout.md). Their command naming, distinct installation acceptance, maintenance-tool ownership, direct imports, host protection and historical-preservation rationale remains useful. Both Notes remain active and cross-linked; neither is fully superseded or eligible for archival. Frozen Notes and their seals remain unchanged.

## Alternatives considered

**Keep tests beside runtime code and exclude individual files during packaging:** retains local proximity but leaves mixed ownership and requires another maintained representation of pure test files. One repository test tree matches the existing package allowlist.

**Move every fixture to tests:** removes runtime inputs needed by the installed prompt checker. Consumer evidence, rather than the fixture directory name, determines ownership.

**Ship the test tree to preserve source-document links:** increases the installed payload solely for development navigation. The [contributing guide](../../../../CONTRIBUTING.md) provides package validation and source-checkout testing instructions without shipping test files.

## Consequences

Development tests retain their distinct behavioral assertions while imports, the launcher lookup and the golden path follow the new location. Source checkouts provide the test runner and golden output; installed CLI users receive the runtime examples. Package and workspace acceptance cover delivery and fresh-clone boundaries, while domain tests cover behavior. Permission skips and untested platforms remain explicit coverage gaps.

The [test-maintenance decision](../testing/2026-11-10-test-maintenance-scope.md) owns representative shared controls and merging equivalent test inputs. This record retains source/test placement, runtime-example delivery and historical-preservation rationale.

The execution record (`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/test-source-layout/acceptance.md'`) owns the PDCA results, tarball inventories, import equivalence, protected bytes and independent review. Unrelated functional work is excluded from the commit.
