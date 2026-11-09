---
description: "Record the verified contributor setup, business commands and CI responsibilities for this project."
---

# Project development template

English | [中文](development.zh.md)

## Summary

Record the verified contributor setup, business commands and CI responsibilities for this project.

## Table of Contents

- [Template status](#section-1)
- [Setup and command ownership](#section-2)
- [Change workflow](#section-3)
- [CI and recovery](#section-4)

<a id="section-1"></a>

## Template status

Template — create a host-owned fact page from these prompts and bind its actual location in the [project entry](../../../AGENTS.md). Preserve this template separately from the filled result and never overwrite an existing fact owner. The host declares whether the result is single-language or within its bilingual scope. Replace the instructions with verified project facts before publishing. A green format or pairing check does not establish that this document is complete.

<a id="section-2"></a>

## Setup and command ownership

Fill in supported platforms, runtime versions, install command, working directory, required configuration and startup command. Explain the observable ready state and likely setup failures. Link the authoritative command definitions; do not copy seed commands as business checks.

<a id="section-3"></a>

## Change workflow

Describe how a contributor selects relevant tests and updates owning documentation. Link the host’s actual testing instructions and decision owner from its project entry, and follow that owner’s format and lifecycle. Verify the current branch/base before comparing changes.

<a id="section-4"></a>

## CI and recovery

Fill in exact local and CI entry commands, what each proves, external prerequisites and recovery instructions. Name pending or unrun checks explicitly. Document existing hooks or stack tooling only if actually installed; command success does not prove remote checks passed.

## Dev Note

None.
