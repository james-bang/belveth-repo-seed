---
description: "Write a repeatable repository practice with a known start, real operations and observable results. Explain how to recover when its steps fail."
---

# Cookbook SCHEMA

English | [中文](recipe-rules.zh.md)

## Summary

Write a repeatable repository practice with a known start, real operations and observable results. Explain how to recover when its steps fail.

## Table of Contents

- [Applicability and ownership](#section-1)
- [Starting conditions](#section-2)
- [Actions and observations](#section-3)
- [Failure, retry and cleanup](#section-4)
- [Maintenance and completion](#section-5)

<a id="section-1"></a>

## Applicability and ownership

Follow the [document standard](../AGENTS.md), [evidence review](../../.agents/skills/dsh-doc/references/review.md), and [prose standard](../../.agents/skills/dsh-prose-standard/SKILL.md). This SCHEMA is a writing and review contract for people and LLMs, not a machine-parsed format. The [project entry](../../../AGENTS.md) identifies actual source, operations, tests, decision ownership, language scope and checks. Use source and tests for behavior; report missing rationale instead of inventing a record. Apply translation and pairing only within the declared bilingual scope.

Use these additional requirements for repeatable operations within Guide, including product use, extension, repository contribution, engineering maintenance and collaboration. The [Guide SCHEMA](SCHEMA.md) owns common task-writing requirements. State the problem, when to run the practice and when not to. Update an existing recipe for the same task; link the host decision record for rationale.


<a id="section-2"></a>

## Starting conditions

Read the real operation entry, relevant implementation and tests, existing recipe and command owner. State the initial checkout or data state, environment, working directory, inputs and placeholder substitutions. Include permissions, credentials and special data conditions only when needed.

For operations affecting persistent data, state backup and recovery prerequisites before the first mutation. Explain irreversible consequences before the action that causes them. Do not copy a tool or package layout from another project into the host’s instructions.


<a id="section-3"></a>

## Actions and observations

Start with the [template](recipe-template.md). Number actions in dependency order through actual host entry points. Distinguish required actions, conditional branches and work the tool already performs automatically. Give exact inputs and commands or interactions; explain a branch’s condition before asking the reader to choose it.

For each significant action, state the expected state and how to observe it. Separately verify the final goal. Name what a check proves and what it leaves uncovered; add negative, compatibility or failure-path checks when the practice’s promise requires them.

For example, migration exit code zero is not proof that old data is unchanged or readable by the new version. If the recipe promises those properties, compare the preserved input and exercise the new reader. A scaffold generator is not proof that the transformation itself exists.


<a id="section-4"></a>

## Failure, retry and cleanup

Describe likely failure signals and where to inspect them. Explain whether re-execution continues, overwrites, creates duplicates or is rejected, and which state must be restored before retry. Use a disposable environment when unfinished transformations could damage real data.

Match recovery to effects: a read-only check needs no invented rollback; a file-writing operation may need cleanup; persistent-data changes need a documented recovery source and its limits. Preserve historical inputs when they are needed for comparison or recovery. If recovery is impossible, say so before the operation.


<a id="section-5"></a>

## Maintenance and completion

Execute the recipe from its declared start and retain command, environment, observation and result evidence. Distinguish not executed, blocked, partially verified and verified complete. A blocked step records the missing condition; later steps cannot be claimed complete merely because they look plausible.

When entry points or prerequisites change, rerun affected steps and update prose, applicable language versions and navigation. Review that the final goal, key intermediate results and applicable recovery or repeat behavior are supported by evidence. Shared document checks establish formatting and pairing, not that the maintenance operation succeeded.

## Dev Note

None.
