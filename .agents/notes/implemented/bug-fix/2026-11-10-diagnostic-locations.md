---
type: Decision
title: "Actionable diagnostic file and line locations"
decision_status: implemented
---

English | [中文](2026-11-10-diagnostic-locations.zh.md)

## Problem

Wiki findings report content-relative filenames while public Markdown findings use project-relative paths. A combined result can name one document in two ways, and a filename such as page.md does not locate a document under a nested knowledge root.

## Decision

Public Wiki Diagnostic.file values are relative to the selected project root for project rules, YAML syntax, Frontmatter, body rules and Markdownlint. Internal rule selection and Schema matching retain content-relative names. Failure.path and Failure.base preserve their separate execution-failure contract. Text and JSON consume the same diagnostics.

The [Wiki contract](../../../../docs/user/README.md#validation) owns current behavior. The Wiki-runtime ownership and unified-CLI records retain their structural, host-selection and failure-preservation rationale; no record is fully superseded, archived or deleted.

Notes format and pairing checks create typed diagnostics where violations are detected. Notes retain original physical line numbers while excluding fenced examples; pairing identifies the source, counterpart or sidecar and the original locale-link line. Pair-wide comparisons use the source anchor at line 1. Runtime failures remain separate. Listing suppresses findings and staged checks preserve read-only index semantics. Public drift guidance uses repo-seed i18n confirm.

## Alternatives considered

**Keep mixed path bases:** makes findings ambiguous when checks are combined or the content root is nested.

**Change every internal rule to project-relative names:** changes matching semantics that already use the content root. Convert public locations at the diagnostic boundary.

**Recover locations by parsing English messages:** couples structured results to prose and loses paths containing punctuation. Carry known file, line and code directly from each check.

## Consequences

Consumers can open reported files relative to the selected host. Existing clients expecting content-relative Wiki diagnostic names must use the documented project-relative contract. Schema patterns, checked-file scope, partial-failure behavior and host content remain unchanged.

## Verification

CLI and aggregate tests compare paths for default and nested content roots, YAML, Schema, Markdownlint and project rules. Real installed-host and Wiki-package acceptance verify the shipped executable. These checks do not establish content quality or behavior on untested systems.

Diagnostic tests cover status and section positions after fenced examples, missing translations, malformed records, locale links, read-only drift/list/index modes and both direct and aggregate CLI output.
