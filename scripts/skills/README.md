---
description: "Detect inconsistent manual-only invocation settings across Claude Code and Codex metadata."
---

# Skill metadata checks

English | [中文](README.zh.md)

## Summary

Detect inconsistent manual-only invocation settings across Claude Code and Codex metadata.

## Table of Contents

- [Usage and limits](#usage)
- [Implementation and validation](#maintenance)

<a id="usage"></a>

## Usage and limits

Run from the repository root:

```sh
node --import tsx scripts/skills/verify-skill-invocation-metadata.ts
```

The checker reads direct skill directories under .agents/skills that contain agents/openai.yaml and compares them with sibling SKILL.md frontmatter. It requires disable-model-invocation and policy.allow_implicit_invocation to agree on manual-only behavior; a manual-only skill cannot set user-invocable to false. Invalid metadata or policy mismatches produce diagnostics and a nonzero exit status without rewriting files.

Skills without agents/openai.yaml are outside this check. A pass proves metadata consistency, not skill content quality or actual invocation support in an agent environment.

<a id="maintenance"></a>

## Implementation and validation

[verify-skill-invocation-metadata.ts](verify-skill-invocation-metadata.ts) uses js-yaml to parse metadata and collects policy violations. [Its tests](verify-skill-invocation-metadata.spec.ts) cover manual-only mismatches through the host-defined tool test command. Register this checker in the host documentation aggregate when adopting a skill with invocation metadata. Correct the owning metadata files together, then rerun the check.

<a id="dev-note"></a>

## Dev Note

None.
