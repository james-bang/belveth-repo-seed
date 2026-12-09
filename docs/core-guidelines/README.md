---
description: "Design Repo Seed changes around module ownership, host policy and shared resource sources."
---

# Design guidelines

English | [中文](README.zh.md)

## Summary

Use these rules when extending Repo Seed. Keep product policy with its module, let the CLI compose operations, and preserve the host's control over adopted files. The [architecture](../architecture.md) describes the current components; these rules guide changes to them.

## Table of Contents

- [Module boundaries](#module-boundaries)
- [Host ownership](#host-ownership)
- [Resource ownership](#resource-ownership)

<a id="module-boundaries"></a>

## Module boundaries

Put implementation, domain tests and delivered assets in the owning module. Keep CLI parsing, output and cross-module wiring in `cli/`. Add a module contribution through the [module protocol](../subsystems/module-protocol.md) instead of teaching the generic runner about one module's policy.

Keep imports acyclic. Shared modules cannot import product-module policy; Formats cannot access host files or processes. Notes cannot import i18n directly. The CLI supplies their optional integration. The [dependency test](../../tests/architecture/dependencies.test.ts) checks these boundaries.

<a id="host-ownership"></a>

## Host ownership

Treat configuration, authored documents and reviewed Git history as host-owned inputs. An installation provides tools and resources; it does not choose the host's language policy or replace its checks. Keep selection explicit and verify the selected host through the [user guide](../user/README.md#configure-checks).

Validate paths, configuration and external data at their owning boundaries. Reuse the existing readers and parsers instead of duplicating their validation inside each operation. Review write and failure behavior with the [defensive patterns](../defensive-patterns/README.md).

<a id="resource-ownership"></a>

## Resource ownership

Edit delivered rules and templates in module `assets/`, where their consumers read them. The development aliases under `.agents/` point to those sources. Project pages under `docs/` describe Repo Seed itself; adding a page does not add a host capability. The [resource overview](../../modules/adoption/assets/README.md) owns delivery locations and checks.

Keep each maintained fact with one owner. Link current behavior to its reference, rationale to [Agent Notes](../../.agents/notes/), incident evidence to [postmortems](../postmortem/README.md), and verification commands to the [contributing guide](../../CONTRIBUTING.md#checks-and-scope).

## Dev Note

None.
