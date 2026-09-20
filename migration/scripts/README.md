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

[verify-capabilities.ts](verify-capabilities.ts) reads modules.json and package.json. It discovers managed materials independently of the delivery list and rejects missing or duplicate ownership, unknown or cyclic dependencies, foundation dependencies on optional modules, and undeliverable check entries. TypeScript AST imports and Markdown links must resolve within the required capability chain; stable rules cannot depend on migration or other undelivered material. Only explicit host binding entries are exempt. Dynamic paths, shell behavior and natural-language obligations require semantic review and host execution.

For read-only exit preflight, run `pnpm run verify-capabilities --host /absolute/host/root --retain foundation,guide --base <trusted-full-commit-sha>` from the seed. Use `--retain ''` for an empty target. The host must be its Git root and the explicit trusted baseline must be readable. [Exit preflight](capability-exit.ts) checks target dependencies and discovers actual active Notes fragments and current or baseline archive obligations without trusting host scan filters. It never removes files, changes configuration or certifies a replacement method. Follow the [exit procedure](../adoption.md#exit) after a successful preflight.

[acceptance.ts](acceptance.ts) copies seed files and installed dependencies into a temporary directory, initializes an independent SHA-1 Git database, and commits fixture content. It runs public commands for checks, confirmation, recovery, and expected failures. It does not copy the seed Git database. A complete run cleans up the fixture; a failed run retains it for diagnosis. Results overwrite .artifacts/acceptance.json in the seed, including the temporary baseline revision, manifest hash, commands, exit codes, and output.

<a id="maintenance"></a>

## Evidence and maintenance

[Adaptation records](../../migration/changes.md) own original requirements, reasons, capability effects, and verification methods; [the acceptance report](../records/batch-one/acceptance.md) records a dated run. A fresh run does not automatically update the committed report. Compare the recorded manifest hash before using old evidence for a new change.

Preserve original snapshots, update exact patches and target hashes for reviewed adaptations, and rerun provenance verification. When changing acceptance behavior, rerun the isolated workflow as well as type checks and tool tests from the [script overview](../../scripts/README.md#validation). Local success does not establish remote CI or other-platform behavior.

<a id="dev-note"></a>

## Independent adoption

Run `pnpm run test:acceptance:adoption` for the [adoption checklist](../adoption.md). [adoption-acceptance.ts](adoption-acceptance.ts) uses one stable-copy path for the combinations declared in that workflow, covering new and existing hosts. Each host installs locked dependencies without copying node_modules or migration material, compares stable files, preserves business commands and rejects unselected modules. Ordinary content supports single-language and selected bilingual scopes; development methods use the host’s own facts; Notes retains bilingual triplets and existing seals. Invalid documents, disabled checkers and injected business defects provide negative controls. Results overwrite .artifacts/adoption-acceptance.json; failures retain the temporary host. Python 3, Git, Node and pnpm are required; installation needs packages available in the configured registry or pnpm store.

Lifecycle branches reuse adopted Git checkpoints and record retained capabilities, file identities, command bindings, trusted baselines and local Git configuration. [Content exercises](content-lifecycle.ts), [i18n exercises](i18n-lifecycle.ts) and [Notes exercises](notes-lifecycle.ts) verify retirement, replacement, rejection, protection and recovery in new and existing hosts. Routine branches share installed dependencies; representative final states use `git clone --no-local` and fresh locked installation. Fully exited Python hosts run their own business checks without a fictitious Node installation.

For a focused rerun, set `SEED_ADOPTION_CASES=new-guide-i18n,existing-guide-i18n` before the adoption command. Results name the selected cases; a filtered run does not prove the full matrix. The default runs every adoption and lifecycle case.

The [host source](fixtures/python-host/report.py), [business tests](fixtures/python-host/test_report.py) and [content examples](fixtures/capability-samples.ts) are acceptance material, not target-project templates. Results record executed commands, stream outputs and generated-document origins; semantic review separately judges guarantees, recovery, causal attribution and surviving decision obligations.

## Dev Note

None.
