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

Follow the [pairing rules](../../../assets/references/i18n/maintenance.md) for scope, translation review, and durable Git recovery. From the repository root, replace `<pair>` with an in-scope document path and run the stable tool entry point (or its host-defined alias):

```sh
repo-seed i18n check <pair>
```

Either language may lead an edit. Routine agent work compares the changed text directly with the confirmed baseline. When a user requests a brief or invokes the extended workflow, inspect that context using `repo-seed i18n brief <pair>`; this explicit request fails if the pair is already synchronized, incomplete, or outside scope. Review and update the counterpart before confirming:

```sh
repo-seed i18n confirm <pair>
```

Checking does not change the pair. Confirmation writes the pair’s sidecar and stores exact content in the local Git object database with snapshot references. Submit both documents and their record together. A missing historical object is an error; recover it from a repository that owns it. Structural and hash checks do not establish semantic fidelity.

The brief command prints change context rather than translating prose. Explicit requests and discovery report malformed or incomplete recorded pairs as errors. Its optional --apply flag writes the counterpart only for eligible code-fence-only changes; review and confirmation remain separate steps.

<a id="internals"></a>

Diagnostics name the affected source, translation or consistency-record file. Link-locale violations retain the original link line; file-wide consistency and pair comparisons use line 1. Reviewed drift is confirmed through repo-seed i18n confirm. List mode emits no findings, and cached checks read staged bytes without changing files or the index.

## Responsibilities and configuration

[verify-translation-pairing.ts](verify-translation-pairing.ts) coordinates checking and confirmation. [translation-pairing.ts](translation-pairing.ts) owns scope and structural comparison, [translation-pairing-record.ts](translation-pairing-record.ts) owns record paths and parsing, and [translation-pairing-git.ts](translation-pairing-git.ts) owns snapshot retention and merge-input selection. [Workspace Git access](../workspace/git.ts) reads index/object bytes and writes objects without assigning pairing refs.

[gen-translation-brief.ts](gen-translation-brief.ts) loads confirmed text and renders a brief through [translation-brief.ts](translation-brief.ts). [translation-links.ts](translation-links.ts) checks link locales and normalizes targets for comparison. The `i18n` section of [repo-seed-config.yml](../../../assets/repo-seed-config.yml) defines `include` and `ignore` globs plus explicit `excluded` exceptions. Includes match English anchor paths; all three artifacts share that scope. `ignore` skips active maintenance while allowing existing triplets; `excluded` forbids a translation and sidecar. Review scope changes under the pairing contract.

The i18n section may set project-relative terminology and prompt paths. Agents, briefs and prompt checks use the same selected terminology; whole-document reference and prompt checks use the selected template. Defaults are .agents/references/i18n/terminology.md and .agents/references/i18n/translation-prompt.md. Explicit inputs replace defaults completely and may traverse symlinks only when their resolved files remain inside the project; missing, unreadable, external, dangling and cyclic inputs fail. Configuration loading and resource writes still reject symlinks. brief does not read the prompt. check-prompt can validate default files without configuration; supplied invalid configuration fails. Repository checks explicitly select package assets with --project.

<a id="validation"></a>

## Validation

[Development validation](../../../README.md#validation) covers pairing and scope, committed and uncommitted recovery, one-sided drift, missing objects and mechanical updates. Run the host documentation aggregate as well; its configured corpus must include every document that the host promises to maintain bilingually.

<a id="dev-note"></a>

## Pairing merges and prompt tools

Follow [merge setup](merge-setup.md) for explicit Git registration, recovery and undo. [Merge composition](translation-pairing-merge.ts) and its Git tests preserve owner conflicts and reject unverifiable records. Run `repo-seed i18n merge --resolve` for a stopped merge; review and confirmation remain required.

[Prompt rendering](translation-prompt.ts) assembles either direction and parses the three response sections; `repo-seed i18n check-prompt` checks the contract and recorded examples. It does not call a model. The preserved tests include a runnable request/response snapshot using the supplied terminology.

## Dev Note

None.
