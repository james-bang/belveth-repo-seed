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
pnpm run test:acceptance:workspace
```

[verify-migration.ts](verify-migration.ts) reads the [ledger](../files.json). It checks current target, original and patch hashes for active CLI/OpenKnowledge entries. For completed DSH/legacy imports, it checks preserved originals and patches without comparing historical target hashes against current files or requiring new legacy files to be registered. Recorded reference hashes remain checked. It does not modify files; these checks verify recorded consistency, not protection against jointly changing the ledger and its inputs.

[workspace-acceptance.ts](../../packages/cli/tests/workspace-acceptance.ts) copies seed files and installed dependencies into a temporary directory, initializes an independent SHA-1 Git database, and commits fixture content. It runs public commands for checks, confirmation, recovery, and expected failures. It does not copy the seed Git database. A complete run cleans up the fixture; a failed run retains it for diagnosis. Results overwrite migration/.artifacts/acceptance.json in the seed, including the temporary baseline revision, manifest hash, commands, exit codes, and output.

<a id="maintenance"></a>

## Evidence and maintenance

[Adaptation records](../../migration/changes.md) own original requirements, reasons, capability effects, and verification methods; [the acceptance report](../records/batch-one/acceptance.md) records a dated run. A fresh run does not automatically update the committed report. Compare the recorded manifest hash before using old evidence for a new change.

Preserve completed DSH/legacy evidence without refreshing its patches or target hashes. Update active CLI/OpenKnowledge adaptations under their existing provenance rules, then run verification. When changing acceptance behavior, rerun the isolated workflow as well as type checks and tool tests from the [script overview](../../packages/cli/src/README.md#validation). Local success does not establish remote CI or other-platform behavior.

## Dev Note

None.
