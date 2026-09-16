---
description: "Record an incident mechanism, missed defenses and verified guardrails."
---

# Postmortem template

English | [中文](template.zh.md)

Template — read the [SCHEMA](SCHEMA.md) and replace prompts with verified facts. Mark exercises explicitly; never present them as real incidents.

## Executive summary

Fill in one short paragraph: what broke, the root cause, why checks missed it and the durable lesson.

## Table of Contents

- [Summary and impact](#section-1)
- [Timeline and evidence](#section-2)
- [Root cause](#section-3)
- [Missed defenses](#section-4)
- [Guardrails and remaining work](#section-5)
- [Current state and limits](#section-6)

<a id="section-1"></a>

## Summary and impact

State the incident version, environment, affected users or artifacts and confirmed extent. Distinguish observed impact from possible exposure.

<a id="section-2"></a>

## Timeline and evidence

Order detection, mitigation and evidence by their causal relevance. Link logs and revisions without exposing secrets. Distinguish observations, hypotheses, disproved explanations and confirmed facts.

<a id="section-3"></a>

## Root cause

Explain how the mechanism produced the failure, using source and reproduction evidence. A one-line fix is not an explanation. Expand multiple roots and contributing factors when needed.

<a id="section-4"></a>

## Missed defenses

Explain why each relevant check missed the mechanism. Identify bypassed real entry points, stale versions, wrong-result snapshots or skipped platform cases when they contributed.

<a id="section-5"></a>

## Guardrails and remaining work

Link implemented tests, tools or rules. Where safe, show failure on the original defect and success after correction through the real entry; otherwise record alternative evidence and limits. Exclude timeout or environment errors as false proof.

<a id="section-6"></a>

## Current state and limits

Distinguish incident-era facts, current guardrails, pending improvements and residual limits. Document completion does not mean every improvement is implemented or risk is eliminated. Keep deliberate design decisions with the project decision owner.

## Dev Note

None.
