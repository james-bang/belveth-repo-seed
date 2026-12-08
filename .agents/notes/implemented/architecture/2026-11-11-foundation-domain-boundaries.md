---
type: Decision
title: "Foundation domain boundaries"
decision_status: implemented
---

English | [中文](2026-11-11-foundation-domain-boundaries.zh.md)

## Problem

Small technical directories alongside larger capabilities obscure shared responsibility. Merely reducing directory counts spreads shared files without explaining ownership. Host configuration can mix file access, Wiki policy and initialization defaults; material delivery can rewrite bilingual records while pairing Git helpers combine shared object access with snapshot retention. Mechanical grouping can retain hidden policy coupling or create domain cycles despite valid file imports.

## Decision

Current source ownership follows the [flat module layout](2026-12-08-flat-module-layout.md).

The [project architecture](../../../../docs/architecture.md#foundation) owns the source responsibility map and dependency overview; the package README owns installation, commands and checks. The [project architecture](../../../../docs/architecture.md#foundation) assigns formats, OKF, i18n and configured checks as capabilities, with workspace and adoption as support. Common results remain a small exchange contract. A static [built-in list](../../../../cli/builtins.ts) binds capability IDs, configuration fields and read-only checks. Ordinary functions execute their contributions in the selected order.

Formats owns generic syntax, Frontmatter boundaries and source positions, links, document IDs and caller-supplied JSON Schema validation. OKF retains its field schemas and remark pipeline. Format-native diagnostics retain their zero-based ranges; result owns one-based public diagnostics. Markdownlint configuration discovery and execution belong to Wiki, avoiding a formats/workspace cycle. The lower document-policy reference retains its own rules and historical inbound links; the checks entry links to it without duplicating policy.

Workspace owns host paths, discovery, configuration reading and shared Git object/index access. Wiki owns its field Schema and content-path constraints; the CLI composes root validation in the existing field order and selects initialization defaults. Invalid supplied root fields still fail when Wiki is unselected, while explicit i18n operations read only their required section. i18n owns snapshot-ref names, retention, confirmation timing and merge-specific input selection; generic object writes do not pin refs.

Adoption owns package-tree reading, installed-link adaptation, shared configuration planning and missing-file writes. It adapts pairing records after link projection, preserving comments, field order and blank lines. Modules retain resource choices. Initialization plans complete destinations before writing, preserves existing host files/configuration, and retains write-race and failure behavior. Wiki starter material belongs to modules/wiki/assets/pack and installs at the configured content directory. Shared Notes guidance belongs to modules/notes/assets/references/notes; the Notes module creates small host entries and initial state under .agents/notes. Shared Skills, references and the configuration template belong directly to modules/writing/assets/skills, modules/writing/assets/references and modules/adoption/assets/repo-seed-config.yml. Installation maps them to .agents/skills, .agents/references and .agents/repo-seed-config.yml, with OKF selected by Wiki or Notes.

Allowed imports are formats to result, workspace/OKF to formats, i18n/checks to workspace/formats, and adoption to workspace/formats; each group may use result. Runtime and type imports remain acyclic. The neutral runner aggregates supplied callbacks without importing selected policies or modules. Pairing request selection is directly testable in the i18n module without loading the process entry. The packaged i18n Git driver remains an external protocol adapter.

The CLI parses flags once and supplies explicit pairing, briefing and merge requests. Literal arguments after `--` remain paths. This closes a reproduced read-only defect: the baseline reinterpreted literal `--write` in check as confirmation and literal `--apply` in brief as writing, modifying sidecars/refs or the counterpart document. Explicit confirmation, apply, merge and seal keep their existing write scopes; ordinary checks preserve host content, index and refs.

This decision refines the internal placement of the [implemented foundation decision](2026-11-11-document-foundation-refactor.md); its configuration, parsing, durable-format, host-preservation and delivery obligations remain active. [Unified CLI composition](2026-11-09-unified-knowledge-cli.md), [diagnostic positions](../bug-fix/2026-11-10-diagnostic-locations.md), [test ownership](../testing/2026-11-10-test-maintenance-scope.md) and [Notes/i18n independence](../process/2026-09-22-notes-i18n-decoupling.md) retain their own rules. No implemented Note is fully superseded, archived, deleted or rejected. Substantive Wiki content, the maintenance index and complete MVP acceptance remain separate work.

The [shared i18n resource decision](2026-11-11-i18n-resource-ownership.md) refines material placement and configured terminology/template selection without replacing these foundation guarantees.

The [shared-ownership decision](2026-11-12-shared-assets-ownership.md) owns this repository's physical shared sources, Notes guidance separation and confined read-only aliases. Other hosts retain their own adopted files and configuration; the independent contracts in this record remain active.

## Alternatives considered

**Flatten paths, discovery and hashing:** removes one directory but hides their common responsibility for accessing selected host content. Workspace gives that responsibility an owner without a generic repository framework.

**Organize by init or merge adoption into workspace:** hides material adaptation and makes workspace depend on i18n, which already consumes workspace. Adoption remains the caller of host access and domain adaptation.

**Put all Markdown-related code in formats:** native Markdownlint configuration discovery needs host paths and creates a formats/workspace cycle. Generic syntax belongs to formats; configured Markdownlint belongs to checks.

**Unify parsers or replace sidecar edits with canonical rendering:** changes syntax or material bytes during responsibility extraction. Preserve both parser semantics, strict sidecars, comments, order, newlines and persistent formats.

## Verification

The following results record the foundation refactor. Current documentation delivery and its reduced acceptance matrix follow the [bundle-retirement decision](../simplification/2026-11-11-optional-document-bundles-retirement.md).

The unfiltered [complete acceptance](../../../../tests/acceptance/all.mjs) passes all eight commands. All 26 adoption cases and 74 lifecycle scenarios retain their identities and capabilities, with effective disabled-checker controls and no skipped tool cases. Dependency tests enforce the six groups and acyclic runtime/type imports, including negative controls. Actual installed-package checks compare source/resource bytes and exercise CLI, launcher and material paths.

Baseline comparisons preserve root field-validation order, independent i18n sections, diagnostic positions, worktree/staged/unmerged inputs, snapshot recovery, merge behavior, and initialization preservation/races/failures. Real Git regressions verify both literal-flag read-only fixes. Record adaptation tests preserve custom comments, reversed field order and blank lines. All 54 protected baseline files and 1013 existing snapshot refs retain their bytes or object identities, including attribution, configuration, frozen history, runtime examples and golden output.

These checks establish software behavior on the tested local Linux/Node 24 environment. They do not establish translation quality, Agent reading behavior, remote CI, publication, untested platforms or complete Wiki/MVP acceptance. Routine evidence remains in ignored package artifacts under the repository's evidence rules.

## Consequences

Six owners explain changes without a universal Document object or new packages. The dependency check adds a small maintenance cost and cannot by itself detect policy embedded in strings, Git commands, records or initialization defaults; behavioral and installed-package checks remain required.

Internal source moves require known consumers and delivered links to be updated. Unknown deep-import consumers are not assumed absent: compatibility covers public CLI and persistent formats, while adopted source links require explicit review during upgrade. No permanent old-path forwarding layer is maintained. Driver location and host configuration fields remain stable. Separating policy from shared access preserves existing validation timing, input versions, source positions and frozen-history obligations without forcing all file access through one gateway.
