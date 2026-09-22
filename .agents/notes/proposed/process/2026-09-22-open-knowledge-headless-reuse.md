# Agent Note: Reuse OpenKnowledge methods without a project service

Status: proposed

English | [中文](2026-09-22-open-knowledge-headless-reuse.zh.md)

## Problem

Agents need reusable document structure and executable checks while maintaining source-grounded knowledge with ordinary files and Git. Adopting an editor and collaboration service for that task would add a runtime dependency unrelated to the initial writing workflow.

## Proposal

Use the [design](../../../../migration/designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md) to reuse OKF conventions, optional project JSON Schema, static scaffolds, adapted Skills, and the bounded responsibilities of seed and lint. Keep source investigation, writing, refresh decisions and evidence review in the Agent workflow. Use existing file tools and Git; do not introduce document CRUD, graph, search or synchronization services.

Keep the existing Markdown `SCHEMA.md` writing contracts. JSON Schema adds selected machine-checkable constraints and does not replace author judgment. Enable the chosen checks explicitly; preserve configuration problems and actual coverage in verification results.

The [module composition decision](../../implemented/process/2026-09-22-markdown-module-composition.md) and [writing-contract decision](../../implemented/process/2026-09-16-module-writing-contracts.md) remain active. This proposal supplements their responsibilities and supersedes neither. No implementation or archival is included in the design-writing change.

## Alternatives considered

**Adopt the full OpenKnowledge service:** provides collaboration and live metadata, but those capabilities are outside the initial file-based workflow.

**Repackage every MCP tool as a CLI command:** duplicates existing file and Git operations and creates graph and search maintenance before an actual need is established.

**Require a custom Schema for every domain:** converts optional constraints into an adoption cost. Start with OKF checks and add explicit project constraints when needed.

## Acceptance criteria

An independent host must complete initialization, generation and refresh without a project service, preserve edited files, execute the selected checks, and distinguish structural findings from semantic review. The design owns the full acceptance requirements; [upstream experiments](../../../../migration/records/open-knowledge/source-review.md) do not establish target implementation success.

## Risks

The upstream Skills require service-specific tools and must be adapted together with their references. Unselected rules, unsupported project checks and failed Schema loading must not appear as complete validation. Content truth remains an evidence judgment. Fix the implementation delivery and attribution choices before copying source; the upstream package and this repository declare different licenses.
