# Agent Note: Organize extensions by module and compose bilingual policy at the CLI

Status: proposed

English | [中文](2026-11-14-module-protocol.zh.md)

## Problem

An extension's runtime, materials, host instructions and selection logic live in different central directories. The archive Skill also asks its caller to interpret a language policy that belongs to the host. Adding or removing an extension therefore requires finding assumptions outside its code.

## Proposal

Use one Foundation with its own code, materials and tests, a self-contained directory per extension, and a single release registration. The CLI consumes module contributions and composes cross-capability operations. Notes owns record groups and immutable seals. Foundation i18n owns pairing. The application decides how to combine their public operations before writing. The [design](../../../../docs/designs/2026-11-14-module-protocol.md) owns the detailed protocol, host behavior and migration.

The proposal refines the physical placement in the [shared asset decision](../../implemented/architecture/2026-11-12-shared-assets-ownership.md) and the delivery of instructions in the [conditional navigation decision](../../implemented/architecture/2026-11-12-conditional-host-navigation.md). It preserves their single editable sources, optional adoption and host-owned copies. The [Foundation domains](../../implemented/architecture/2026-11-11-foundation-domain-boundaries.md), [single package](../../implemented/architecture/2026-11-12-single-root-package.md) and [Notes independence](../../implemented/architecture/2026-11-12-notes-i18n-independence.md) decisions still govern shipped behavior. Reconcile affected clauses when the relevant batch ships.

## Alternatives considered

**Group all executable code and all deliverable materials separately.** This gives each artifact type a predictable home but spreads one module's full delivery across owners and makes unrelated directories change together.

**Let Notes invoke i18n conditionally.** The archive workflow could call the check directly, but every Notes implementation and Skill author would have to understand the host's language policy.

**Distribute each module as an independently loaded package.** This would allow independent release schedules. The built-in modules currently share one release and have no requirement for third-party runtime loading.

## Acceptance criteria

A maintainer can register an ordinary module once. A release without Notes can build and use Foundation and Wiki. The same Notes delivery can seal in a monolingual host, reject an invalid selected pair before writing, and protect frozen bytes after a language policy change. Existing host records, customized copies, published links and root instructions survive an installed-package upgrade under the design's migration procedure.

## Risks

Installed source links can break when paths move. An existing host may still invoke an old Skill name or have customized its guidance. Scope-based pair validation needs the original path and actual candidate bytes, including when the archive destination is ignored. These require installed-host and trusted-baseline cases alongside module tests.
