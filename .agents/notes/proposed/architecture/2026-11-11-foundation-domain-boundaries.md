# Agent Note: Foundation domain boundaries

Status: proposed

English | [中文](2026-11-11-foundation-domain-boundaries.zh.md)

## Problem

The implemented foundation groups small technical directories beside larger capabilities. Directory-count reduction alone can scatter shared files without clarifying ownership. Existing configuration loading mixes host access, Wiki policy and initialization defaults; material adaptation edits bilingual records, while pairing Git helpers combine general object access with snapshot retention. Mechanical regrouping can therefore preserve hidden policy coupling or create domain-level cycles despite an acyclic file graph.

## Proposal

The [domain refactor plan](../../../../docs/designs/2026-11-11-foundation-domain-refactor.md) defines formats, OKF, i18n and project checks as capabilities, with workspace and adoption as supporting groups. Shared results remain a small exchange contract. Group by objects, rules and reasons to change rather than file counts. Use ordinary functions and preserve the existing package, CLI and host configuration.

Formats provides general syntax and caller-supplied Frontmatter Schema validation. Concrete OKF schemas stay with OKF; host schemas remain host-owned. Markdownlint discovery and execution belong to checks, avoiding formats-to-workspace imports. Workspace reads host inputs without owning Wiki constraints or bilingual snapshot policy. Adoption calls pure i18n record adaptation rather than maintaining another record format implementation.

Allowed dependencies are formats to common results; workspace and OKF to formats; i18n and checks to workspace/formats; adoption to i18n/workspace/formats. Each may use common results. The runner aggregates supplied functions without importing domains or modules. The CLI owns flag parsing and fixed composition. A shipped Git driver is an external protocol adapter, not a domain-core import of the CLI.

The six responsibilities are agreed; the source layout and migration remain proposed. This refines internal placement in the [implemented foundation decision](../../implemented/architecture/2026-11-11-document-foundation-refactor.md), whose configuration, parser, persistence, host-preservation and delivery obligations remain current. [Unified CLI composition](../../implemented/architecture/2026-11-09-unified-knowledge-cli.md), [diagnostic locations](../../implemented/bug-fix/2026-11-10-diagnostic-locations.md), [test ownership](../../implemented/testing/2026-11-10-test-maintenance-scope.md) and [Notes/i18n independence](../../implemented/process/2026-09-22-notes-i18n-decoupling.md) retain their independent rules. No implemented Note is fully superseded, and none is archived, deleted or rejected.

Formats and shared results use the target owners. Frontmatter boundaries/positions and Schema execution are colocated; format-native diagnostics retain their separate coordinates. Other responsibilities follow the defined domain boundaries.

Workspace owns shared host paths, discovery, configuration reading and Git object access. Wiki owns field schemas and content-path constraints; the CLI composes root validation and initialization defaults with the original validation order. Pairing still owns snapshot refs and merge-specific input selection.

Project checks own Markdownlint configuration/execution, document policies and Skills metadata under one entry. The nested document-policy reference retains its own contracts and historical inbound citations; the parent entry links to it without duplicating rules. The runner remains neutral; Wiki keeps its default rules and selection, and existing checker behavior and test assertions remain unchanged.

i18n accepts explicit pairing, brief and merge requests. CLI request selection is colocated with the entry so boundary combinations can be tested without importing a process entry; it does not forward domain operations. Domain checks remain read-only unless confirmation, apply or merge is explicitly selected.

Explicit requests also close a reproduced read-only violation: the baseline interpreted a literal `--write` after the CLI option separator as confirmation, changing a sidecar and snapshot refs through check. Literal pair arguments remain paths; only the explicit confirm command selects confirmation. A real-Git regression preserves sidecar, index and refs.

Adoption owns packaged-tree reading, installed-link adaptation, shared configuration planning and missing-file writes. It delegates text-preserving pairing-record adaptation to i18n; module resource choices remain outside foundation, and initialization preserves existing host files and configuration.

## Alternatives considered

**Flatten shared path, discovery and hash files:** removes a directory but hides their shared responsibility for accessing selected host content. Workspace provides that owner without creating a general repository framework.

**Organize directly around init and merge adoption into workspace:** obscures material adaptation and makes workspace depend on i18n while i18n already depends on workspace. Keep adoption as the caller of host access and domain adaptation.

**Treat all Markdown-related code as formats:** native Markdownlint configuration discovery reads project paths, creating a formats/workspace cycle. Keep policy-free syntax in formats and configured Markdownlint in checks.

**Unify parsers or replace sidecar updates with canonical rendering:** changes existing syntax or material bytes during an ownership refactor. Preserve parser distinctions, comments, ordering, newlines and persistent formats.

## Acceptance criteria

Every current source file and shipped companion has an owner. Runtime/type imports obey the target relationships and remain acyclic, including valid negative controls. Each implementation batch passes relevant checks and independent Fresh Review before a scoped commit. Final unfiltered acceptance preserves scenario identities, public behavior, installed materials and all protected baseline bytes/refs. The design owns batch details and separates current static/example verification from unimplemented migration acceptance.

## Risks

An import graph cannot reveal policy encoded in string literals, Git commands, record formatting or initialization defaults. Extraction can change validation timing, input planes, source positions or installed paths while remaining type-correct. Preserve root-field validation triggers and independent i18n reads, explicit write scopes, source/bundle location, strict records, both diagnostic coordinate systems and frozen history. Source-path changes require known-consumer review and do not imply a stable general library API.
