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

[Dependency checks](foundation/dependencies.test.ts) enforce runtime and type import direction across the six foundation groups and modules, including files with no imports.

Command tests, including [CLI tests](cli/cli.test.ts), use Node's test runner, which discovers `*.test.ts` throughout this tree. OKF rule tests live in [foundation/okf](foundation/okf/), and native-configuration tests live in [foundation/checks/markdownlint](foundation/checks/markdownlint); the terminology-resource regression lives in [i18n](foundation/i18n/resources.test.ts). Cross-domain command tests and their permission helper live in [cli](cli/). Domain `*.spec.ts` files use Vitest and import their implementation from src. The [Vitest configuration](../vitest.config.ts) discovers specs only in this test tree; the [TypeScript configuration](../tsconfig.json) checks source and test inputs together.

| Directory | Responsibility |
|---|---|
| [cli](cli/) | Public commands, configuration, diagnostics and integration |
| [acceptance](acceptance/) | Package installation, workspace recovery, adoption and total checks |
| [foundation/okf](foundation/okf/) | OKF rules and Schema constraints |
| [i18n](foundation/i18n) | Pairing, recovery, merges, links and prompt rendering |
| [formats](foundation/formats) | Parsing, Frontmatter Schema and document IDs |
| [checks](foundation/checks) | Document scope, links, native Markdownlint and Skills metadata |
| [notes](modules/notes) | Note format, tree discovery and frozen-history validation |
| [workspace](foundation/workspace) | Host configuration, file discovery and glob behavior |
| [maintenance](maintenance/) | Repository-only exit-preflight tests |

Native-configuration cases call the same resolver as Wiki lint. Cases with identical inputs share one fixture while retaining distinct result and diagnostic assertions. Old-root rejection uses representative configuration, contract and legacy-manifest files across old-only and mixed layouts and all three command modes.

The [i18n cleanup helper](foundation/i18n/test-fixture-cleanup.ts) serves its two test consumers. It unlinks symlinks or Windows junctions before removing temporary trees; it has no independent command and is not a runtime dependency.

<a id="checks"></a>

## Run checks

From the repository root, run:

```sh
pnpm run lint
pnpm run test:tools
```

The tool test command builds the CLI, runs Node tests throughout the test tree and then runs domain specs. [Package acceptance](acceptance/package.ts) packs and installs once for host and Wiki scenarios. It checks delivered source and resource bytes, rejects pure test material, exercises the installed prompt checker, and verifies Pack contracts and file preservation. [Workspace acceptance](acceptance/workspace.ts) verifies clone recovery and maintained paths.

```sh
pnpm run test:acceptance:package
pnpm run test:acceptance:workspace
```

Root and package `pnpm run test:all` use the same [total-check runner](acceptance/all.mjs), including repository documentation and workspace recovery. Logs and the aggregate report live in .artifacts; skipped permission cases or a missing test summary report `uncovered` and exit 2. [Runner contract tests](acceptance/runner.test.ts) isolate exit and skip handling; the complete run supplies real execution evidence.

Reports record their start time, source commit, dirty worktree state and actual scope. Complete files atomically replace the previous reports; each fixed filename describes its last completed run. Suite-owned temporary directories include packages, materials and hosts. Success removes the whole directory; failure preserves it and reports its location, including packaging and material-assembly failures.

Run the documentation aggregate after document changes. Run [Notes acceptance](acceptance/adoption/notes-acceptance.ts) for lifecycle or frozen-history changes. Permission skips remain uncovered cases; scripted tests do not prove Agent reading behavior, translation quality, remote CI or untested platforms.

<a id="snapshots"></a>

## Snapshots and runtime examples

The [prompt snapshot test](foundation/i18n/translation-prompt.expected.spec.ts) invokes the built CLI and compares its complete request/response output with the [golden JSON](foundation/i18n/snapshots/translation-prompt-v4/request-response.expected.json). The golden output belongs to tests and is not installed.

The eight [prompt examples](../src/foundation/i18n/examples/translation-prompt) are different inputs: the [formal checker](../src/foundation/i18n/verify-translation-prompt.ts) reads them from the installed package. Preserve their paths and bytes when moving tests. Host acceptance compares that installed command's snapshot output to the repository golden without shipping the golden itself.

## Dev Note

None.
