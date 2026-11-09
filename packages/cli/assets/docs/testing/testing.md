---
description: "Explain how business behavior is verified and where each test and diagnostic belongs."
---

# Project testing template

English | [中文](testing.zh.md)

## Summary

Explain how business behavior is verified and where each test and diagnostic belongs.

## Table of Contents

- [Template status](#section-1)
- [Checks and evidence](#section-2)
- [Isolation and failures](#section-3)
- [Coverage and limits](#section-4)

<a id="section-1"></a>

## Template status

Template — create a host-owned fact page from these prompts and bind its actual location in the [project entry](../../../AGENTS.md). Preserve this template separately from the filled result and never overwrite an existing fact owner. The host declares whether the result is single-language or within its bilingual scope. Replace the instructions with verified project facts before publishing. A green format or pairing check does not establish that this document is complete.

<a id="section-2"></a>

## Checks and evidence

Fill in business test commands, working directories, scope, fixtures and expected outcomes. Separate business tests from documentation checks and TypeScript checks of the documentation tools. For each behavior change select a test that fails for that regression.

<a id="section-3"></a>

## Isolation and failures

State setup/cleanup ownership, external services, resource allocation and synchronization for applicable tests. Preserve diagnostics, reproduce failures and prove recovery. Do not declare a failure environmental without evidence or use a stale passing run.

<a id="section-4"></a>

## Coverage and limits

Link owning suites and CI definitions rather than duplicating test inventories. Document semantic review and manual operations machines cannot prove. State untested platforms and missing credentials. A test count is not a coverage percentage.

## Dev Note

None.
