---
description: "Develop BelVeth Repo Seed to adopt repository collaboration rules and maintain project knowledge."
---

# BelVeth Repo Seed

English | [中文](README.zh.md)

## Summary

[Repo Seed](packages/repo-seed/README.md), a BelVeth product, provides Wiki scaffolding, documentation checks, Notes and bilingual maintenance through `repo-seed`. Host content, configuration and Git history remain host-owned. Other-language projects can install the package without adopting this workspace.

## Table of Contents

- [Adopt the CLI](#adopt-modules)
- [Develop this repository](#start)
- [Maintain documents](#maintain-documents)
- [Checks and scope](#checks-and-scope)
- [Source and limits](#source-and-limits)

<a id="adopt-modules"></a>

## Adopt the CLI

Start with the [host-local quick start](packages/repo-seed/README.md): install the CLI, select documentation checks, seed shared Skills and connect the host instructions. Wiki, Notes and bilingual maintenance can be added deliberately. Installing tools does not configure Git or merge root instructions.

<a id="start"></a>

## Develop this repository

This repository reads shared references and Skills through two relative directory symlinks. Edit packages/repo-seed/assets directly and navigate its links from that physical source. Configuration and actual Notes remain project-owned files under .agents; downstream installations use regular copies. Clone acceptance exercises the aliases on the executed platform.

Use Node.js 24 and pnpm 11.7.0:

```sh
pnpm install --frozen-lockfile
pnpm run build:cli
pnpm run test:docs
```

[AGENTS.md](AGENTS.md) owns repository rules, task methods and required checks. Only esbuild's native-transformer build script is enabled during dependency installation.

<a id="maintain-documents"></a>

## Maintain documents

Edit rules in `packages/repo-seed/assets`, tools in `packages/repo-seed/src`. Root instructions link directly to package resources. Read [project documentation](docs/README.md) for the implemented architecture and product designs. Project documents in `docs/` and delivered rules in `packages/repo-seed/assets/` have separate owners. Root Agent inputs select the shared source terminology and template; package-source prompt checks use a temporary host assembled from the delivered assets. Root references and Skills are directory aliases to those sources; Notes entries link the shared guidance. Edit the source rather than maintaining another copy. Actual Notes and frozen archives remain at the root. Follow [i18n](packages/repo-seed/assets/references/i18n/maintenance.md) and confirm only reviewed pairs:

```sh
pnpm exec repo-seed i18n confirm README.md
pnpm exec repo-seed i18n check README.md
pnpm run test:docs
```

Commit language files with their sidecar so ordinary clones can recover confirmed Git objects. Hash checks do not prove translation fidelity. Frozen Notes remain unchanged; source-import evidence is retained in the Git archive described below.

<a id="checks-and-scope"></a>

## Checks and scope

| Command | Responsibility |
|---|---|
| `pnpm run build:cli` | Build the executable |
| `pnpm run test:docs` | One aggregate lint, translation prompt and delivered resources |
| `pnpm run lint` | Repository and package type checks |
| `pnpm run test:tools` | Wiki, shared documentation, Notes and i18n regression tests |
| `pnpm run test:acceptance:workspace` | Independent repository and ordinary clone recovery |
| `pnpm run test:acceptance:notes` | English-only and bilingual Notes lifecycles |
| `pnpm run test:acceptance:adoption` | Independent host adoption, business tasks and safe withdrawal |
| `pnpm run test:acceptance:package` | One installed package: host boundaries, specialized operations and Wiki contracts |
| `pnpm run test:all` | All required local checks |

[Configuration](.agents/repo-seed-config.yml) selects `docs`, `notes` and `i18n` here. [Markdown scope](.agents/repo-seed-config.yml) and [pairing scope](.agents/repo-seed-config.yml) use the `docs` and `i18n` sections of the same file; see [existing-host migration](packages/repo-seed/README.md#configuration-layout). CI supplies a trusted pre-change `DSH_ARCHIVE_BASE_REF`; `repo-seed lint --base <commit>` overrides it. [Exit preflight](scripts/maintenance/README.md#exit) protects retained content and history when checks are withdrawn. Business validation belongs to the host.

<a id="source-and-limits"></a>

## Source and limits

[Migration materials](docs/records/source-import/README.md) retain provenance and versioned evidence. [Legacy integration](docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md") records the migration and old-version support boundary. The CLI retains OpenKnowledge GPL-3.0-or-later and DSH MIT notices. No publication, remote CI run or untested platform support is implied. Full Wiki content and its maintenance index remain separate MVP work.

## Dev Note

None.
