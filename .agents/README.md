---
description: "Find the methods, decision records and checks needed to work on BelVeth."
---

# Work on this project

English | [中文](README.zh.md)

## Summary

Start with the [project instructions](../AGENTS.md) to choose the rules and checks for your task. This directory connects shared methods, durable decisions and [tool settings](config/config.yml). Project explanations, designs and engineering evidence belong in [docs](../docs/README.md).

## Contents

- [Choose a task](#choose-a-task)
- [Maintain collaboration resources](#maintain-collaboration-resources)

## Choose a task

| Task | Start here | Verify with |
|---|---|---|
| Change code | [CLI source](../packages/cli/src/README.md) and its directory instructions | The build, type checks and relevant tests in the [project entry](../AGENTS.md) |
| Write or update documentation | [Documentation method](skills/dsh-doc/SKILL.md), then the document's format owner | Project documentation checks and factual review |
| Make a durable decision | [Existing Notes and lifecycle](notes/README.md) | Supersession review and Notes checks |
| Change check scope | [Selected capabilities](config/config.yml) and [configuration contract](../packages/cli/README.md#configuration-layout) | Relevant checks against the selected host |

Read only the methods needed for the task. Directory names do not automatically activate instructions or capabilities. Root AGENTS.md remains the owner of global project instructions.

## Maintain collaboration resources

Edit reusable delivery rules in [CLI assets](../packages/cli/assets); root Skills and Notes rules are adopted copies that require reviewed synchronization. Actual decisions and frozen history stay in this directory. Follow the [Notes lifecycle](notes/README.md) before replacing an active decision or touching archive metadata.

The CLI interprets config/config.yml and the separate docs and i18n manifests under config. Paths inside those settings remain relative to the project root. Wiki-local .belveth contracts and templates remain with their selected content directory.

## Dev Note

None.
