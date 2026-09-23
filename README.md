---
description: "Develop BelVeth CLI and independently installable legacy documentation tools."
---

# belveth-repo-seed

English | [中文](README.zh.md)

## Summary

A foundation for AI agent collaboration, with shared practices and lasting project knowledge. Choose [BelVeth CLI](packages/cli/README.md) for codebase Wiki scaffolding and OKF lint, or [legacy](packages/legacy/README.md) for Markdown, bilingual and Notes checks with manually adopted rules and templates. Each package owns its installation contract and license.

## Table of Contents

- [Start](#start)
- [Adopt modules](#adopt-modules)
- [Maintain documents](#maintain-documents)
- [Checks and scope](#checks-and-scope)
- [Source and limits](#source-and-limits)
- [Dev Note](#dev-note)

<a id="start"></a>

## Start

The complete workspace requires Node.js 24 and pnpm `11.7.0`. Install locked dependencies and build legacy before using repository documentation commands:

```sh
pnpm install --frozen-lockfile
pnpm run build:legacy
pnpm run test:docs
```

Read [AGENTS.md](AGENTS.md) for adopted rules and task routing. Business code in adopting projects may use another language. Only esbuild's native-transformer build script is enabled during dependency installation.

<a id="adopt-modules"></a>

## Adopt modules

Follow [legacy manual adoption](packages/legacy/README.md#adopt-modules) for independent installation, module selection, configuration and Git workflows. Tools stay in the package; selected materials are copied and merged manually. CLI usage is documented in its own package entry. Installation does not configure host rules or Git automatically.

<a id="maintain-documents"></a>

## Maintain documents

Edit authored rules under `packages/legacy`; `materials/` and `dist/` are build outputs. Root document aliases use built material for this repository's own adoption. Bilingual history is maintained on the authored package files, not these generated aliases. Root Skills and Notes rules are manually synchronized material copies; repository Notes and frozen archives stay at the root. Follow [i18n](packages/legacy/docs/i18n/README.md) for the declared bilingual scope and confirm only reviewed pairs:

```sh
pnpm run verify-translation-pairing --write README.md
pnpm run verify-translation-pairing README.md
pnpm run test:docs
```

Commit reviewed language files with their sidecar so fresh clones can recover confirmed Git objects. Pairing verifies structure and recorded hashes; human or Agent review establishes faithful meaning. Frozen records and raw historical evidence are not rewrite targets.

<a id="checks-and-scope"></a>

## Checks and scope

| Command | Responsibility |
|---|---|
| `pnpm run build:legacy` | Build legacy executables and manual adoption materials |
| `pnpm run test:docs` | Documentation, bilingual state, Notes, provenance and package capability declarations |
| `pnpm run lint` | Type checks for repository maintenance and both packages |
| `pnpm run test:tools` | Legacy tool tests and CLI build/tests |
| `pnpm run test:acceptance` | Isolated repository maintenance and failure cases |
| `pnpm run test:acceptance:notes` | Installed legacy Notes lifecycle and frozen-history checks |
| `pnpm run test:acceptance:adoption` | Independent package installation, manual adoption and lifecycle exercises |
| `pnpm run test:all` | Complete local workspace validation |

[Markdown scope](.belveth/legacy/markdown-scope.manifest.json) and [bilingual scope](.belveth/legacy/translation-pairing.manifest.json) belong to this repository. Package validation does not prove arbitrary host compatibility, remote CI or untested platforms. Business checks remain host-owned.

<a id="source-and-limits"></a>

## Source and limits

[Migration materials](migration/README.md) retain designs, upstream snapshots, exact patches and versioned evidence for both packages. [Legacy packaging design](migration/designs/completed/2026_09_23-03-Legacy独立包与手动接入设计.md) defines its delivery boundaries. Historical results apply to their recorded versions. Legacy retains MIT attribution; the CLI carries GPL-3.0-or-later independently. This workspace does not publish packages automatically.

<a id="dev-note"></a>

## Dev Note

None.
