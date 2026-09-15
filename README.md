---
description: "Use and maintain the repository's documentation rules, writing skills, and bilingual checks."
---

# belveth-repo-seed

English | [中文](README.zh.md)

## Summary

A foundation for AI agent collaboration, with shared practices and lasting project knowledge. Batch one provides repository entry rules, shared documentation methods, and English–Chinese maintenance. You can check documents, confirm reviewed translations, and recover their last-confirmed text inside this repository. Agent Notes preserve proposals and decisions with frozen archives. Websites, automatic pairing merges, and prompt rendering are outside the active scope.

## Table of Contents

- [Start](#start)
- [Maintain documents](#maintain-documents)
- [Checks and scope](#checks-and-scope)
- [Source and limits](#source-and-limits)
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
| `pnpm run test:docs` | Links, paragraph formatting, configured budgets, applicable skill invocation metadata, bilingual pairing, migration provenance, and Notes classification, format, and archives |
| `pnpm run lint` | Type-check all migrated and added TypeScript tools without a DSH product build |
| `pnpm run test:tools` | Preserved upstream parser, discovery, link, metadata, and pairing tests |
| `pnpm run test:acceptance` | Isolated Git-repository workflow and negative cases; results under `.artifacts/acceptance.json` |

Markdown link and paragraph checks cover root entries, `docs/**/*.md`, `scripts/**/*.md`, `.agents/skills/**/*.md`, active `.agents/notes/**/*.md`, and `migration/*.md` and `migration/designs/**/*.md`. Pairing covers ordinary documentation and READMEs; [the manifest](scripts/i18n/translation-pairing.manifest.json) names exact exceptions, including the accepted Chinese design records. Budgets cover only configured files. Invocation metadata checks only skills with `agents/openai.yaml`; they do not validate every skill's semantics.

Read the [Agent Note rules](.agents/notes/README.md) before changing non-trivial behavior or decisions. `pnpm run test:acceptance:notes` verifies Notes lifecycle and frozen archives in an independent Git repository.

See the [script overview](scripts/README.md) for command entry points, domain responsibilities, and maintenance guidance.

<a id="source-and-limits"></a>

## Source and limits

The source is fixed at DSH commit `c291e7961a515f6d7af9304e7fd1d257929aef26`. [Migration changes](migration/changes.md) records original requirements, adaptations, reasons, capability effects, and evidence. Byte-preserved `.txt` originals and exact patches are provenance, not active seed instructions or project history. Follow [the first-batch design](migration/designs/2026_09_15-01-第一批迁移内容与验收设计.md) for delivery boundaries and [the acceptance record](migration/acceptance.md) for actual verification and uncovered branches.

<a id="dev-note"></a>

## Dev Note

None.
