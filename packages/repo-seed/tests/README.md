---
description: "Run CLI regressions, domain tests and independent installation acceptance from the source checkout."
---

# CLI tests

English | [中文](README.zh.md)

## Summary

Run rule regressions, public-command tests and independent installation/adoption acceptance from the source checkout. These tests and their support files remain repository-only. Installed commands keep the runtime source, resources and examples described in the [package contract](../README.md#validation).

## Table of Contents

- [Test ownership](#ownership)
- [Run checks](#checks)
- [Snapshots and runtime examples](#snapshots)

<a id="ownership"></a>

## Test ownership

Command tests, including [CLI tests](cli.test.ts), use Node's test runner, which discovers `*.test.ts` throughout this tree. Wiki rule and native-configuration tests live in [wiki](wiki/); the terminology-resource regression lives in [i18n](i18n/resources.test.ts). Cross-domain command tests remain at the root. Domain `*.spec.ts` files use Vitest and import their implementation from src. The [Vitest configuration](../vitest.config.ts) discovers specs only in this test tree; the [TypeScript configuration](../tsconfig.json) checks source and test inputs together.

| Directory | Responsibility |
|---|---|
| [wiki](wiki/) | Wiki rules and native Markdownlint configuration |
| [i18n](i18n/) | Pairing, recovery, merges, links and prompt rendering |
| [markdown](markdown/) | Markdown scope, targets and anchors |
| [notes](notes/) | Note format, tree discovery and frozen-history validation |
| [repository](repository/) | File discovery and glob behavior |
| [skills](skills/) | Invocation metadata |
| [maintenance](maintenance/) | Repository-only exit-preflight tests |
| [adoption](adoption/README.md) | Independent hosts, content, lifecycle and history |

Native-configuration cases call the same resolver as Wiki lint. Cases with identical inputs share one fixture while retaining distinct result and diagnostic assertions. Old-root rejection uses representative configuration, contract and legacy-manifest files across old-only and mixed layouts and all three command modes.

The [i18n cleanup helper](i18n/test-fixture-cleanup.ts) serves its two test consumers. It unlinks symlinks or Windows junctions before removing temporary trees; it has no independent command and is not a runtime dependency.

<a id="checks"></a>

## Run checks

From the repository root, run:

```sh
pnpm run lint
pnpm run test:tools
```

The tool test command builds the CLI, runs Node tests throughout the test tree and then runs domain specs. [Host installation acceptance](host-package-acceptance.ts) packs and installs the real package, checks the delivered source and resource bytes, rejects pure test material, and exercises the installed prompt checker. [Wiki installation acceptance](wiki-package-acceptance.mjs) verifies Pack contracts and file preservation. [Workspace acceptance](workspace-acceptance.ts) verifies clone recovery and maintained paths.

```sh
pnpm run test:acceptance:host-package
pnpm run test:acceptance:wiki-package
pnpm run test:acceptance:workspace
```

Run the documentation aggregate after document changes. Run [Notes acceptance](adoption/notes-acceptance.ts) for lifecycle or frozen-history changes. Permission skips remain uncovered cases; scripted tests do not prove Agent reading behavior, translation quality, remote CI or untested platforms.

<a id="snapshots"></a>

## Snapshots and runtime examples

The [prompt snapshot test](i18n/translation-prompt.expected.spec.ts) invokes the built CLI and compares its complete request/response output with the [golden JSON](i18n/snapshots/translation-prompt-v4/request-response.expected.json). The golden output belongs to tests and is not installed.

The eight [prompt examples](../src/i18n/fixtures/translation-prompt/) are different inputs: the [formal checker](../src/i18n/verify-translation-prompt.ts) reads them from the installed package. Preserve their paths and bytes when moving tests. Host acceptance compares that installed command's snapshot output to the repository golden without shipping the golden itself.

## Dev Note

None.
