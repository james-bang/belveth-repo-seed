---
description: "Use and maintain the repository's documentation rules, writing skills, and bilingual checks."
---

# belveth-repo-seed

English | [中文](README.zh.md)

## Summary

A foundation for AI agent collaboration, with shared practices and lasting project knowledge. Use bilingual content templates, Notes lifecycle rules, writing and development skills, pairing merges, and prompt tools. Adopt only the modules your project needs; business code can use another language.

The independently installable [BelVeth CLI](packages/cli/README.md) provides `bv seed` and `bv lint` for codebase Wiki and OKF. It requires Node.js 24; the complete workspace checks now include this package. Existing adopted documentation tools retain their own requirements. The CLI package carries its own GPL-3.0-or-later license.

## Table of Contents

- [Start](#start)
- [Maintain documents](#maintain-documents)
- [Checks and scope](#checks-and-scope)
- [Source and limits](#source-and-limits)
- [Adopt modules](#adopt-modules)
- [Merge host configuration](#host-configuration)
- [Configure host checks](#host-checks)
- [Validate adoption](#host-validation)
- [Dev Note](#dev-note)

<a id="start"></a>

## Start

Use Node.js `^22.19.0 || >=24.0.0`, pnpm `11.7.0`, and Git with a SHA-1 object database. Business code does not need to use Node.js. From a clone of this repository, install the locked tool dependencies:

```sh
pnpm install --frozen-lockfile
pnpm run test:docs
```

Read [AGENTS.md](AGENTS.md) for task routing and [the documentation standard](docs/AGENTS.md) before editing documents. Installation permits only esbuild's required native-transformer build script. To use selected materials in another project, follow [Adopt modules](#adopt-modules).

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

Websites, TypeScript business-document checkers, DSH product generators and module installers are outside this release. Adopted rules and methods are self-contained; projects do not need the upstream snapshot corpus. Use relative links for language switching. The [decoupling record](migration/records/decoupling/decoupling-distillation.md) explains product-specific removals, preserved methods and capability changes; its [acceptance record](migration/records/decoupling/decoupling-acceptance.md) reports the exercised new-project and existing-project paths.

<a id="adopt-modules"></a>

## Adopt modules

Require only the module entries the project needs in its root AGENTS: [Reference](docs/reference/README.md), [Guide](docs/guide/README.md), [Testing](docs/testing/README.md), [Notes](.agents/notes/README.md), [Postmortem](docs/postmortem/README.md) or [i18n](docs/i18n/README.md). Each entry routes tasks to its rules and templates. For example:

```markdown
## 文档能力

- 编写使用指南，遵循 [Guide](docs/guide/README.md)。
- 本项目指南维护中英文，遵循 [i18n](docs/i18n/README.md)。
- 项目决定记录遵循 [Notes](.agents/notes/README.md)，并按上述 i18n 规则维护。
```

A monolingual Guide needs only the first requirement. Other content modules and Notes also work without i18n; bilingual Notes require explicit i18n adoption and a selected active scope. The public foundation supplies all existing skills, but availability and background links do not adopt modules or execute their methods. Extended translation remains explicit-invocation only. Unused module material can stay on disk. Markdown declarations do not run setup; the agent performs the required configuration below.

On first transfer, copy the foundation and selected module materials unchanged, including their reference translations and sidecars. These supplied language versions do not impose translation duties on host content. The [module inventory](modules.json) declares delivery, ownership, dependencies and checks for seed maintainers; users do not edit it to activate modules. Keep tool source tests and their fixtures together.

New projects copy LICENSE and NOTICE. Existing projects retain their license and incorporate the complete seed LICENSE and NOTICE, including attribution and upstream license text. Copy Notes rules and tools, not seed decision records or frozen history. Initialize an empty archive manifest only when none exists; preserve existing records and seals byte for byte.

<a id="host-configuration"></a>

### Merge host configuration

For a new repository, establish README, AGENTS, package identity, business commands and a Git baseline. For an existing project, inspect and preserve its entries, package identity, scripts, CI, business tests and decision records; merge navigation and requirements into their existing owners.

Merge documentation dependencies from seed package.json without changing their ranges, preserve host dependencies and resolve conflicts explicitly. Copy the seed lockfile into a new tools-only package; for an existing package, regenerate and review the merged lockfile. Copy tsconfig and Vitest configuration only when absent; otherwise extend the host configuration for selected tools or use separately named tool configs. Preserve business `test` and `lint` commands; use `docs:lint` and `docs:test:tools` aliases when needed and bind callers through the project entry instead of rewriting module prose.

In AGENTS, bind behavior to actual source and interfaces, operations to real commands and tests, and decisions to the existing owner. Link the architecture, contributor instructions and applicable checks used by development methods; keep project document navigation in README. Existing locations remain valid. Templates are optional starting points: record their source and verified facts when generating pages, and never replace an existing owner with an unfilled template. Report missing facts explicitly. Preserve existing ADR/RFC history without inventing old alternatives or converting its records.

<a id="host-checks"></a>

### Configure host checks

Set `include` and `ignore` in the [Markdown manifest](scripts/markdown/markdown-scope.manifest.json) to cover adopted reference materials and actual host documents. Link and paragraph checks share this scope; the [budget manifest](scripts/markdown/doc-budgets.manifest.json) separately selects standing documents. Do not shrink coverage to hide broken adopted material.

If i18n is selected, configure the [pairing manifest](scripts/i18n/translation-pairing.manifest.json) and link its scope from AGENTS. Follow the [pairing contract](docs/i18n/README.md): `include` selects English paths and their companions, `ignore` permits retained artifacts outside active scanning, and `excluded` forbids companions. Pairing, confirmation, briefs, merges and link-locale checks share this scope. Include the Notes selected for bilingual maintenance; English-only Notes need no pairing. Change existing Notes through their [language procedure](.agents/notes/README.md#language-maintenance). Put frozen Notes in historical `ignore`, retaining inbound-link and archive checks; `excluded` cannot replace it.

Compose `test:docs` from the selected modules' declared checks: foundation supplies link, paragraph, budget and skill invocation metadata checks; i18n adds pairing and prompt checks; Notes adds classification, format and archive checks. Declare the commands in the host package and preserve business checks separately. Do not include `verify-migration`, `verify-capabilities` or migration acceptance in host checks. The seed keeps its capability tools, provenance, designs, reports, patches, ledger and migration fixtures. Selected materials must work without that material; deleting a required source link is not a repair.

<a id="host-validation"></a>

### Validate adoption

Review the lockfile, then run `pnpm install --frozen-lockfile`. Fill project documents from verified source, commands and operations, and execute every documented procedure. Compare delivered stable material with seed to detect altered contracts. Test each added document directory with a deliberate broken link, restore it, then run documentation checks and business tests separately. Report results and missing evidence.

For selected i18n, follow the [maintenance workflow](scripts/i18n/README.md#workflow) and [pairing merge setup](scripts/i18n/merge-setup.md). Confirm reviewed content and commit it for fresh-clone recovery. Content outside the declared scope requires no bilingual pairing. Pairing checks do not establish translation fidelity.

For Notes, establish a real Git baseline and follow the [lifecycle workflow](scripts/notes/README.md#validation). Configure `DSH_ARCHIVE_BASE_REF` so CI checks frozen history against a [trusted pre-change baseline](scripts/notes/README.md#baseline). Successful adoption does not prove protection survives capability removal.

Complete the applicable [host validation exercises](tests/adoption/README.md#host-validation). Use the [exit procedure](scripts/module-checks/README.md#exit) before retiring capabilities and the [replacement procedure](scripts/module-checks/README.md#replace) before transferring their responsibilities. Seed acceptance commands and their coverage belong to [independent adoption acceptance](tests/adoption/README.md#adoption); Python 3 is needed only for those seed exercises. Run `pnpm run test:all` for seed self-validation. [Earlier minimum-combination evidence](migration/records/minimal-capabilities/acceptance.md) remains specific to its recorded version.

<a id="dev-note"></a>

## Dev Note

None.
