---
description: "Understand Repo Seed's current architecture and find commands, decisions and engineering evidence."
---

# Repo Seed project documentation

English | [中文](README.zh.md)

## Summary

Read the current architecture before changing Repo Seed; commands, decision rationale and engineering evidence have separate owners. This directory describes Repo Seed itself. Rules and templates for other projects are maintained in [CLI assets](../foundation/assets).

## Table of Contents

- [Reading path](#reading)
- [Document ownership](#ownership)

<a id="reading"></a>

## Reading path

Start with the [CLI guide](../README.md) for installation and commands, then read [architecture](architecture.md) for responsibilities, foundation domains and resource ownership. Completed planning documents remain in Git history.

The [module integration proposal](designs/2026-11-14-module-protocol.md) defines how Foundation, modules and the CLI would deliver code and materials together. It follows Notes sealing through a monolingual and a bilingual host and specifies migration and acceptance.

Current rationale lives in [Agent Notes](../.agents/notes/). [Source-import history](records/source-import/README.md) preserves source imports and version-specific evidence. The [repository README](../README.md) owns development commands.

Use [engineering acceptance records](records/README.md) for retained evidence about repository changes and their verification limits.

The [adoption decision](../.agents/notes/implemented/architecture/2026-11-13-user-journey.md) explains first-use defaults, handoff and reviewed copy upgrades; the [acceptance record](records/user-journey/acceptance.md) retains installed-host evidence and its limits.

The [root integration decision](../.agents/notes/implemented/architecture/2026-11-13-root-agent-entry.md) explains automatic first integration, preservation, repeated execution and failure recovery; its [acceptance record](records/root-agent-entry/acceptance.md) retains real installation, interruption and Agent-reading evidence.

<a id="ownership"></a>

## Document ownership

| Content | Owner |
|---|---|
| Repo Seed's current architecture | This directory |
| Selected engineering acceptance records | [records](records/README.md) |
| Installed CLI usage and public commands | The CLI README |
| Rules and templates delivered to other projects | assets |
| Current decision rationale | Root Agent Notes |
| Source snapshots and migration evidence | [Migration Git archive](records/source-import/README.md#archive) |

Project pages link to delivered rules when they apply. Editing project documentation does not change what init delivers.

## Dev Note

None.
