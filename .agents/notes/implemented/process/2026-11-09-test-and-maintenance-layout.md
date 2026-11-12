# Agent Note: Test and maintenance directory ownership

Status: implemented

English | [中文](2026-11-09-test-and-maintenance-layout.zh.md)

The [test-maintenance decision](../testing/2026-11-10-test-maintenance-scope.md) partially supersedes the separate package-installation entrances and split total-check orchestration below. `test:acceptance:package` shares one installation while retaining both host and Wiki scenarios; root and package `test:all` share the repository runner. Maintenance ownership, distinct scenario coverage, clone recovery and permission-gap reporting remain active.

## Problem

The CLI has both test and tests directories, and two package-acceptance entry points cover different installed behavior. Workspace command names route to differently named package commands. Repository maintenance tools also sit under a test directory, obscuring which programs inspect real hosts and which construct disposable scenarios.

## Decision

[CLI tests](../../../../tests) own executable tests, installation checks, adoption scenarios and workspace recovery acceptance. Domain unit tests and pure test support belong to the CLI test tree under the [test-source separation decision](2026-11-10-test-source-separation.md). Runtime checker examples remain with their consuming implementation. [Maintenance tools](../../../../scripts/maintenance/README.md) own resource verification and read-only host exit preflight; their unit tests live in the CLI test tree. Maintenance tools and acceptance fixtures remain repository-only. The [single-root package proposal](../../proposed/architecture/2026-11-12-single-root-package.md) owns the unified [TypeScript configuration](../../../../tsconfig.json), which explicitly includes source, tests and maintenance tools. Type ownership follows the actual package boundary; maintenance remains repository-only and its negative type-error control verifies that root lint covers it.

Workspace and package commands use the same acceptance names: test:acceptance:wiki-package checks installed Wiki contracts and file protection; test:acceptance:host-package checks installed aggregate behavior and host boundaries; test:acceptance:workspace checks an independent repository and fresh-clone recovery. Notes and adoption acceptance retain their existing names. Old ambiguous acceptance names have no forwarding aliases. Result paths, exit semantics and permission-coverage reporting remain unchanged.

The root test:all includes workspace recovery and repository checks. The package test:all runs package checks and retains its passed, failed and uncovered reporting. Repository documentation checks invoke the built CLI directly and do not require a bin link created before the first build. The workspace fixture copies repository maintenance tools so clone recovery exercises actual commands.

This decision partially supersedes the naming and maintenance-test placement in the [script responsibility decision](2026-09-22-script-responsibility-layout.md). Its delivery separation, direct imports, provenance, host non-mutation and history-protection rationale remains active. No Note qualifies for archival or consolidation. Fixed source snapshots, historical patches and sealed Notes remain unchanged; historical Markdown links follow moved current targets.

## Alternatives considered

**Keep both test directories and add command aliases:** this preserves the ambiguity and adds entry points to maintain.

**Delete one installed acceptance suite:** the Wiki and host suites protect different behavior. Shared packaging does not make their assertions redundant.

**Ship repository maintenance tools with the CLI:** real hosts consume the installed executable and selected resources; repository exit procedures and their tests have a separate owner.

## Consequences

Maintainers use one test tree and explicit acceptance names. Direct source-path callers must update. Runtime behavior, installed resources, host configuration and retained history stay unchanged. Bilingual navigation, TypeScript inputs and test discovery follow moved files. Source attribution and frozen migration evidence follow the [closure decision](2026-11-09-source-import-closure.md). The [implementation record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Ftest-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/test-layout/acceptance.md") owns executed validation and remaining limits.
