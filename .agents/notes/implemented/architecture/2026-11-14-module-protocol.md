---
type: Decision
title: "Organize extensions by module and compose bilingual policy at the CLI"
decision_status: implemented
---

English | [中文](2026-11-14-module-protocol.zh.md)

## Problem

An extension's runtime, materials, host instructions and selection logic live in different central directories. The archive Skill also asks its caller to interpret a language policy that belongs to the host. Adding or removing an extension therefore requires finding assumptions outside its code.

## Decision

Current source ownership follows the [flat module layout](2026-12-08-flat-module-layout.md).

Give each module a self-contained directory for its code, materials and tests. Register the product modules once in the release. The CLI consumes module contributions and composes cross-capability operations. Notes owns record groups and immutable seals. The i18n module owns pairing. The application decides how to combine their public operations before writing. The [module protocol](../../../../docs/subsystems/module-protocol.md) owns the detailed protocol, host behavior and migration.

This decision refines the physical placement in the [shared asset decision](../architecture/2026-11-12-shared-assets-ownership.md) and the delivery of instructions in the [conditional navigation decision](../architecture/2026-11-12-conditional-host-navigation.md). It preserves their single editable sources, optional adoption and host-owned copies. The [Foundation domains](../architecture/2026-11-11-foundation-domain-boundaries.md), [single package](../architecture/2026-11-12-single-root-package.md) and [Notes independence](../architecture/2026-11-12-notes-i18n-independence.md) decisions still govern shipped behavior.

## Alternatives considered

**Group all executable code and all deliverable materials separately.** This gives each artifact type a predictable home but spreads one module's full delivery across owners and makes unrelated directories change together.

**Let Notes invoke i18n conditionally.** The archive workflow could call the check directly, but every Notes implementation and Skill author would have to understand the host's language policy.

**Distribute each module as an independently loaded package.** This would allow independent release schedules. The built-in modules currently share one release and have no requirement for third-party runtime loading.

## Consequences

One registration connects an ordinary module to the CLI and distribution. Hosts upgrading adopted materials coordinate active copies and root instructions and preserve customizations and frozen files. Adopters verify the capabilities they select. Installed and cropped releases (`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/module-protocol/acceptance.md'`)
