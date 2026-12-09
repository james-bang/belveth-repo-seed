---
type: Decision
title: "Project documentation taxonomy"
decision_status: implemented
---

English | [中文](2026-12-09-project-documentation-taxonomy.zh.md)

## Problem

A command guide mixed lookup, a runnable example and version-specific upgrade actions. The former architecture overview also carried module-interface details. Adding DSH directory names without assigning those facts would create duplicate owners, while copying DSH product material would describe consumers Repo Seed does not have.

## Decision

Project docs use user, cookbook, core-guidelines, defensive-patterns, subsystems, persistence-changes, postmortem and upgrade-guide categories. The [documentation map](../../../../docs/README.md#ownership) and [directory instructions](../../../../docs/AGENTS.md) assign their subjects. The user guide keeps its anchors and links the extracted recipe and upgrade steps. Subsystem pages own interface and persisted-state references. The CLI and module sources own composition and flow. Project docs omit a separate architecture overview to avoid duplicating those facts.

The classification comparison uses DSH revision `da0d9842537f4ce472691d53ad9467eaa5a0b0a8` under its MIT terms. [Upstream placement rules](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/AGENTS.md) supply the reference, and [NOTICE](../../../../NOTICE) retains attribution. The pages describe Repo Seed's sources and existing methods. They do not import Cordis, Session schemas, DSH release machinery or a documentation website.

The published package retains the user guide, extracted example and upgrade instructions with working local links. Internal design rules, subsystem references and incident records stay repository-owned. Shared module assets and init output are unchanged. The [optional-bundle retirement](../simplification/2026-11-11-optional-document-bundles-retirement.md) remains in force; project directories do not reintroduce host templates.

Decision rationale stays in Agent Notes. Routine verification logs belong in ignored `.artifacts/`; lasting conclusions stay with their decision or PR, including source revision, commands, results and coverage limits. Persistence records require actual format changes; incident reports require observed failures.

The working tree has no `docs/records/` archive. Committed versions of the former reports and raw artifacts remain available at `1eeabdd6293331e581e490040d2971d8ee454295`. Useful citations name exact Git objects through `git show` instead of depending on a maintained archive entrance. An ordinary clone retains those objects through ancestry. No report copies or replacement archive are introduced.

This refines the layout in [project documentation ownership](2026-11-09-project-documentation-ownership.md), the entrance clauses in [source-import documentation](2026-11-10-source-import-documentation-home.md), and report retention in [local artifacts](../simplification/2026-11-12-local-validation-artifacts.md). Their delivery boundaries, source provenance, historical decisions and reporting lifecycle remain independently useful. The bundle-retirement decision is not superseded. No record qualifies for archival or consolidation.

## Alternatives considered

**Copy the DSH directories and their contents:** would import product contracts, runtime assumptions and maintenance tools absent from Repo Seed. Adapt the roles and link existing shared rules instead.

**Add only directory indexes pointing to the old flat pages:** would have preserved mixed ownership in the guide and the former architecture overview. The taxonomy moved coherent sections and kept their entry anchors.

**Restore the retired host bundles:** changes delivery and host adoption beyond the requested project documentation. The project directory structure is sufficient for this task.

**Keep reports or move them to another documentation directory:** retains a large historical corpus and its navigation obligations without a runtime consumer. Fixed Git revisions preserve the evidence while current decisions retain useful conclusions.

## Consequences

Readers can choose a document by task and depth. Moving pages requires atomic link, bilingual, publication and acceptance-fixture updates. The package publishes the extracted public content without publishing internal references. Host configuration syntax, persisted formats, frozen Notes and license bytes remain unchanged. This repository enrolls the extracted upgrade page in the existing Docs format check.

## Verification

Verification of the original taxonomy covered documentation, types, tools, installed public documentation, and independent workspace and clone recovery. The recipe command blocks run unchanged: preview leaves resources unwritten, the broken link exits 1, and the repaired check exits 0. Preservation comparisons retain the original command fences, migration steps, module diagram, frozen Notes and license bytes. Historical reports are verified through their cited Git objects. Mechanical pairing checks do not establish translation meaning; both language versions receive editorial review.
