---
description: "Check recorded provenance and exercise the seed maintenance workflow in an independent Git repository."
---

# Migration verification

English | [中文](README.zh.md)

## Summary

Check recorded provenance and exercise the seed maintenance workflow in an independent Git repository.

## Table of Contents

- [Commands and effects](#commands)
- [Evidence and maintenance](#maintenance)

<a id="commands"></a>

## Commands and effects

Run from the repository root:

```sh
pnpm run verify-migration
pnpm run test:acceptance
```

[verify-migration.ts](verify-migration.ts) reads the [ledger](../../migration/files.json) and checks target, original, patch, and reference hashes. It also rejects unrecorded files in its configured discovery scope. It does not modify files. A failure requires reviewing the actual change and updating its evidence, not merely replacing a hash to silence the diagnostic. The ledger is review evidence, not tamper protection against someone editing both files and hashes.

[acceptance.ts](acceptance.ts) copies seed files and installed dependencies into a temporary directory, initializes an independent SHA-1 Git database, and commits fixture content. It runs public commands for checks, confirmation, recovery, and expected failures. It does not copy the seed Git database. A complete run cleans up the fixture; a failed run retains it for diagnosis. Results overwrite .artifacts/acceptance.json in the seed, including the temporary baseline revision, manifest hash, commands, exit codes, and output.

<a id="maintenance"></a>

## Evidence and maintenance

[Adaptation records](../../migration/changes.md) own original requirements, reasons, capability effects, and verification methods; [the acceptance report](../records/batch-one/acceptance.md) records a dated run. A fresh run does not automatically update the committed report. Compare the recorded manifest hash before using old evidence for a new change.

Preserve original snapshots, update exact patches and target hashes for reviewed adaptations, and rerun provenance verification. When changing acceptance behavior, rerun the isolated workflow as well as type checks and tool tests from the [script overview](../../scripts/README.md#validation). Local success does not establish remote CI or other-platform behavior.

<a id="dev-note"></a>

## Independent adoption

Run `pnpm run test:acceptance:adoption` for the [adoption checklist](../adoption.md). [adoption-acceptance.ts](adoption-acceptance.ts) exercises new and existing Python projects for Notes, Guide without Notes, development methods without Notes, and all modules. Each of the eight projects installs locked dependencies without copying node_modules or upstream snapshots, maintains bilingual text and recovers confirmed content. Notes combinations exercise lifecycle and freezing; existing projects retain their entry content, commands, RFC and license. Invalid documents, disabled checkers and injected business defects provide negative controls. Results overwrite .artifacts/adoption-acceptance.json; failures retain the temporary host. Python 3, Git, Node and pnpm are required; installation needs packages available in the configured registry or pnpm store.

The [host source](fixtures/python-host/report.py) and [business tests](fixtures/python-host/test_report.py) are acceptance material, not target-project templates. Read the [final acceptance report](../records/first-release/final-acceptance.md) for semantic method exercises and actual environment coverage.

## Dev Note

None.
