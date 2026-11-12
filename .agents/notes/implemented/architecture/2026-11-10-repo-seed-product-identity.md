# Agent Note: Repo Seed product identity

Status: implemented

English | [中文](2026-11-10-repo-seed-product-identity.zh.md)

## Problem

BelVeth is a brand with multiple products. A package named after its generic CLI and a command derived from the brand do not identify this repository's product. Renaming only visible headings would leave installation paths, adopted source links and Git drivers bound to the old identity.

## Decision

The product is BelVeth Repo Seed. Its package is `@belveth/repo-seed`, its executable is `repo-seed`, its package directory is [the repository root](../../../../), and initialization is `repo-seed init`. The repository retains the name belveth-repo-seed. Internal CLI and seed implementation filenames describe their responsibilities and remain unchanged.

The [package guide](../../../../README.md) owns installation and current commands. The root manifest, single lockfile importer, source-link adaptation, delivered instructions and acceptance use the product name. CLI registrations declare current commands without old-name aliases or host-upgrade procedures.

Configuration, Wiki-local .belveth resources, pairing formats, Git-driver keys and archive seals keep their existing contracts. License and attribution bytes, sealed Notes, recorded JSON and compressed logs remain unchanged. Historical designs and acceptance narratives retain their recorded names, commands, dates and limits; only links to relocated current files are repaired. New validation does not rewrite old evidence.

This partially supersedes naming in the [unified CLI decision](2026-11-09-unified-knowledge-cli.md). Fixed composition, domain selection, host ownership and historical support obligations remain there and in the [Legacy packaging decision](2026-09-23-legacy-package.md). No Note is fully superseded, archived or deleted.

The [single-root package decision](2026-11-12-single-root-package.md) owns the checkout location, root manifest and publication boundary. This record retains its independent product, host-data and recovery rationale.

The [prerelease cleanup decision](../simplification/2026-11-12-prerelease-cleanup.md) owns removal of completed plans and old-version upgrade procedures. This record retains its independent architecture, host-ownership and history rationale.

## Alternatives considered

**Keep the brand-wide CLI identity:** retains shorter names but does not identify Repo Seed among BelVeth products.

**Keep packages/cli as the package directory:** describes the interface, but leaves the single delivered product's directory different from its package identity. Product naming keeps source, resources and tests identifiable; the root-package decision owns their physical home.

## Consequences

Existing consumers must update the old package, executable and initialization command together. Corresponding source and license delivery remain available under the new package. Command tests check init and reject the retired subcommand; real package installation checks the executable, source links and host boundaries. Independent workspace, adoption and lifecycle acceptance exercise the new bindings without changing preserved history. These checks do not establish registry publication, remote CI, arbitrary external-host compatibility or Agent content quality.
