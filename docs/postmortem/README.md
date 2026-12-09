---
description: "Find Repo Seed incident reports and the evidence behind their prevention measures."
---

# Postmortems

English | [中文](README.zh.md)

## Summary

Use these reports to understand failures that actually occurred in Repo Seed. Reports preserve impact, evidence, causes, detection gaps and prevention. Ordinary runs use the [test reports](../../CONTRIBUTING.md#test-ownership).

## Table of Contents

- [Incidents](#incidents)
- [Report scope](#report-scope)

<a id="incidents"></a>

## Incidents

Read [design decisions written outside Agent Notes](2026-12-09-design-note-placement.md) for the conflicting ownership rules and the check that prevents the directory from returning.

<a id="report-scope"></a>

## Report scope

Keep each report incident-scoped. State the observed impact, the sequence supported by evidence, the root cause, why existing checks missed it and the fix that addresses it. Distinguish historical observations from current verification. Do not invent outages, assign unsupported blame or turn an ordinary acceptance report into an incident.

Link current rules and decisions instead of using the incident as their owner. Preserve the report's original claims and limits; later incidents use separate files. Apply the repository's bilingual and link checks.

## Dev Note

None.
