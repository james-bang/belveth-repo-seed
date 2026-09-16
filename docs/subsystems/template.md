---
description: "Describe one real subsystem per page: responsibility, interfaces, dependencies and limits."
---

# Subsystem references template

English | [中文](template.zh.md)

## Summary

Describe one real subsystem per page: responsibility, interfaces, dependencies and limits.

## Table of Contents

- [Template status](#section-1)
- [Responsibility and ownership](#section-2)
- [Interfaces and data flow](#section-3)
- [Limits and verification](#section-4)

<a id="section-1"></a>

## Template status

Read the [SCHEMA](SCHEMA.md) for filling and review decisions. Template — replace the instructions with verified project facts before publishing. A green format or pairing check does not establish that this document is complete.

<a id="section-2"></a>

## Responsibility and ownership

Fill in the subsystem purpose, source entry, consumers and excluded responsibilities. Link the owning code and tests. Keep the cross-system overview in architecture.

<a id="section-3"></a>

## Interfaces and data flow

Document inputs, outputs, data ownership, errors, timing, lifecycle, concurrency and durability where relevant. For a write, specify success state, partial failure effects, caller ordering and resource release ownership. Trace a real call across the boundary. Use the host language’s verification tools for examples; no TypeScript checker is implied.

<a id="section-4"></a>

## Limits and verification

State limits and supported extension points. Recheck source and tests when contracts change and update this page in the same change; an unrecorded new interface is not caught by checking old excerpts alone.

## Dev Note

None.
