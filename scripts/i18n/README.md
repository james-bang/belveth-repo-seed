---
description: "Check paired documents, confirm reviewed content, and inspect changes against the last confirmed text."
---

# Bilingual maintenance tools

English | [中文](README.zh.md)

## Summary

Check paired documents, confirm reviewed content, and inspect changes against the last confirmed text.

## Table of Contents

- [Maintenance flow](#workflow)
- [Responsibilities and configuration](#internals)
- [Validation](#validation)

<a id="workflow"></a>

## Maintenance flow

Follow the [pairing rules](../../docs/i18n/README.md) for scope, translation review, and durable Git recovery. From the repository root, check this module page with:

```sh
pnpm run verify-translation-pairing scripts/i18n/README.md
```

Either language may lead an edit. Inspect the changed pair against its last confirmation using `pnpm run gen-translation-brief scripts/i18n/README.md`; this explicit request fails if the pair is already synchronized, incomplete, or outside scope. Review and update the counterpart before confirming:

```sh
pnpm run verify-translation-pairing --write scripts/i18n/README.md
```

Checking does not change the pair. Confirmation writes README.i18n.yaml and stores exact content in the local Git object database with snapshot references. Submit both documents and their record together. A missing historical object is an error; recover it from a repository that owns it. Structural and hash checks do not establish semantic fidelity.

The brief command prints change context rather than translating prose. Its optional --apply flag writes the counterpart only for eligible code-fence-only changes; review and confirmation remain separate steps.

<a id="internals"></a>

## Responsibilities and configuration

[verify-translation-pairing.ts](verify-translation-pairing.ts) coordinates checking and confirmation. [translation-pairing.ts](translation-pairing.ts) owns scope and structural comparison, [translation-pairing-record.ts](translation-pairing-record.ts) owns record paths and parsing, and [translation-pairing-git.ts](translation-pairing-git.ts) owns Git content access and snapshots.

[gen-translation-brief.ts](gen-translation-brief.ts) loads confirmed text and renders a brief through [translation-brief.ts](translation-brief.ts). [translation-links.ts](translation-links.ts) supplies link comparison and rewriting. [translation-pairing.manifest.json](translation-pairing.manifest.json) lists exact-path exclusions; use the owning rules before changing scope.

<a id="validation"></a>

## Validation

The colocated [pairing](translation-pairing.spec.ts), [brief](translation-brief.spec.ts), and [link](translation-links.spec.ts) tests run through `pnpm run test:tools`. The [isolated acceptance workflow](../../migration/scripts/README.md) verifies committed and uncommitted recovery, one-sided drift, missing objects, and mechanical updates.

<a id="dev-note"></a>

## Pairing merges and prompt tools

Follow [merge setup](merge-setup.md) for explicit Git registration, recovery and undo. [Merge composition](translation-pairing-merge.ts) and its Git tests preserve owner conflicts and reject unverifiable records. Run `pnpm run resolve-translation-pairing-conflicts` for a stopped merge; review and confirmation remain required.

[Prompt rendering](translation-prompt.ts) assembles either direction and parses the three response sections; `pnpm run verify-translation-prompt` checks the contract and recorded examples. It does not call a model. The preserved tests include a runnable request/response snapshot adapted only to the seed terminology.

## Dev Note

None.
