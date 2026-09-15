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
pnpm run verify-skill-invocation-metadata
```

The checker reads direct skill directories under .agents/skills that contain agents/openai.yaml and compares them with sibling SKILL.md frontmatter. It requires disable-model-invocation and policy.allow_implicit_invocation to agree on manual-only behavior; a manual-only skill cannot set user-invocable to false. Invalid metadata or policy mismatches produce diagnostics and a nonzero exit status without rewriting files.

Skills without agents/openai.yaml are outside this check. A pass proves metadata consistency, not skill content quality or actual invocation support in an agent environment.

<a id="maintenance"></a>

## Implementation and validation

[verify-skill-invocation-metadata.ts](verify-skill-invocation-metadata.ts) uses js-yaml to parse metadata and collects policy violations. [Its tests](verify-skill-invocation-metadata.spec.ts) run through `pnpm run test:tools`; the [acceptance workflow](../../migration/scripts/README.md) also injects a manual-only mismatch into the public aggregate. Correct the owning metadata files together, then rerun the check.

<a id="dev-note"></a>

## Dev Note

None.
