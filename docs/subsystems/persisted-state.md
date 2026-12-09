---
description: "Locate the readers, writers and preservation obligations for Repo Seed host state."
---

# Persisted state

English | [中文](persisted-state.zh.md)

## Summary

Find which component owns each kind of state retained in a host project. Configuration selects behavior, bilingual records identify reviewed text, and archive seals protect frozen Notes. Their parsers define the formats; their owning references define maintenance and recovery.

## Table of Contents

- [Configuration](#configuration)
- [Bilingual records and snapshots](#bilingual-records-and-snapshots)
- [Frozen Notes](#frozen-notes)

<a id="configuration"></a>

## Configuration

The host configuration is a YAML mapping at `.agents/repo-seed-config.yml`. Workspace reads it, each module validates its fields, and Adoption creates it only when missing. The file has no top-level format-version field. [Reader](../../modules/workspace/src/config.ts) · [Module definitions](../../modules/module.ts) · [Configuration reference](../user/README.md#configure-checks)

<a id="bilingual-records-and-snapshots"></a>

## Bilingual records and snapshots

An active pair has English Markdown, Simplified Chinese Markdown and a sibling `.i18n.yaml` file. The record maps the two sibling basenames to their confirmed Git blob hashes. The parser currently accepts 40 lowercase hexadecimal characters for each hash. It does not contain a separate version field. [Record parser](../../modules/formats/src/translation-pairing-record.ts)

Confirmation stores the exact reviewed bytes in Git and retains snapshot refs under `refs/dsh/translation-pairing/snapshots/`. The ref namespace is persisted state, even though the command is named `repo-seed`. Committed document contents provide recovery in an ordinary clone without those local refs. [Snapshot writer](../../modules/i18n/src/translation-pairing-git.ts) · [Recovery contract](../../modules/i18n/assets/references/i18n/maintenance.md)

<a id="frozen-notes"></a>

## Frozen Notes

The archive manifest at `.agents/notes/archived/manifest.json` has `version: 1` and a `files` mapping. Keys identify archive-relative artifact paths; values use `sha256:` followed by 64 lowercase hexadecimal characters. The parser rejects unsupported versions and unexpected fields. [Manifest parser](../../modules/notes/src/archived-agent-notes.ts)

Verification protects established paths, content hashes and attachment membership against a trusted pre-change Git baseline. Sealing appends new artifacts; it cannot bless edits to previously frozen content. [Archive verifier](../../modules/notes/src/verify-archived-agent-notes.ts) · [Lifecycle rules](../../modules/notes/assets/references/notes/README.md)

Changes to these formats require [compatibility evidence](../persistence-changes/README.md). This reference does not add a new format or migration.

## Dev Note

None.
