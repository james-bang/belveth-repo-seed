---
description: "Record a bounded maintenance practice with prerequisites, actions and observable verification."
---

# Repeatable practices template

English | [中文](recipe-template.zh.md)

## Summary

Record a bounded maintenance practice with prerequisites, actions and observable verification.

## Table of Contents

- [Template status](#section-1)
- [When to use this practice](#section-2)
- [Prerequisites](#prerequisites)
- [Actions and verification](#section-3)
- [Recovery and maintenance](#section-4)

<a id="section-1"></a>

## Template status

Read the [SCHEMA](recipe-rules.md) for filling and review decisions. Template — replace the instructions with verified project facts before publishing. A green format or pairing check does not establish that this document is complete.

<a id="section-2"></a>

## When to use this practice

Explain the problem this practice solves, prerequisites, permissions and when it does not apply. Link the project decision owner for rationale instead of duplicating it.

<a id="prerequisites"></a>

## Prerequisites

State the initial checkout or data, environment, working directory, inputs and placeholder meanings. Include permissions, credentials and backup conditions when relevant.

<a id="section-3"></a>

## Actions and verification

Use numbered steps through the real entry point. For each material mutation record its expected state and how to verify it. Distinguish required, conditional and automatic actions. Separately verify the final goal and retain execution evidence with its status: not executed, blocked, partially verified or verified complete.

<a id="section-4"></a>

## Recovery and maintenance

Document rollback or cleanup where needed, irreversible effects before the operation, and how to update the practice when its commands change. Explain whether repeating the operation continues, overwrites, duplicates or is rejected. A read-only check needs no rollback.

## Dev Note

None.
