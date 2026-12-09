---
type: Decision
title: "Project collaboration entry and configuration home"
decision_status: implemented
---

English | [中文](2026-11-10-agent-collaboration-config.zh.md)

## Problem

People and Agents need to find the methods and checks for a task without learning separate tool-branded directories. Project instructions, adopted Skills, decision records and CLI configuration have distinct owners. Moving configuration must preserve host settings and avoid silently treating an existing host as a new project.

## Decision

The [root-entry decision](2026-11-10-root-collaboration-entry.md) supersedes this record's separate .agents/README navigation choice. [Root AGENTS.md](../../../../AGENTS.md) owns global instructions, task methods and required checks. Skills remain in .agents/skills, actual decisions and frozen history remain in .agents/notes, and project explanations remain in docs. Configuration belongs in .agents/repo-seed-config.yml: root fields select capabilities and Wiki content, docs holds Markdown scope and budgets, and i18n holds bilingual scope. The CLI interprets these settings; this is not a universal Agent configuration format.

Root instances configure this repository. [CLI assets](../../../../modules/adoption/assets) own the delivered templates. Optional Notes, i18n rules and shared methods retain their existing capability selection. Seed does not generate a separate collaboration README. Wiki-only initialization receives no Skills, Notes or shared documentation rules. Seed preserves existing navigation and configuration. The [root integration decision](2026-11-13-root-agent-entry.md) permits first root creation or bounded appending with original bytes preserved; matching entries stay unchanged, differences require review, and explicit --no-agent-entry retains manual integration through the [adoption procedure](../../../../docs/user/README.md#configuration-layout).

Configuration reads only .agents/repo-seed-config.yml without probing old experimental layouts or providing migration diagnostics. Wiki-local .belveth contracts and templates, plus root .belvethignore, keep their current paths. Host files, explicit settings and Git state remain subject to initialization and read-only write scopes.

Configuration relocation preserves project-relative content semantics, document sidecars, Git confirmation objects and recovery, merge-driver registration, license attribution and frozen Notes. Cached pairing and Git merging read the new manifest from their selected repository plane. Navigation changes require bilingual review but moving a manifest alone does not require reconfirming its document corpus.

This partially supersedes the root-home choice in [domain-owned manifests](2026-11-09-domain-manifest-layout.md). That record remains active for independent domain schemas, one configuration authority and history preservation. The unified CLI, package boundary and documentation-home decisions retain their independent rationale. No Note is archived or deleted.

The [prerelease cleanup](../simplification/2026-11-12-prerelease-cleanup.md) removes old-layout probes and upgrade obligations; independent configuration ownership and history preservation remain applicable.

## Alternatives considered

**Keep root .belveth:** preserves paths but requires users to learn a separate home for collaboration configuration.

**Use .agents/belveth:** identifies the implementation but adds a brand-specific layer when a responsibility-based config directory is sufficient.

**Put settings directly beside methods and records:** shortens paths but makes document settings harder to distinguish from project prose. The config directory groups machine-readable settings while preserving the existing domain manifests.

**Read both roots or seed defaults beside old configuration:** introduces precedence and can ignore custom scope. One explicit configuration path keeps the active configuration unambiguous.

## Consequences

Root instructions route users to methods, decisions and settings. The move does not activate methods, adopt optional capabilities, register Git settings, generate knowledge or establish factual accuracy. The acceptance record (`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/agent-config-layout/acceptance.md'`) owns PDCA, executed checks, preservation evidence and verification limits.

## Current configuration owner

The [document-foundation decision](2026-11-11-document-foundation-refactor.md) replaces this record’s configuration-directory and separate-file clauses: runtime values belong to .agents/repo-seed-config.yml, with independently validated docs/i18n sections. Host ownership, content-relative paths and frozen-history obligations remain in force. This record retains the rationale for those boundaries.
