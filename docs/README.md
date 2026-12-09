---
description: "Find Repo Seed user tasks, architecture, subsystem references and decisions."
---

# Repo Seed project documentation

English | [中文](README.zh.md)

## Summary

Find the relevant user task, architecture, interface reference and decision before changing Repo Seed. This directory describes Repo Seed itself. Rules and templates for other projects are maintained in [CLI assets](../modules/adoption/assets/README.md).

## Table of Contents

- [Reading path](#reading)
- [Document ownership](#ownership)

<a id="reading"></a>

## Reading path

Start with the [CLI README](../README.md) to install the tool, the [user guide](user/README.md) for commands, or the [cookbook](cookbook/README.md) for a task with a visible result.

Read [architecture](architecture.md) for composition and operation flow. Module maintainers use the [integration protocol](subsystems/module-protocol.md) for registration, resources and cross-module commands.

Current rationale lives in [Agent Notes](../.agents/notes/). The [source-import closure](../.agents/notes/implemented/process/2026-11-09-source-import-closure.md) retains historical revisions and original paths. The [contributing guide](../CONTRIBUTING.md#start) owns development and verification commands.

<a id="ownership"></a>

## Document ownership

| Content | Owner |
|---|---|
| Installation, configuration and command contracts | [user](user/README.md) |
| Task recipes with verifiable results | [cookbook](cookbook/README.md) |
| Design rules | [core-guidelines](core-guidelines/README.md) |
| Defect checks for code review | [defensive-patterns](defensive-patterns/README.md) |
| Module interfaces and current persisted state | [subsystems](subsystems/README.md) |
| Format changes and compatibility evidence | [persistence-changes](persistence-changes/README.md) |
| Required user actions during upgrades | [upgrade-guide](upgrade-guide/README.md) |
| Incidents, causes and prevention | [postmortem](postmortem/README.md) |
| Repo Seed's current composition and operation flow | [architecture](architecture.md) |
| Rules and templates delivered to other projects | assets |
| Current decision rationale | Root Agent Notes |

Project pages link to delivered rules when they apply. Editing project documentation does not change what init delivers.

## Dev Note

None.
