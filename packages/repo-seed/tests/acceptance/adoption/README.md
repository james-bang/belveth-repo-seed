---
description: "Verify module adoption, replacement, exit and recovery in independent hosts."
---

# Independent adoption acceptance

English | [中文](README.zh.md)

## Summary

Verify module adoption and lifecycle behavior in temporary new and existing hosts. These acceptance materials belong only to the seed and are not delivered to target projects. See [module delivery and exit checks](../../../../../scripts/maintenance/README.md) for real-host exit prerequisites and procedures.

## Table of Contents

- [Independent adoption](#adoption)
- [Host validation](#host-validation)

<a id="adoption"></a>

## Independent adoption

Run `pnpm run test:acceptance:adoption` to exercise the [adoption procedure](../../../README.md#adopt-modules). [acceptance.ts](acceptance.ts) uses one stable-copy path for independent new and existing Python hosts: foundation, i18n, Notes with and without i18n, their complete combination, and empty Notes. Each host installs the actual tarball, copies selected resources adapted in temporary fixtures and creates its lockfile without copying tool source, node_modules or migration material, compares stable delivered bytes, preserves host facts, business commands and history, and rejects unselected modules. Python 3, Git, Node and pnpm are required; installation needs packages available in the configured registry or pnpm store.

Host-owned report documents exercise executed commands, input rejection, recovery and bilingual maintenance under shared documentation rules. Development methods use actual engineering facts. Specialized format bundles have no adoption or template-generation cases in this matrix. Notes-only hosts run the [Notes-owned lifecycle and frozen-protection workflow](../../../src/modules/notes/README.md#validation); existing-host samples retain sealed history. Invalid documents, disabled checkers and injected business defects provide negative controls.

Every adoption combination retains delivery, unselected-resource, host-preservation and normal aggregate checks. Shared broken-link, hard-wrap, budget and disabled-link-checker controls run on new and existing public/full hosts; the shared pairing-drift and disabled-pairing-checker controls run on new and existing full hosts. Notes and i18n keep their own scope and lifecycle checks.

Acceptance invokes the installed `repo-seed` public commands. Fixtures do not register per-check npm scripts or import installed TypeScript entry files. Disabled-checker controls modify and restore the installed bundle; restored checks assert the exact diagnostic source and code. Narrow Note date and historical-marker cases belong to [format unit tests](../../modules/notes/format.spec.ts), independent of pairing and document links.

Lifecycle branches reuse adopted Git checkpoints and record retained capabilities, file identities, command bindings, trusted baselines and local Git configuration. [Content exercises](content-lifecycle.ts), [i18n exercises](i18n-lifecycle.ts) and [Notes exercises](notes-lifecycle.ts) separately verify retirement, replacement, rejection, protection and recovery in new and existing hosts. Routine branches share installed dependencies; representative final states use `git clone --no-local` and fresh locked installation. Fully exited Python hosts run their own business checks without a fictitious Node installation.

Results overwrite .artifacts/adoption-acceptance.json; failures retain the temporary host. For a focused rerun, set `SEED_ADOPTION_CASES=new-i18n,existing-i18n` before the adoption command. Results name the selected cases; a filtered run does not prove the full matrix. The default runs every adoption and lifecycle case.

Command records retain stdout and stderr separately. Expected nonzero exits remain valid test outcomes; reports compare actual results with each scenario’s expectation. Lifecycle identities and before/after state evidence remain available.

The [host source](fixtures/python-host/report.py), [business tests](fixtures/python-host/test_report.py) are acceptance material, not target-project templates. Results record executed commands, stream outputs, delivered identities and retained lifecycle state. These scripted tool and content exercises do not prove agent entry-reading behavior, arbitrary package or configuration merges, remote CI, publication platforms or translation quality. Semantic review separately judges guarantees, recovery, causal attribution and surviving decision obligations; new formal reports follow [engineering record rules](../../../../../docs/records/README.md), while [existing reports](../../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records") are read from the fixed Git archive.

<a id="host-validation"></a>

### Host validation

For host acceptance of i18n, follow the [pairing rules](../../../assets/foundation/references/i18n/maintenance.md) and [tool workflow](../../../src/foundation/i18n/README.md#workflow): review and confirm each selected pair, commit recoverable content, exercise a one-sided edit and its translation brief, synchronize and confirm the pair, recover former text through recorded Git blobs, and validate a composed pairing merge. Verify that missing counterparts and unavailable baselines fail, while monolingual content outside the declared scope requires no pairing. Confirmed hashes do not replace semantic review.

For host acceptance of Notes, follow the [Notes lifecycle](../../../assets/modules/notes/README.md) and [archive baseline](../../../src/modules/notes/README.md#baseline) rules. Exercise proposed-to-implemented rewriting, full and partial supersession, rejected-record retention or deletion, and qualifying archival. Verify rejection of frozen body, companion-file, location and seal changes, including simultaneous body-and-manifest forgery against a trusted pre-change baseline. Lifecycle checks alone do not establish that capability removal preserves continuing obligations.

## Dev Note

None.
