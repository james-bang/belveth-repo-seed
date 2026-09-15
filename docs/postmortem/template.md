---
description: "Record subtle, systemic failures that are costly to rediscover, with evidence and concrete guardrails."
---

# Postmortems template

English | [中文](template.zh.md)

## Summary

Record subtle, systemic failures that are costly to rediscover, with evidence and concrete guardrails.

## Table of Contents

- [Template status](#section-1)
- [Executive summary](#section-2)
- [Summary and timeline](#section-3)
- [Root cause](#section-4)
- [Guardrails](#section-5)

<a id="section-1"></a>

## Template status

Template — replace the instructions with verified project facts before publishing. A green format or pairing check does not establish that this document is complete.

<a id="section-2"></a>

## Executive summary

Fill in one short paragraph: what broke, the root cause, why checks missed it and the durable lesson. Mark an exercise explicitly; never present it as a real incident.

<a id="section-3"></a>

## Summary and timeline

Record affected users or artifacts, impact, detection, mitigation and evidence in causal order. Link logs and relevant revisions without exposing secrets. Distinguish observations from hypotheses.

<a id="section-4"></a>

## Root cause

Explain the failing mechanism and why each relevant safety net missed it. A one-line fix is not an explanation. Use source and reproduction evidence; distinguish contributing factors.

<a id="section-5"></a>

## Guardrails

Link implemented tests, tools or rules and show that they fail on the original defect and pass after correction. Label pending improvements honestly. Keep deliberate design decisions with the project decision owner.

## Dev Note

None.
