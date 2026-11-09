---
description: "Explain a failure from evidence, identify why defenses missed it and verify guardrails against its mechanism. Keep incident facts distinct from current improvements."
---

# Postmortem SCHEMA

English | [中文](SCHEMA.zh.md)

## Summary

Explain a failure from evidence, identify why defenses missed it and verify guardrails against its mechanism. Keep incident facts distinct from current improvements.

## Table of Contents

- [Trigger and placement](#section-1)
- [Collect and classify evidence](#section-2)
- [Reading sequence and required content](#section-3)
- [Verify guardrails](#section-4)
- [Revision and completion](#section-5)

<a id="section-1"></a>

## Trigger and placement

Follow the [document standard](../AGENTS.md), [evidence review](../../.agents/skills/dsh-doc/references/review.md), and [prose standard](../../.agents/skills/dsh-prose-standard/SKILL.md). This SCHEMA is a writing and review contract for people and LLMs, not a machine-parsed format. The [project entry](../../../AGENTS.md) identifies actual source, operations, tests, decision ownership, language scope and checks. Use source and tests for behavior; report missing rationale instead of inventing a record. Apply translation and pairing only within the declared bilingual scope.

Write a postmortem when a failure crosses a defense that should have caught it and is subtle, exposes a systemic gap, and is costly to rediscover. A user-visible failure or a defect reaching merged code or a release can qualify. An ordinary fix belongs in its change record; a deliberate design trade-off belongs in a decision record.


<a id="section-2"></a>

## Collect and classify evidence

Read the incident version and environment, actual entry path, logs, source and relevant tests. Record what was directly observed, what is a hypothesis, which explanation was disproved and which facts are confirmed. Link exact revisions and evidence where needed; remove secrets without obscuring the causal information.

Do not turn an attractive explanation into a root cause without evidence. Record unresolved attribution and its limits. A timeline orders evidence and causal events, not instructions for reproducing a tutorial.


<a id="section-3"></a>

## Reading sequence and required content

Use the [template](template.md). Open with an executive summary: what failed, the root cause in plain terms, why checks missed it and the durable lesson. Then cover impact, timeline, causal mechanism, missed defenses, guardrails and residual limits. Expand multiple roots or a separate missed-check analysis when the incident needs them.

Describe affected users or artifacts and the observed extent; distinguish confirmed impact from possible exposure. Explain how the mechanism produced the observed failure and why each relevant defense missed it. A patch or a one-line fix does not explain causality. Link deliberate design rationale to its owner.


<a id="section-4"></a>

## Verify guardrails

Link each implemented guardrail to its actual test, tool or rule and record evidence that it detects the failure for the right reason. Check the real entry and incident-relevant version: a replacement instance or stale build can pass while leaving the original path broken.

Inspect the cause of failure, not just a nonzero exit code. A timeout or environment error is not proof that validation rejected the defect. Check whether snapshots encode a wrong result and whether platform-dependent cases actually executed instead of skipping.

For a safely reproducible defect, show failure before the fix and success after it through the relevant entry. If reproduction is unsafe or unavailable, give alternative evidence and its limits. Keep deterministic tests and real-environment coverage distinct; one cannot silently stand for the other.


<a id="section-5"></a>

## Revision and completion

Preserve incident-era facts when implementation changes. Distinguish historical behavior, current guardrails and pending improvements. Revise causal attribution when new evidence warrants it without rewriting history to match the current implementation. Postmortems do not inherit the frozen archive rules of Agent Notes.

A document is complete when causal claims have evidence, impact and limitations are clear, completed guardrails have a real location and verification, pending work is honestly marked, and semantic review plus link checks and in-scope bilingual checks are complete. Document completion and completion of all improvements are separate states; neither a full template nor a green format check means risk is eliminated.

Clearly label an exercise and keep it separate from actual incident history. Do not claim hypothetical impact, an unexecuted regression test or a proposed rule as an observed event or existing guardrail.

## Dev Note

None.
