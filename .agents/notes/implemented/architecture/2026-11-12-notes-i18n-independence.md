---
type: Decision
title: "Independent Notes and bilingual maintenance"
decision_status: implemented
---

English | [中文](2026-11-12-notes-i18n-independence.zh.md)

## Problem

Record ownership, translation pairing and language policy have independent obligations. Interpreting translation filenames in Notes, copying unselected capabilities, and requiring removal of translations on exit makes independently selected checks insufficient for independent operation.

## Decision

Notes owns a primary `yyyy-mm-dd-topic.md` with no dots in the topic, all same-stem attachments in its directory, lifecycle metadata and per-file SHA-256 sealing against a trusted pre-change commit. Attachments require a primary; Notes does not interpret their languages, consistency records or switchers. A sealed group cannot gain attachments, even through a rewritten current manifest. Manifest version 1 and frozen bytes remain unchanged.

The application composes [archive preparation](../../../../cli/commands/notes.ts). It matches each candidate's original implemented-record path against i18n scope, checks selected pair buffers through the same content validator as ordinary i18n checks, validates related Note metadata, and then seals the group. Destination archive ignores cannot bypass preparation. The trusted baseline identifies already frozen records; current hand-written seals cannot bypass preparation for new records. Frozen pairs use immutable seals without translation revalidation.

Host checks and i18n scope select composition. Resource adoption excludes unselected capability directories before traversal or validation, then copies common methods plus selected Notes/i18n references and dedicated Skills. The shared tree reader still rejects non-regular entries and symlinks in selected directories; an invalid unselected directory or child cannot block another capability. The [conditional navigation decision](2026-11-12-conditional-host-navigation.md) supersedes installed-package fallback for unselected references and owns capability-specific instruction projection; selected terminology and template inputs never fall back. Generic i18n defaults cover README/docs; this repository retains its explicit Notes bilingual scope. Removing adopted references requires repairing editable inbound navigation; init preserves existing files.

Explicitly withdrawing i18n may retain inactive attachments while the primary owns current maintenance. Sidecars point to last-confirmed snapshots; retained document text may have drifted. Reentry checks before confirmation, recovers confirmed text, reviews changes and synchronizes documents before equal authority resumes. Notes and foundation remain required for actual records and frozen history; attachment suffixes alone do not require i18n. The shared i18n reference owns the withdrawal and reentry procedure; Notes guidance retains only its record, attachment and frozen-history obligations. The host root entry links to Foundation for bilingual procedures.

The [earlier decoupling decision](../process/2026-09-22-notes-i18n-decoupling.md) retains its single-language adoption, equal authority during selected bilingual maintenance, trusted history and review rationale. This decision replaces its triplet interpretation and mandatory English-only conversion on exit. The earlier record remains active for those independent constraints. No frozen history, original source record, license notice or existing snapshot ref is rewritten.

Notes delivers the same rules, archive Skill and record entry in every language configuration. The Foundation bilingual entrance explains pairing at the original active path. The CLI composes both checks before recording a new seal.

## Alternatives considered

**Keep triplet parsing in Notes:** leaves translation policy in a domain that must operate without it.

**Remove pairing checks without composing archive preparation:** loses validation of selected bilingual archives. The application preserves those checks through the owning capabilities.

**Filter after reading all resources:** keeps one complete traversal but lets an invalid unselected subtree block independent adoption. Excluding whole entries before descent provides isolation without another resource registry.

**Split packages or add a plugin registry:** adds installation and composition machinery to a single product. Ordinary imports and selected resource sets suffice.

## Consequences

A record group has one unambiguous primary and moves as a unit. Unselected attachments can carry stale translation metadata without acquiring synchronization duties; selected pairs still require complete files, current confirmation, language links and matching structure. Per-file seals and a trusted pre-change baseline protect frozen membership and content independently of active policy. Narrowing scope is a reviewed policy change, not proof of synchronization or permission to erase history.

## Testing

The [root validation instructions](../../../../CONTRIBUTING.md#checks-and-scope) own check selection; `pnpm run test:all` provides the complete software rehearsal, with generated results in ignored `.artifacts/acceptance.json` and per-check reports. The suite covers build, types, tools, documentation, workspace recovery, installed Notes lifecycle, all adoption scenarios and real-package installation. Focused real-CLI tests cover incomplete and stale pairs, switchers, structure, related archive dates, original-path selection, forged new seals, opaque attachments, late additions and frozen history. Resource tests use the real CLI to cover unselected reference and Skill directories, invalid entries at their roots and inside them, selected-resource rejection before writes, independent selection and missing selected inputs without fallback; lifecycle exercises retain inactive bytes and reject reentry drift before confirmation.

All original adoption/lifecycle identities remain required. Protected file hashes, original snapshot refs and an empty final worktree are checked against the recorded baseline. Software evidence does not establish translation quality, actual Agent reading, remote CI or untested platforms.
