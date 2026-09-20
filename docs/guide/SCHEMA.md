---
description: "Help users and extension authors complete a task or look up behavior. Select a tutorial or reference before filling the page."
---

# Guide SCHEMA

English | [中文](SCHEMA.zh.md)

## Summary

Help users and extension authors complete a task or look up behavior. Select a tutorial or reference before filling the page.

## Table of Contents

- [Audience and placement](#section-1)
- [Choose the form](#section-2)
- [Read and establish the start](#section-3)
- [Fill the chosen form](#section-4)
- [Verification and maintenance](#section-5)

<a id="section-1"></a>

## Audience and placement

Use the [shared methods](README.md#section-3) for document organization, evidence review and prose. This SCHEMA is a writing and review contract for people and LLMs, not a machine-parsed format. The host’s rule entry identifies source, operations, tests and decision records.

Name the primary reader, their problem and the outcome or lookup they need. Product use and extension belong here; the host routes repository contribution, engineering maintenance and collaboration procedures to their own documentation. Link detailed interface contracts to their actual source or reference owner rather than embedding them in a user task.


<a id="section-2"></a>

## Choose the form

Use a [tutorial](template.md) for an ordered path from a known starting state to an observable result. First run of a task is a tutorial. Establish prerequisites before dependent concepts, introduce advanced details only when needed and link deeper references.

Use a [reference](reference-template.md) for lookup: configuration, behavior, choice conditions and limits. Configuration precedence is a reference topic; it needs selection semantics and examples, not invented numbered steps. Keep a tutorial’s common path clear of a full parameter catalog.

Split substantial mixed tutorial and reference content and link both ways where useful. Label a short supplemental section when splitting would add little value. Classify by reader intent, not the existence of commands or a filename.


<a id="section-3"></a>

## Read and establish the start

Read the actual entry point, relevant implementation and tests, existing guides and navigation identified by the host’s rule entry. Confirm available functionality rather than copying a neighboring guide. State starting knowledge, environment, working directory, required inputs and any relevant permissions or credentials. Distinguish extension authors from contributors when their starting states differ.


<a id="section-4"></a>

## Fill the chosen form

A tutorial gives dependency-ordered actions, exact commands or interaction steps, expected observations, the final success signal, and likely failure recognition and recovery. Explain inputs and placeholders before use. A reader must be able to start from the stated environment without guessing omitted setup.

A reference states scope, behavior and selection semantics, supported and unsupported cases, limits and examples that resolve likely ambiguity. For configuration precedence, explain which source wins, when each condition matches, how invalid input fails and how to diagnose it. Link the tutorial for first-time setup; do not imply an example exhausts the supported behavior.


<a id="section-5"></a>

## Verification and maintenance

Execute the commands, configuration and interactions in the declared environment and compare observations with the stated result. Validate code examples using suitable host tools. Type checking does not prove runtime success; valid links do not prove a usable guide. Keep evidence of what was actually exercised.

If credentials, a network or an environment are unavailable, identify the unverified part, required conditions and verification owner. Do not label the whole page fully verified. Fix unsupported claims instead of changing tests to agree with them.

When a feature, entry point or configuration changes, recheck affected guides and examples. Update the affected content, host navigation and inbound links. If the host publishes a documentation website, update its mapping and verify page links; without a website there is no publishing step.

Completion requires the intended reader to complete the task or resolve the lookup without missing critical prerequisites. Review semantic coverage and run the documentation checks selected by the host’s rule entry; report partial verification rather than equating a green format check with successful use.

## Dev Note

None.
