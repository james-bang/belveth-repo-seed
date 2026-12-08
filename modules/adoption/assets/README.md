---
description: "Locate packaged resources, their installed destinations and maintenance checks."
---

# Packaged resources

English | [中文](README.zh.md)

## Summary

Use `repo-seed init --help` to list the modules included in the installation. Module entries apply to releases containing that module. This directory owns shared rules, references and Skills. The `modules/wiki/assets/pack/` owns starter content. The [package guide](../../../README.md) owns installation, configuration and migration procedures.

## Contents

- [Ownership and delivery](#delivery)
- [Maintenance](#maintenance)

<a id="delivery"></a>

## Ownership and delivery

| Source | Host destination | Use |
|---|---|---|
| [repo-seed-config.yml](repo-seed-config.yml) | .agents/repo-seed-config.yml | Default configuration template |
| [references](../../writing/assets/references/) | .agents/references/ | Shared documentation, OKF and i18n references |
| [skills](../../writing/assets/skills/) | .agents/skills/ | Shared task methods |
| `modules/notes/assets/references/notes/` | .agents/references/notes/ | Notes format and lifecycle guidance |
| `modules/wiki/assets/references/wiki/` | .agents/references/wiki/ | Wiki authoring rules, procedures and templates |
| `modules/wiki/assets/pack/` | Configured content.dir | Wiki overview and log starter pages |

Source ownership and delivery selection are separate decisions. Unselected capability directories are skipped before traversal and validation; selected trees retain the reader's regular-file and no-symlink checks. Wiki and Notes share one delivered OKF reference. Shared documentation methods are common resources. Only a selected Notes capability copies `references/notes/` and its archive Skill; only selected i18n copies `references/i18n/` and the manual translation Skill. Capability-specific instructions and navigation are projected from the selected checks before link adaptation. Visible links into an unselected capability fail delivery instead of falling back to package references. Runtime terminology/template inputs must exist at their selected host paths, without fallback. The host configuration defines its actual bilingual content scope; Notes record paths require explicit inclusion. Initialization creates missing files and preserves existing host files and configuration. The Notes module creates small reading entries and initial archive state for a new host; actual records and seals belong to that host.

<a id="conditional-guidance"></a>

### Conditional guidance

Shared source materials retain optional instructions inside standalone, unindented `repo-seed:if` / `repo-seed:endif` HTML comments. The condition is `docs`, `notes`, or `i18n`, matching the host's check selection; sections cannot nest. Keep each section self-contained, including reference-style link definitions. For example:

```markdown
<!-- repo-seed:if i18n -->
Read the [bilingual maintenance contract](../../i18n/assets/../../i18n/assets/references/i18n/maintenance.md).
<!-- repo-seed:endif -->
```

Delivery removes disabled sections and strips enabled markers before adapting active links and pairing records. Code examples remain literal. Invalid markers or visible links into an unselected capability fail before host writes; selected links retain ordinary target and anchor checks. When changing selection, review and refresh adopted copies without overwriting host customizations; init preserves existing files. Runtime inputs and archived records are outside this projection.

This README is the package's resource maintenance entry. Runtime implementation belongs in [CLI](../../../cli/), [modules](../../../modules/) and the `modules/wiki/` and `modules/notes/`; repository-specific explanations and decisions belong to the source checkout under docs/ and .agents/notes/.

<a id="maintenance"></a>

## Maintenance

Update source links, host-path adaptation and affected bilingual records together. This repository reads references and Skills through root directory symlinks; edit the package source. Hosts review delivered copies with `resources diff`. Notes entries bind shared guidance without copying its body. Actual host Notes and frozen records follow their own lifecycle.

From the repository root, run `pnpm run test:docs` to check documentation and the assembled resources, including installed links, pairing and the selected translation prompt. Run `pnpm run test:acceptance:package` to verify the real tarball, installed resource bytes, host destinations and existing-file protection. Changes to executable delivery code also follow the [package validation requirements](../../../GUIDE.md#validation).

## Dev Note

None.
