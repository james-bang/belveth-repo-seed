---
description: "Develop BelVeth CLI and independently installable legacy documentation tools."
---

# belveth-repo-seed

English | [中文](README.zh.md)

## Summary

Build and maintain project knowledge and documentation practices with independently installable tools. This workspace maintains [BelVeth CLI](packages/cli/README.md), [legacy](packages/legacy/README.md) and reusable rules for AI Agent collaboration. Each package owns its installation contract and license.

## Table of Contents

- [Choose tools](#adopt-modules)
- [Develop this repository](#start)
- [Maintain documents](#maintain-documents)
- [Checks and scope](#checks-and-scope)
- [Source and limits](#source-and-limits)
- [Dev Note](#dev-note)

<a id="adopt-modules"></a>

## Choose tools

| Need | Package | Adoption |
|---|---|---|
| Initialize a codebase Wiki and check OKF knowledge | [BelVeth CLI](packages/cli/README.md) | Install the package and use `bv seed` and `bv lint` |
| Check Markdown, bilingual pairs and Agent Notes; adopt documentation rules and templates | [legacy](packages/legacy/README.md) | Install `bv-legacy` and manually copy and merge selected materials |

Adopting projects may use other programming languages; using a package does not require adopting this entire workspace. The CLI runs independently of legacy. Both packages currently use locally built tarballs for installation. Follow the package entries for installation and usage, and [legacy manual adoption](packages/legacy/README.md#adopt-modules) for module selection, configuration and Git workflows. Installing legacy does not automatically configure host rules or Git.

<a id="start"></a>

## Develop this repository

The complete workspace requires Node.js 24 and pnpm `11.7.0`. Install locked dependencies and build legacy before using repository documentation commands:

```sh
pnpm install --frozen-lockfile
pnpm run build:legacy
pnpm run test:docs
```

Read [AGENTS.md](AGENTS.md) for adopted rules and task routing. Only esbuild's native-transformer build script is enabled during dependency installation.

<a id="maintain-documents"></a>

## Maintain documents

Edit reusable legacy rules under `packages/legacy`; its `materials/` and `dist/` are build outputs. Root `docs/` points to built material for this repository's own adoption, so maintain those rules and their bilingual history in the package sources. Root Skills and Notes rules are manually synchronized material copies. Maintain the root README, CLI documentation and actual repository Notes at their own locations; frozen archives remain at the root. Follow [i18n](packages/legacy/docs/i18n/README.md) for the declared bilingual scope and confirm only reviewed pairs:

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
| `pnpm run build:cli` | Build the CLI executable |
| `pnpm run build:legacy` | Build legacy executables and manual adoption materials |
| `pnpm run test:docs` | Documentation, bilingual state, Notes, provenance and package capability declarations |
| `pnpm run lint` | Type checks for repository maintenance and both packages |
| `pnpm run test:tools` | Legacy tool tests and CLI build/tests |
| `pnpm run test:acceptance` | Isolated repository maintenance and failure cases |
| `pnpm run test:acceptance:notes` | Installed legacy Notes lifecycle and frozen-history checks |
| `pnpm run test:acceptance:adoption` | Independent package installation, manual adoption and lifecycle exercises |
| `pnpm run test:acceptance:package` | Install and exercise the legacy tarball outside the workspace |
| `pnpm run test:all` | Complete local workspace validation |

[Markdown scope](.belveth/legacy/markdown-scope.manifest.json) and [bilingual scope](.belveth/legacy/translation-pairing.manifest.json) belong to this repository. Package validation does not prove arbitrary host compatibility, remote CI or untested platforms. Business checks remain host-owned.

<a id="source-and-limits"></a>

## Source and limits

[Migration materials](migration/README.md) retain designs, upstream snapshots, exact patches and versioned evidence for both packages. [Legacy packaging design](migration/designs/completed/2026_09_23-03-Legacy独立包与手动接入设计.md) defines its delivery boundaries. Historical results apply to their recorded versions. Legacy retains MIT attribution; the CLI carries GPL-3.0-or-later independently. This workspace does not publish packages automatically.

<a id="dev-note"></a>

## Dev Note

None.
