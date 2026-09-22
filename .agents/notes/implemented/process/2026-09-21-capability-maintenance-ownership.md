# Agent Note: Capability maintenance ownership

Status: implemented

English | [中文](2026-09-21-capability-maintenance-ownership.zh.md)

## Problem

Capability declarations, adoption instructions and lifecycle validation remain necessary after the original migration finishes. Keeping these entry points beside migration tools makes the maintained product boundary unclear and encourages treating current architecture as historical migration material.

## Decision

The root [module inventory](../../../../modules.json) owns capability delivery, dependencies and check declarations. The root [README](../../../../README.md#adopt-modules) owns module selection and host setup. [Capability tools](../../../../scripts/capabilities/README.md) own exit and replacement procedures, architecture checks, read-only exit preflight, adoption and lifecycle acceptance, their tests and fixtures. Each procedure lives beside its user entry; Notes and i18n retain their own maintenance and historical-protection rules. Public command names and the declared capability dependency graph remain unchanged.

These are seed maintenance materials, not another adoptable module or a host registry. Every capability-tool file within the managed scope has an explicit non-delivery exception. The architecture checker rejects references from delivered materials into this directory, including canonical symlink targets. Hosts continue to declare their choices, facts and checks through their own entry points and configuration.

[Migration](../../../../migration/README.md) retains source originals, exact current patches, adaptation and file ledgers, historical designs and evidence, provenance verification and migration maintenance acceptance. Raw historical outputs and frozen Notes retain their bytes and paths; non-frozen historical Markdown receives only necessary link repairs. Current provenance follows relocated target paths without rewriting source identities.

## Alternatives considered

**Keep all capability maintenance under migration:** avoids a coordinated move but gives ongoing product architecture the ownership of a completed migration process.

**Move only modules.json:** improves the inventory entry point while leaving its adoption procedure and operational consumers under the wrong owner. Moving their existing cohesive files together keeps the boundary understandable without new wrappers or duplicate inventories.

## Consequences

Moves require coordinated links, command paths, test fixtures, bilingual scope and provenance updates. Existing command users retain their entry points; callers of old source paths must use the current locations. There are no forwarding files or automatic installation changes.

This decision partially supersedes the placement in [migration material organization](2026-09-17-migration-material-organization.md); its topic grouping and historical-preservation rationale remain active. The [capability architecture](2026-09-17-pluggable-capabilities.md) retains its dependency, stable-delivery and lifecycle contracts. Neither record qualifies for archival or deletion.

## Verification

Architecture tests cover the relocated CLI, dependency boundaries and direct or symlinked references into seed capability tools. Adoption acceptance verifies hosts receive neither the capability-tool directory nor the seed module inventory. Documentation, type and tool checks, migration maintenance acceptance and adoption/lifecycle acceptance cover the coordinated move. The [relocation record](../../../../migration/records/capability-ownership/acceptance.md) owns executed results and remaining limits.
