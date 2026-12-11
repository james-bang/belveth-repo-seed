---
type: Decision
title: "Module-owned init guidance templates"
decision_status: implemented
---

English | [中文](2026-12-08-init-guidance-templates.zh.md)

## Problem

Editing init guidance requires finding text across the CLI registry, module code and a Wiki reference copied to the host. Wiki readers who integrate the root instructions manually also have to rebase the example to their configured content directory.

## Decision

Each selected module supplies root instructions and an init task from `assets/init.md` within its module directory. The module provides its configured values to the shared renderer. Adoption owns the common root introduction and handoff steps. The registry determines the order. The generator uses each registered ID for the module heading and the paired comments that mark its source boundaries. The [root integration decision](2026-11-13-root-agent-entry.md) governs how the CLI handles the whole rendered entry.

Each nonblank line in a module’s text fence provides a handoff step. Adoption places the selected modules between shared preparation and final verification. The terminal output and JSON read the same groups.

Generated entries route Docs work to its documentation Skill, i18n work to bilingual maintenance, and Wiki reading and authoring to separate targets. The Notes archive reference links to the original-path pairing procedure when i18n is selected.

The package ships the templates. Host resource delivery carries the rendered output and the separately selected references. For manual Wiki integration, the [Wiki contract](../../../../modules/wiki/assets/references/wiki/SCHEMA.md#root-integration) directs readers to the same init preview used to render the automatic entry.

## Alternatives considered

**Keep all init wording in a central CLI template directory.** Module instructions change alongside that module’s resources and configuration. A separate directory would give maintainers two places to find work on one module.

**Deliver a separate Wiki example for manual root integration.** It requires manually rewriting the example’s path and maintaining a second method to obtain the same instructions. The configured preview already supplies the resolved links.

## Consequences

Editing a module’s template can change the root entry for hosts that select it. The generated block remains subject to the existing review rule when it differs. Package validation exercises the installed templates and the Wiki manual merge.

## Verification

The [package acceptance test](../../../../tests/acceptance/package.ts) checks the template paths in the installed package, the host resource boundary and preservation of a manually merged entry. The [resource check](../../../../scripts/maintenance/verify-resources.ts) compares this repository’s marked block with the same generated entry used by init.
