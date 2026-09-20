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
pnpm run verify-capabilities
pnpm run test:acceptance
```

[verify-migration.ts](verify-migration.ts) reads the [ledger](../../migration/files.json) and checks target, original, patch, and reference hashes. It also rejects unrecorded files in its configured discovery scope. It does not modify files. A failure requires reviewing the actual change and updating its evidence, not merely replacing a hash to silence the diagnostic. The ledger is review evidence, not tamper protection against someone editing both files and hashes.

[verify-capabilities.ts](verify-capabilities.ts) reads modules.json and package.json. It rejects unknown or cyclic dependencies, missing delivery paths, duplicate file ownership after directory expansion, missing declared checks and local check entries outside the required delivery closure. It accepts the seed’s direct tsx check declarations; aggregate shell commands remain package orchestration. This seed-only check does not prove prose independence, import closure or host behavior; source provenance, host type/tool tests, links and semantic review have separate responsibilities.

[acceptance.ts](acceptance.ts) copies seed files and installed dependencies into a temporary directory, initializes an independent SHA-1 Git database, and commits fixture content. It runs public commands for checks, confirmation, recovery, and expected failures. It does not copy the seed Git database. A complete run cleans up the fixture; a failed run retains it for diagnosis. Results overwrite .artifacts/acceptance.json in the seed, including the temporary baseline revision, manifest hash, commands, exit codes, and output.

<a id="maintenance"></a>

## Evidence and maintenance

[Adaptation records](../../migration/changes.md) own original requirements, reasons, capability effects, and verification methods; [the acceptance report](../records/batch-one/acceptance.md) records a dated run. A fresh run does not automatically update the committed report. Compare the recorded manifest hash before using old evidence for a new change.

Preserve original snapshots, update exact patches and target hashes for reviewed adaptations, and rerun provenance verification. When changing acceptance behavior, rerun the isolated workflow as well as type checks and tool tests from the [script overview](../../scripts/README.md#validation). Local success does not establish remote CI or other-platform behavior.

<a id="dev-note"></a>

## Independent adoption

Run `pnpm run test:acceptance:adoption` for the [adoption checklist](../adoption.md). [adoption-acceptance.ts](adoption-acceptance.ts) uses one stable-copy path for the combinations declared in that workflow, covering new and existing hosts. Each host installs locked dependencies without copying node_modules or migration material, compares stable files, preserves business commands and rejects unselected modules. Ordinary content supports single-language and selected bilingual scopes; development methods use the host’s own facts; Notes retains bilingual triplets and existing seals. Invalid documents, disabled checkers and injected business defects provide negative controls. Results overwrite .artifacts/adoption-acceptance.json; failures retain the temporary host. Python 3, Git, Node and pnpm are required; installation needs packages available in the configured registry or pnpm store.

The [host source](fixtures/python-host/report.py), [business tests](fixtures/python-host/test_report.py) and [content examples](fixtures/capability-samples.ts) are acceptance material, not target-project templates. Results record executed commands, stream outputs and generated-document origins; semantic review separately judges guarantees, recovery, causal attribution and surviving decision obligations.

## Dev Note

None.
