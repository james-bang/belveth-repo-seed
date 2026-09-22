---
description: "Reuse Markdown parsing, repository file discovery, and safe fixture cleanup when maintaining scripts."
---

# Shared internal helpers

English | [中文](README.zh.md)

## Summary

Reuse Markdown parsing, repository file discovery, and safe fixture cleanup when maintaining scripts.

## Table of Contents

- [Responsibilities and consumers](#modules)
- [Validation and changes](#validation)

<a id="modules"></a>

## Responsibilities and consumers

| Source | Responsibility and consumers |
|---|---|
| [markdown.ts](markdown.ts) | GFM parsing and traversal, link destinations, and headings for Markdown checks and i18n tools |
| [repo-files.ts](repo-files.ts) | Repository-relative discovery, exclusions, and symlink deduplication for Markdown and migration checks |
| [conditional-links.ts](conditional-links.ts) | Exact optional-module references shared by the Markdown link and capability checks |
| [test-fixture-cleanup.ts](test-fixture-cleanup.ts) | Remove fixture links before directory cleanup so tests do not traverse linked external contents |

These are internal TypeScript modules with no standalone command. Callers supply source text or repository paths and consume parsed structures or discovered files; imports do not run the public checks. The conditional-link table owns only the listed specialist-skill references; pairing, invocation metadata, and provenance logic remain in their respective modules.

<a id="validation"></a>

## Validation and changes

[repo-files.spec.ts](repo-files.spec.ts) exercises discovery. Markdown and i18n tests exercise the parser through their consumers; i18n suites use the fixture cleanup helper. After changing shared behavior, run the host-defined type check, affected consumer tests, and documentation aggregate from the project entry. Callers own scan scope, exclusions, and historical-retention policy.

Inspect callers before changing shared behavior: parser changes can affect both link checks and bilingual structural comparisons. Source contracts and tests own API details; this page provides the module map rather than a second API catalog.

<a id="dev-note"></a>

## Dev Note

None.
