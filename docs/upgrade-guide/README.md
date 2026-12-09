---
description: "Find user actions required when upgrading an existing Repo Seed installation."
---

# Upgrade guides

English | [中文](README.zh.md)

## Summary

Use the guide for your starting version when an upgrade requires changes in the host project. General installation and resource comparison remain in the [user guide](../user/README.md). These pages describe required user actions, not every release change.

## Table of Contents

- [Available migrations](#available-migrations)
- [Maintaining a guide](#maintaining-a-guide)

<a id="available-migrations"></a>

## Available migrations

For hosts using 0.1.0, read [upgrade to 0.1.1](v0.1.1.md) before refreshing root instructions and adopted resources.

<a id="maintaining-a-guide"></a>

## Maintaining a guide

Add a guide when a shipped command, configuration, format or package entry requires users to act. Follow the [existing upgrade-guide format](../../modules/writing/assets/skills/seed-maintain-docs/templates/upgrade-guide.md). Register its English path in `docs.upgradeGuides` and verify the migration from the supported starting version. The documentation check validates structure and length; it does not execute the migration.

## Dev Note

None.
