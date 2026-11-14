# Module protocol acceptance

English | [中文](acceptance.zh.md)

## Scope and baseline

On 2026-11-14 the package built at `47e9347` established a Git host with its own root policy, customized Skill and sealed history. The eight-batch plan and design review baseline are preserved at `d38bbdc`. The final batch has parent `ff6a9136b09e5419e0796608a23cf332d0e29d13` and ships with this report. [Current module protocol](../../architecture.md#module-protocol)

## Batch verification

| Batch | Observed checks and corrections |
|---|---|
| Registration and delivery | Compared check scope, diagnostics and exit status for capability selections, preserving defaults for existing configurations without checks. Corrected destination alias collisions and empty root entries |
| Foundation, Wiki and Notes relocation | Compared ordinary clones, installed packages, module trees and test discovery. All 21 Wiki pack files matched byte for byte and root instructions opened the contract in a three-level custom directory. Monolingual and full hosts retained 34 and 46 projected entries respectively. Selected rule-tree ancestors and Skill metadata cannot read outside their boundary |
| Notes and language scope | An independent agent started at the host root and sealed one monolingual primary and one bilingual three-file group. The initial bilingual fixture selected directory instructions by mistake; restricting scope to classified records restored passing checks before and after sealing. Thirteen sealing cases cover missing files, stale confirmations, differing dates, inactive attachments and fixed membership |
| Skill upgrade | Moved nine old directories, reconciled a customized Skill after installing the package and retained the root policy and three frozen files byte for byte. A repeat comparison retained only the intended host edit and host lint passed. The active parent instructions route historical invocations found in the frozen directory |
| Distribution variants | A sample module adds its own directory and one registration. Its installed release supports standalone adoption, comparison and checks without a root entry. Physically remove Notes and its command binding and then Wiki, packaging, installing and exercising each remaining distribution. [Variant acceptance](../../../tests/acceptance/modules.mjs) |

An existing host with frozen history rejected removal of Notes and its shared foundation, preserving the trusted baseline and archive checks. The Foundation-only installation accepts the packaged configuration template unchanged. The package manual identifies the scope of optional examples, and hosts discover the available commands from the installed help. [Host exit verification](../../../tests/acceptance/adoption/notes-lifecycle.ts)

Independent review executed all three full-CLI entrance examples, selecting docs, docs with Wiki and docs with i18n. Two modules declaring the same material tree delivered exactly two files when either or both were selected; competing sources still failed. After physically removing all modules, a host using the unchanged template checked 33 files and verified its translation prompt. Against the old host’s trusted commit `6ed757a`, removing Notes or Foundation returned 1, retaining both returned 0 and all three frozen SHA-256 values remained unchanged.

The tool suites passed 247 Node tests and 279 Vitest cases with no skips. Two independent pnpm installations sharing hard-linked files also exercised fault isolation. Corrupting one translation sample made only its host return 1. The other host continued running the translation check and returned 0. After restoration both returned 0. Replacing the installed CLI under a restrictive umask preserved its executable permissions. [Adoption fixture](../../../tests/acceptance/adoption/acceptance.ts)

All nine stages of the final `pnpm run test:all` passed, including 12 adoption scenarios across new and existing repositories. The documentation check covered 229 files and confirmed 63 language pairs. [Acceptance entry](../../../tests/acceptance/all.mjs)

## Reproduction

Run `pnpm run test:all` from the checkout for build, documentation, types, tools, ordinary clone, Notes, adoption, installed package and module variant results. Run `pnpm run test:acceptance:modules` for the distribution experiments alone. These tests exercise source-level composition and installed hosts. Adopters review their business commands and translation fidelity. [Full acceptance entry](../../../tests/acceptance/all.mjs)
