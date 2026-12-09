---
description: "Review Repo Seed changes for host-file damage, lost findings, invalid pair confirmation and archive drift."
---

# Defensive patterns

English | [中文](README.zh.md)

## Summary

Review the failure paths that can damage host files or weaken document evidence. Each pattern points to the existing implementation and its tests. These checks complement the [design guidelines](../core-guidelines/README.md); they do not require fallback logic for impossible internal states.

## Table of Contents

- [Files and initialization](#files-and-initialization)
- [Results and history](#results-and-history)

<a id="files-and-initialization"></a>

## Files and initialization

Follow the actual write target and the state left by failure, including files already written before an error.

| Review subject | Required behavior and evidence |
|---|---|
| Host paths | Keep writes inside the selected host and reject symlink write targets. Read-only input aliases have their own confinement rules. [Path owner](../../modules/workspace/src/paths.ts), [path tests](../../modules/workspace/tests/repo-files.spec.ts) |
| Existing resources | Preserve adopted file bytes on repeated init. Compare and merge updates explicitly. [Adoption tests](../../tests/cli/adoption-journey.test.ts), [resource comparison tests](../../tests/cli/resources-diff.test.ts) |
| Root instructions | Preserve surrounding host instructions. Review partial or conflicting entries; a resource failure must not publish a completed root entry. [Root integration tests](../../modules/adoption/tests/root-integration.test.ts), [entry planning tests](../../modules/adoption/tests/agent-entry.test.ts) |

<a id="results-and-history"></a>

## Results and history

Check what the caller can still inspect after one operation fails. Evidence must describe the content that was actually read or written.

| Review subject | Required behavior and evidence |
|---|---|
| Independent checks | Retain completed findings when another check fails. Report execution failure separately from content findings. [Check runner](../../cli/checks.ts), [installed-package acceptance](../../tests/acceptance/package.ts) |
| Bilingual confirmation | Check the selected content plane, both documents and the sidecar. Matching YAML lines alone do not prove a safe merge. [Pairing tests](../../modules/i18n/tests/translation-pairing.spec.ts), [merge tests](../../modules/i18n/tests/translation-pairing-merge.spec.ts) |
| Frozen Notes | Compare paths, bytes and attachment membership against a trusted pre-change baseline. Do not regenerate old seals to accept changed history. [Archive tests](../../modules/notes/tests/archived-agent-notes.spec.ts), [archive rules](../../modules/notes/assets/references/notes/archiving.md) |

Use the [review workflow](../../modules/writing/assets/skills/seed-review-code/SKILL.md) to select the affected consumers and checks.

## Dev Note

None.
