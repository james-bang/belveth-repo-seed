# Agent Note: Headless knowledge framework with optional plugins

Status: proposed

English | [中文](2026-09-22-open-knowledge-headless-reuse.zh.md)

## Problem

Agents need reusable document structure and executable checks while maintaining source-grounded knowledge with ordinary files and Git. Separate initialization and validation systems would duplicate configuration and parsing while leaving knowledge rules and existing documentation capabilities disconnected.

## Proposal

The [first-stage extraction design](../../../../migration/designs/completed/2026_09_23-01-OpenKnowledge独立CLI抽取设计.md) defines the initial delivery: extract seed, lint, codebase-wiki and the adapted Wiki/OKF Skills before integrating existing capabilities. Use plain Pack data and rule functions; defer generic plugin registration and lifecycle. Its configuration uses `content.dir`, `pack` and optional `schemas`; extra exclusions use `.belvethignore`, and lint reports MDX through `project-no-mdx`. The plugin model, capability assignments and `plugins` configuration below describe the later integration direction, not first-stage requirements.

Use the [design](../../../../migration/designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md) to extract a shared framework from OpenKnowledge and selectively adapt existing seed capabilities as plugins. Keep source investigation, writing, refresh decisions and evidence review in the Agent workflow. Use native file tools and Git without a project service.

Deliver `bv seed` and `bv lint` in one independently installable npm package under `packages/cli/`. The executable name comes from BelVeth; the project remains `belveth-repo-seed`, and the npm package name is a separate publication choice. Reuse the selected parsing and validation libraries with a fixed source baseline; [source and dependency analysis](../../../../migration/records/open-knowledge/cli-source-map.md) owns the audited upstream implementation.

Plugins ship with the CLI and may supply scaffolds, methods and checks independently. The framework owns configuration, content scope, scanning, parsing and diagnostic output; plugins own domain requirements. Provide both single-document and multi-document checks. Pack resources support initialization, while lint consumes applicable checks rather than deriving rules from templates or Skill prose. No dynamic plugin market or separate public JavaScript SDK is included.

Use `codebase-wiki` as the first complete domain Pack. Fold useful Reference and Guide writing requirements into its pages, keep Notes and Postmortem as independent record responsibilities, and introduce i18n and link checking as optional cross-document capabilities. Preserve existing factual owners and history; do not copy every old script or delete a still-consumed implementation merely because a new framework is planned.

Use `.belveth/` for project configuration, local Schema and folder metadata/templates. Keep Skills in an Agent-discoverable location, defaulting to `.agents/skills/`. Both commands consume `.belveth/config.yml`: `content.dir` selects managed knowledge, and the `plugins` mapping selects delivered capabilities and their settings. OKF applies to managed knowledge documents as a framework baseline; configurations and Skill resources keep their own formats.

Seed creates missing resources and preserves existing configuration, documents and same-name Skill directories. Lint stays read-only and distinguishes completed checks with no findings, document findings, and incomplete execution through exit codes `0`, `1` and `2`. An empty scope or failed check cannot pass. JSON Schema expresses selected deterministic constraints; the useful requirements in Markdown writing contracts remain methods for authors and reviewers.

The [module composition decision](../../implemented/process/2026-09-22-markdown-module-composition.md) still describes the implemented system. This proposal changes its future activation and execution model while retaining factual ownership, independent adoption and historical protection. The [writing-contract decision](../../implemented/process/2026-09-16-module-writing-contracts.md) remains the rationale for explicit writing methods. No implementation of that later integration, completed supersession or archival is claimed here.

The first-stage CLI is implemented under `packages/cli/`; its installation and generation/refresh evidence is recorded in the [acceptance report](../../../../migration/records/open-knowledge/cli-acceptance-20260923/acceptance.md). This Note remains proposed for the later capability integration. The existing tools are not replaced; the generic plugin model below is not shipped.

The [built-in Pack file-tree design](../../../../migration/designs/completed/2026_09_23-02-内置Pack文件树解耦设计.md) moves embedded directory descriptions, templates and root documents into ordinary Markdown/YAML files whose paths mirror the generated content tree. Seed copies their bytes beneath `content.dir` while preserving existing-file behavior. The adjustment is implemented; see its [acceptance record](../../../../migration/records/open-knowledge/pack-tree-20260923/acceptance.md); local custom Packs, upgrades, template engines and AGENTS.md routing are outside its scope.

The [CLI test revision design](../../../../migration/designs/completed/2026_09_23-04-CLI测试承接与独立安装验收修订设计.md) is implemented with selective upstream case adoption, local adaptation tests and repeatable tarball-install acceptance. The [case map](../../../../migration/records/open-knowledge/cli-tests-20260923/upstream-cases.md) distinguishes preserved, adapted and inapplicable cases from local supplements. Package tests build first; test-only fault injection verifies failures through CLI exit codes without product switches. The complete acceptance entry treats skipped permission checks as uncovered, distinct from pass and failure. See the [execution record](../../../../migration/records/open-knowledge/cli-tests-20260923/acceptance.md). Agent multi-profile quality exercises and the broader plugin proposal remain outside this implementation.

## Alternatives considered

**Adopt the full OpenKnowledge service:** provides collaboration and live metadata, but those capabilities are outside the file-based workflow.

**Keep two permanent toolchains or wrap every MCP tool:** duplicates configuration, parsing or existing file and Git operations. Select useful capabilities and integrate them into one framework instead.

**Rewrite the selected rules around seed's direct AST calls:** uses a related parsing stack but requires rechecking Frontmatter, positions and diagnostic behavior. Retain the upstream rule pipeline initially and reduce actual duplication after verification.

**Keep Reference and Guide as parallel Packs with Wiki navigation:** can suit hosts with mature documentation; a new knowledge base uses enriched Wiki pages while linking existing authoritative content.

**Require a custom Schema for every domain or publish several runtime packages immediately:** adds adoption or release work without a current consumer. Start with OKF, optional domain constraints and one package.

## Acceptance criteria

First-stage acceptance covers independent installation, command behavior and a real Agent generation/refresh exercise as defined in the extraction design. Later integration acceptance requires an independent host to initialize, generate and refresh knowledge without a service, preserve edited files, execute OKF and applicable plugin checks, and distinguish structural findings from semantic review. Verify plugin scope and both single-document and cross-document negative cases. The design owns the full requirements; [upstream experiments](../../../../migration/records/open-knowledge/source-review.md) do not establish target implementation success.

Install the built package outside the source workspace and verify resources, dependencies, dry-run behavior, configuration failures and exit codes before testing the Agent workflow. Plugin-specific configuration and the plugin set belong to later integration; first-stage delivery, package license and the real acceptance host are now recorded in the acceptance report. Only the first-stage package is implemented and validated to the recorded scope; migrated plugins remain unimplemented.

## Risks

Upstream Skills require service-specific tools and must be adapted with their references. Unsupported project checks, missing Schema and plugin failures must not appear as complete validation. Existing bilingual and frozen-history obligations require explicit preservation during migration. Content truth remains an evidence judgment. Fix delivery and attribution choices before copying source; upstream and this repository declare different licenses.
