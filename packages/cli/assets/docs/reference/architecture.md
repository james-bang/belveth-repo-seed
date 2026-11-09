---
description: "Describe the project composition and cross-component behavior; link detailed contracts to their owners."
---

# Project architecture template

English | [中文](architecture.zh.md)

## Summary

Describe the project composition and cross-component behavior; link detailed contracts to their owners.

## Table of Contents

- [Template status](#section-1)
- [Project boundary](#section-2)
- [Composition and flow](#section-3)
- [Contracts and maintenance](#section-4)

<a id="section-1"></a>

## Template status

Template — create a host-owned fact page from these prompts and bind its actual location in the [project entry](../../../AGENTS.md). Preserve this template separately from the filled result and never overwrite an existing fact owner. The host declares whether the result is single-language or within its bilingual scope. Replace the instructions with verified project facts before publishing. A green format or pairing check does not establish that this document is complete.

<a id="section-2"></a>

## Project boundary

Fill in the purpose, users, external systems and what this project does not own. Identify the source entry and deployment boundary.

<a id="section-3"></a>

## Composition and flow

Trace one real input from entry to result across components, including failures and ownership transfers. Link source and tests. Do not invent a service or event architecture.

<a id="section-4"></a>

## Contracts and maintenance

Link the project’s actual source, interface references or tests for interfaces, data and limits; no optional documentation module is required. Record extension points and constraints. Keep decision rationale with the project decision owner, not duplicated here. Update this overview when composition changes.

## Dev Note

None.
