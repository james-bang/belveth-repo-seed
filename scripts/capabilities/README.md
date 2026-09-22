---
description: "Check capability boundaries and exercise adoption, replacement and exit in independent hosts."
---

# Capability maintenance

English | [中文](README.zh.md)

## Summary

Check capability boundaries and exercise adoption, replacement and exit in independent hosts. These tools belong to the seed; hosts receive only their selected capability materials.

## Table of Contents

- [Architecture and exit checks](#checks)
- [Independent adoption](#adoption)

<a id="checks"></a>

## Architecture and exit checks

Run `pnpm run verify-capabilities` from the repository root.

[verify-capabilities.ts](verify-capabilities.ts) reads [modules.json](../../modules.json) and [package.json](../../package.json). It discovers managed materials independently of the delivery list and rejects missing or duplicate ownership, unknown or cyclic dependencies, foundation dependencies on optional modules, and undeliverable check entries. TypeScript AST imports and Markdown links must resolve within the required capability chain; stable rules cannot depend on migration or other undelivered material. Explicit host binding entries and the exact specialist links in [conditional references](../shared/conditional-links.ts) have separate rules. Conditional skill links still require existing targets with the declared optional owner; they do not enable that module. All other Markdown and code dependencies remain checked. Dynamic paths, shell behavior and natural-language obligations require semantic review and host execution.

For read-only exit preflight, run `pnpm run verify-capabilities --host /absolute/host/root --retain foundation,guide --base <trusted-full-commit-sha>` from the seed. Use `--retain ''` for an empty target. The host must be its Git root and the explicit trusted baseline must be readable. [Exit preflight](capability-exit.ts) checks target dependencies and discovers actual active Notes fragments and current or baseline archive obligations without trusting host scan filters. It never removes files, changes configuration or certifies a replacement method. Follow the [exit procedure](../../adoption.md#exit) after a successful preflight.

<a id="adoption"></a>

## Independent adoption

Run `pnpm run test:acceptance:adoption` for the [adoption checklist](../../adoption.md). [adoption-acceptance.ts](adoption-acceptance.ts) uses one stable-copy path for the combinations declared in that workflow, covering new and existing hosts. Each host installs locked dependencies without copying node_modules or migration material, compares stable files, preserves business commands and rejects unselected modules. Ordinary content supports single-language and selected bilingual scopes; development methods use the host’s own facts; Notes supports English records or selected bilingual triplets and retains existing seals. Invalid documents, disabled checkers and injected business defects provide negative controls. Results overwrite .artifacts/adoption-acceptance.json; failures retain the temporary host. Python 3, Git, Node and pnpm are required; installation needs packages available in the configured registry or pnpm store.

Lifecycle branches reuse adopted Git checkpoints and record retained capabilities, file identities, command bindings, trusted baselines and local Git configuration. [Content exercises](content-lifecycle.ts), [i18n exercises](i18n-lifecycle.ts) and [Notes exercises](notes-lifecycle.ts) verify retirement, replacement, rejection, protection and recovery in new and existing hosts. Routine branches share installed dependencies; representative final states use `git clone --no-local` and fresh locked installation. Fully exited Python hosts run their own business checks without a fictitious Node installation.

For a focused rerun, set `SEED_ADOPTION_CASES=new-guide-i18n,existing-guide-i18n` before the adoption command. Results name the selected cases; a filtered run does not prove the full matrix. The default runs every adoption and lifecycle case.

The [host source](fixtures/python-host/report.py), [business tests](fixtures/python-host/test_report.py) and [content examples](fixtures/capability-samples.ts) are acceptance material, not target-project templates. Results record executed commands, stream outputs and generated-document origins; semantic review separately judges guarantees, recovery, causal attribution and surviving decision obligations.

## Dev Note

None.
