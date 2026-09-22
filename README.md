---
description: "Use and maintain the repository's documentation rules, writing skills, and bilingual checks."
---

# belveth-repo-seed

English | [中文](README.zh.md)

## Summary

A foundation for AI agent collaboration, with shared practices and lasting project knowledge. Use bilingual content templates, Notes lifecycle rules, writing and development skills, pairing merges, and prompt tools. Adopt only the modules your project needs; business code can use another language.

## Table of Contents

- [Start](#start)
- [Maintain documents](#maintain-documents)
- [Checks and scope](#checks-and-scope)
- [Source and limits](#source-and-limits)
- [Adopt modules](#adopt-modules)
- [Dev Note](#dev-note)

<a id="start"></a>

## Start

Use Node.js `^22.19.0 || >=24.0.0`, pnpm `11.7.0`, and Git with a SHA-1 object database. Business code does not need to use Node.js. From a clone of this repository, install the locked tool dependencies:

```sh
pnpm install --frozen-lockfile
pnpm run test:docs
```

Read [AGENTS.md](AGENTS.md) for task routing and [the documentation standard](docs/AGENTS.md) before editing documents. Installation permits only esbuild's required native-transformer build script.

<a id="maintain-documents"></a>

## Maintain documents

Read the [pairing contract](docs/i18n/README.md), [translation rules](docs/i18n/translation-rules.md), and [terminology](docs/i18n/terminology.md). Either language can lead an update. Edit the counterpart minimally, review meaning and structure, then record only the pair you actually confirmed:

```sh
pnpm run verify-translation-pairing --write README.md
pnpm run verify-translation-pairing README.md
pnpm run test:docs
```

For an out-of-sync pair, `pnpm run gen-translation-brief README.md` recovers the last-confirmed text and shows the changed context; it fails for an already synchronized pair. Confirmation stores exact content in this repository's Git database. Commit both language files and their sidecar together so a fresh clone contains the confirmed content; local snapshot refs alone are not transferred by an ordinary clone. Missing old objects must be restored from a repository that owns them, never replaced by current text.

Routine translation stays with the working agent. The extended translation skill requires explicit user invocation and an agent runtime supporting delegation. A successful pairing check proves structural consistency and matching recorded hashes; review must establish faithful meaning.

<a id="checks-and-scope"></a>

## Checks and scope

Each command has a distinct responsibility. A local file or a green check does not prove an untested capability.

| Command | Scope |
|---|---|
| `pnpm run test:docs` | Links, paragraph formatting, configured budgets, applicable skill invocation metadata, bilingual pairing, migration provenance, capability declarations, and Notes classification, format, and archives |
| `pnpm run lint` | Type-check all migrated and added TypeScript tools without a DSH product build |
| `pnpm run test:tools` | Preserved upstream parser, discovery, link, metadata, and pairing tests |
| `pnpm run test:acceptance` | Isolated Git-repository workflow and negative cases; results under `.artifacts/acceptance.json` |

[Markdown scope](scripts/markdown/markdown-scope.manifest.json) covers root entries, adopted materials, active Notes, and seed migration designs and records. [Bilingual scope](scripts/i18n/translation-pairing.manifest.json) explicitly selects ordinary documentation and READMEs, skips frozen history, and records never-paired exceptions. Both configurations belong to the host; the same tool source supports a single-language project or a selected bilingual subtree. Budgets cover only configured files. Invocation metadata checks only skills with `agents/openai.yaml`; they do not validate every skill's semantics.

Read the [Agent Note rules](.agents/notes/README.md) before changing non-trivial behavior or decisions. `pnpm run test:acceptance:notes` verifies Notes lifecycle and frozen archives in an independent Git repository.

See the [script overview](scripts/README.md) for command entry points, domain responsibilities, and maintenance guidance.

<a id="source-and-limits"></a>

## Source and limits

The first three migration batches use DSH commit `c291e7961a515f6d7af9304e7fd1d257929aef26`. The module SCHEMAs additionally distill methods from `27f4e39e66cb98f5d7812b7c86abc8f943bc3cbb`, with separate [source evidence](migration/records/schema/schema-distillation.md). [Migration changes](migration/changes.md) records original requirements, adaptations, reasons, capability effects, and evidence. Byte-preserved `.txt` originals and exact patches are provenance, not active seed instructions or project history. Follow [the release design](migration/designs/completed/2026_09_15-03-最后一批迁移与首版验收设计.md) for delivery boundaries and [the acceptance record](migration/records/first-release/final-acceptance.md) for actual verification and uncovered branches.

<a id="dev-note"></a>

<a id="adopt-modules"></a>

## Adopt modules

Select capabilities by requiring their entry Markdown in the project AGENTS; see [adoption](adoption.md). Optional modules are [Reference](docs/reference/README.md), [Guide](docs/guide/README.md), [Testing](docs/testing/README.md), [Notes](.agents/notes/README.md), [Postmortem](docs/postmortem/README.md) and [i18n](docs/i18n/README.md). The public foundation includes all supplied skills. These materials are rules and templates, not seed business facts. Python 3 is required only for seed adoption acceptance. Run `pnpm run test:all` for seed self-validation; see [scripts](scripts/README.md).

Reference, Guide, Testing, Postmortem, Notes and shared skills can use unchanged stable materials without i18n. Notes supports English records or selected bilingual triplets; both retain lifecycle and archive protection. The host owns capability routing, actual facts and scan configuration. Follow the [exit and replacement procedure](adoption.md#exit) to preflight dependencies and historical obligations before retiring adopted capabilities. The [adoption instructions](adoption.md) defines the combinations and preservation rules; [first-batch evidence](migration/records/minimal-capabilities/acceptance.md) remains specific to its recorded version.

Websites, TypeScript business-document checkers, DSH product generators and module installers are outside this release. The [final design](migration/designs/completed/2026_09_15-03-最后一批迁移与首版验收设计.md) and [final acceptance](migration/records/first-release/final-acceptance.md) distinguish requirements from executed evidence.

Adopted rules and methods are self-contained; projects do not need the upstream snapshot corpus. Use relative links for language switching. The [decoupling record](migration/records/decoupling/decoupling-distillation.md) explains product-specific removals, preserved methods and capability changes; [current acceptance](migration/records/decoupling/decoupling-acceptance.md) reports the exercised new-project and existing-project paths.

## Dev Note

None.
