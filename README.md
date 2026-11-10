---
description: "Develop the unified BelVeth CLI for project knowledge and documentation maintenance."
---

# belveth-repo-seed

English | [中文](README.zh.md)

## Summary

[BelVeth CLI](packages/cli/README.md) provides Wiki scaffolding, documentation checks, Notes and bilingual maintenance through `bv`. Host content, configuration and Git history remain host-owned. Other-language projects can install the package without adopting this workspace.

## Table of Contents

- [Adopt the CLI](#adopt-modules)
- [Develop this repository](#start)
- [Maintain documents](#maintain-documents)
- [Checks and scope](#checks-and-scope)
- [Source and limits](#source-and-limits)

<a id="adopt-modules"></a>

## Adopt the CLI

Build a local tarball and follow the [package instructions](packages/cli/README.md#adopt-modules). New projects use the fixed composition; existing projects select built-in checks and manually merge rules. Reference, Guide, Testing and Postmortem remain optional resources. Installing tools does not configure Git or merge root instructions.

<a id="start"></a>

## Develop this repository

Use Node.js 24 and pnpm 11.7.0:

```sh
pnpm install --frozen-lockfile
pnpm run build:cli
pnpm run test:docs
```

[AGENTS.md](AGENTS.md) owns repository rules. The [collaboration entry](.agents/README.md) routes tasks to methods, decisions and settings. Only esbuild's native-transformer build script is enabled during dependency installation.

<a id="maintain-documents"></a>

## Maintain documents

Edit rules in `packages/cli/assets`, tools in `packages/cli/src`. Root instructions link directly to package resources. Read [project documentation](docs/README.md) for the implemented architecture and product designs. Project documents in `docs/` and delivered rules in `packages/cli/assets/` have separate owners. The pairing manifest selects the package terminology; prompt validation explicitly selects the package assets. Root Skills and Notes rules are adopted copies; manually review and synchronize them after source changes. Actual Notes and frozen archives remain at the root. Follow [i18n](packages/cli/assets/docs/i18n/README.md) and confirm only reviewed pairs:

```sh
pnpm exec bv i18n confirm README.md
pnpm exec bv i18n check README.md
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
| `pnpm run test:acceptance:host-package` | Installed aggregate, host boundaries and specialized operations |
| `pnpm run test:acceptance:wiki-package` | Installed Wiki contracts, schemas, paths and file protection |
| `pnpm run test:all` | All required local checks |

[Configuration](.agents/config/config.yml) selects `docs`, `notes` and `i18n` here. [Markdown scope](.agents/config/docs/markdown-scope.manifest.json) and [pairing scope](.agents/config/i18n/translation-pairing.manifest.json) are owned by `.agents/config/docs/` and `.agents/config/i18n/`; see [existing-host migration](packages/cli/README.md#configuration-layout). CI supplies a trusted pre-change `DSH_ARCHIVE_BASE_REF`; `bv lint --base <commit>` overrides it. [Exit preflight](scripts/maintenance/README.md#exit) protects retained content and history when checks are withdrawn. Business validation belongs to the host.

<a id="source-and-limits"></a>

## Source and limits

[Migration materials](docs/records/source-import/README.md) retain provenance and versioned evidence. [Legacy integration](docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Flegacy-cli-integration%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/legacy-cli-integration/acceptance.md") records the migration and old-version support boundary. The CLI retains OpenKnowledge GPL-3.0-or-later and DSH MIT notices. No publication, remote CI run or untested platform support is implied. Full Wiki content and its maintenance index remain separate MVP work.

## Dev Note

None.
