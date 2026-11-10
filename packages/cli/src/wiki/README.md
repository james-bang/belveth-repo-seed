---
description: "Validate Wiki documents with native Markdownlint configuration, OKF rules and selected schemas."
---

# Wiki checks

English | [中文](README.zh.md)

## Summary

Check the selected knowledge directory for document-format, metadata and project-schema findings. The [CLI contract](../../README.md#configure-checks) owns host configuration and public commands; this module receives an explicit host root and optional target.

## Table of Contents

- [Scope and results](#scope)
- [Implementation and validation](#internals)

<a id="scope"></a>

## Scope and results

The Wiki domain runs when checks includes wiki. Content lives below the configured content.dir; project ignore rules apply to both scans and explicit targets. Hidden resources, node_modules, symbolic links and Skill directories are outside the knowledge scan. Invalid configuration or an empty selected scope is an execution failure.

Project rules examine the selected file set. Each Markdown document receives frontmatter syntax checks, [OKF rules](../../assets/common/SCHEMA.md) and applicable project schemas, followed by Markdownlint. Syntax findings prevent dependent metadata checks for that document; Markdownlint remains an independent check. The nearest native Markdownlint configuration governs through [markdown-config.ts](markdown-config.ts), with project-bounded inheritance and rejection of executable configuration.

[lint.ts](lint.ts) returns findings, execution failures and actual coverage through the shared [result contract](../result.ts). CLI exits distinguish clean completion, findings and failed execution as 0, 1 and 2. Public diagnostics use project-relative file paths and one-based positions. Rule matching still uses content-relative names; execution failures retain their declared path base. Checks leave host content unchanged.

<a id="internals"></a>

## Implementation and validation

The aggregate [lint operation](../lint.ts) selects this domain. This directory owns its file discovery, configuration, frontmatter validation and OKF rule pipeline. Frontmatter, project-wide and body rules retain their internal groups. Shared link, paragraph and budget checks plus general document parsing belong to [Markdown](../markdown/README.md); Notes and i18n keep their own semantics.

[Rule tests](../../tests/wiki/rules.test.ts), [native-configuration tests](../../tests/wiki/markdown-config.test.ts) and [CLI tests](../../tests/cli.test.ts) cover rule behavior, positions and failure handling. From the repository root, run `pnpm run lint` and `pnpm run test:tools`; [installed acceptance](../../tests/host-package-acceptance.ts) compares shipped source bytes and executes the installed CLI. [Wiki package acceptance](../../tests/wiki-package-acceptance.mjs) verifies resource and host-path behavior.

The package [NOTICE](../../NOTICE) and [LICENSE](../../LICENSE) preserve source attribution. Historical import records retain their recorded paths and hashes under the repository's [closure policy](../../../../.agents/notes/implemented/process/2026-11-09-source-import-closure.md); current source ownership follows this directory.

## Dev Note

None.
