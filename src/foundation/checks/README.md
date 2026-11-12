---
description: "Check document links, layout, budgets and Skill metadata without rewriting host files."
---

# Project checks

English | [中文](README.zh.md)

## Summary

Check document links, layout, budgets and Skill metadata without rewriting host files.

## Table of Contents

- [Commands and scope](#usage)
- [Implementation and validation](#internals)
- [Skills metadata](#skills)
- [Native Markdownlint](#markdownlint)

<a id="usage"></a>

## Commands and scope

Run from the repository root:

```sh
repo-seed lint
repo-seed docs budgets
```

The docs selection combines [document policies](docs/README.md) with Skills metadata. Wiki calls Markdownlint under its own policy and defaults. The host configures scopes and budgets in its shared configuration; Skills is not a separate public check name.

<a id="internals"></a>

## Implementation and validation

[Document policies](docs/README.md) own link, wrapping, budget and conditional-reference semantics. The [shared runner](run.ts) aggregates supplied operations and retains diagnostics and actual coverage without importing selected domains. [Development validation](../../../README.md#validation) covers the direct checkers and public CLI.

<a id="skills"></a>

<a id="maintenance"></a>

## Skills metadata

The docs check also reads direct .agents/skills directories that contain agents/openai.yaml and compares them with sibling SKILL.md frontmatter. disable-model-invocation and policy.allow_implicit_invocation must agree on manual-only behavior; a manual-only skill cannot set user-invocable to false. Invalid metadata or policy mismatches produce diagnostics and a nonzero exit without rewriting files. Skills without agents/openai.yaml are outside this check. Passing proves metadata consistency, not skill quality or actual invocation support. [skills.ts](skills.ts) preserves the existing js-yaml parser. Correct the owning metadata files together, then rerun the host checks.

<a id="markdownlint"></a>

## Native Markdownlint

Wiki selects Markdownlint policy and calls the [native configuration resolver](markdownlint/config.ts) and [execution adapter](markdownlint/run.ts). Discovery searches from the document directory toward the project root, preserving candidate precedence, local inheritance, project boundaries and executable-config rejection. Malformed configuration is an execution failure. The adapters return structured diagnostics; module defaults and selection remain with Wiki. [Development validation](../../../README.md#validation) covers actual resolver and CLI behavior.

<a id="dev-note"></a>

## Dev Note

None.
