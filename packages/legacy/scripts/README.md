---
description: "Find documentation checks, bilingual maintenance commands, and the tools used to validate changes to this seed."
---

# Repository scripts

English | [中文](README.zh.md)

## Summary

Find documentation checks, bilingual maintenance commands, and the tools used to validate changes to this seed.

## Table of Contents

- [Choose a module](#modules)
- [Environment and dependencies](#environment)
- [Validate a change](#validation)

<a id="modules"></a>

## Choose a module

| Module | Use it to |
|---|---|
| [Markdown](markdown/README.md) | Check links, paragraph layout, and configured document budgets |
| [i18n](i18n/README.md) | Check bilingual pairs, record reviewed text, and recover confirmation baselines |
| [Skills](skills/README.md) | Check cross-product skill invocation policies |
| [Module checks](module-checks/README.md) | Check seed module delivery relationships and run read-only exit preflight against a specified host |
| [Adoption acceptance](../tests/adoption/README.md) | Exercise adoption, replacement, exit and recovery in temporary hosts |
| [Migration](../../../migration/scripts/README.md) | Verify provenance and run migration maintenance acceptance |
| [Notes](notes/README.md) | Check record lifecycles, structure, and frozen archives |
| [Repository file discovery](repository/repo-files.ts) | Supply path matching, exclusions and symlink deduplication for Markdown, i18n and migration checks |

[Repository file discovery](repository/repo-files.ts) is an internal module without a standalone command. Callers supply repository paths, scan scope and exclusions, and own historical-retention policy. Its [tests](repository/repo-files.spec.ts) verify discovery behavior; after changes, run type checks, affected consumer tests and the documentation aggregate.

<a id="environment"></a>

## Environment and dependencies

Follow the [repository setup](../../../README.md#start), then run commands from the repository root. [package.json](../../../package.json) owns command definitions and dependency versions; [the lockfile](../../../pnpm-lock.yaml) fixes the installed resolution.

Installed commands use Node.js and package runtime dependencies: Markdown/GFM libraries parse document structure and js-yaml parses skill metadata. Package development additionally uses tsx, TypeScript, type declarations and Vitest as devDependencies. Reading documentation requires no installation.

<a id="validation"></a>

## Validate a change

Run the following commands after changing tools or their documentation:

```sh
pnpm run test:docs
pnpm run lint
pnpm run test:tools
```

The first command checks documentation, provenance and capability declarations, the second checks TypeScript types, and the third runs tool tests. Module pages describe focused checks. The [migration module](../../../migration/scripts/README.md) owns the separate isolated acceptance workflow.

Place scripts in responsibility-specific subdirectories and keep unit tests and configuration beside their owning tool; independent-host acceptance belongs in [tests/adoption](../tests/adoption/README.md). Consumers import across directories directly: Markdown owns parsing, repository owns file discovery, and i18n owns fixture cleanup. Update both languages and their confirmation record when editing a README. Changes to files tracked by the [migration ledger](../../../migration/files.json) also require reviewed hashes and patches; [adaptation records](../../../migration/changes.md) explain the requirement, reason, and verification.

<a id="dev-note"></a>

## Continuous protection

`pnpm run test:all` is the seed CI entry: documentation checks, tool types and tests, first-batch acceptance, Notes lifecycle acceptance, and independent module adoption. [Adoption acceptance](../tests/adoption/README.md) owns clean-install Python-host combinations and negative controls. Domain tests stay beside their tools.

Checks protect discovered links, structure, confirmation hashes and archive seals; semantic review owns meaning and business tests own host behavior. A passing count is not coverage. Remote CI execution, branch protection and untested platforms must be reported separately.

## Dev Note

None.
