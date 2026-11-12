---
description: "Locate packaged resources, their installed destinations and maintenance checks."
---

# Packaged resources

English | [中文](README.zh.md)

## Summary

This directory owns the rules, references, Skills and starter files distributed with Repo Seed. References and Skills hold shared rules; Wiki contains starter content. The [package guide](../README.md) owns installation, configuration and migration procedures.

## Contents

- [Ownership and delivery](#delivery)
- [Maintenance](#maintenance)

<a id="delivery"></a>

## Ownership and delivery

| Source | Host destination | Use |
|---|---|---|
| [repo-seed-config.yml](repo-seed-config.yml) | .agents/repo-seed-config.yml | Default configuration template |
| [references](references/) | .agents/references/ | Shared documentation, OKF and i18n references |
| [skills](skills/) | .agents/skills/ | Shared task methods |
| [references/notes](references/notes/) | .agents/references/notes/ | Notes format and lifecycle guidance |
| [wiki](wiki/) | Configured content.dir | codebase-wiki contracts, procedures and starter pages |

Source ownership and delivery selection are separate decisions. Wiki selects the shared OKF reference. Shared Skills and i18n references remain available with the adopted documentation methods; the host configuration defines its actual bilingual content scope. Initialization creates missing files and preserves existing host files and configuration. The Notes module creates small reading entries and initial archive state for a new host; actual records and seals belong to that host.

This README is the package's resource maintenance entry. Runtime implementation belongs in [src](../src/); repository-specific explanations and decisions belong to the source checkout under docs/ and .agents/notes/.

<a id="maintenance"></a>

## Maintenance

Update source links, host-path adaptation and affected bilingual records together. This repository reads references and Skills through root directory symlinks; edit the package source. Other hosts review adopted copies during upgrades. Notes entries bind shared guidance without copying its body. Actual host Notes and frozen records follow their own lifecycle.

From the repository root, run `pnpm run test:docs` to check documentation and the assembled resources, including installed links, pairing and the selected translation prompt. Run `pnpm run test:acceptance:package` to verify the real tarball, installed resource bytes, host destinations and existing-file protection. Changes to executable delivery code also follow the [package validation requirements](../README.md#validation).

## Dev Note

None.
