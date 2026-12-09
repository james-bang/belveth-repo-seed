---
description: "Find retained engineering acceptance evidence and understand its scope and preservation rules."
---

# Engineering acceptance records

English | [中文](README.zh.md)

## Summary

Find the commands, outcomes and verification limits retained for selected BelVeth engineering changes. Current explanations belong in [project documentation](../README.md), decision rationale in [Agent Notes](../../.agents/notes/), and source-import history is read through the [source-import entrance](source-import/README.md).

## Table of Contents

- [Find a record](#records)
- [Retention and format](#format)

<a id="records"></a>

## Find a record

Each topic keeps its report beside the evidence needed to assess that report.

| Topic | Record |
|---|---|
| Local validation artifacts | [Acceptance](local-validation/acceptance.md) |
| Migration navigation and engineering evidence ownership | [Acceptance](migration-navigation/acceptance.md) |
| Working-tree migration evidence retirement | [Acceptance](migration-retirement/acceptance.md) |
| Source-import documentation ownership | [Acceptance](source-import/acceptance.md) |
| CLI test-source and delivery boundaries | [Acceptance](test-source-layout/acceptance.md) |
| Collaboration entry and configuration ownership | [Acceptance](agent-config-layout/acceptance.md) |
| Task-oriented adoption and copy upgrades | [Acceptance](user-journey/acceptance.md) |
| Preserved first root instruction integration | [Acceptance](root-agent-entry/acceptance.md) |
| Module integration, host upgrades and distribution variants | [Acceptance](module-protocol/acceptance.md) |

<a id="format"></a>

## Retention and format

This public edition uses a project identity in Git and removes personal contact details, local machine paths and account metadata from the retained evidence. Historical measurements and file digests describe the original runs. To check the files in this edition, run the [repository checks](../../CONTRIBUTING.md#checks-and-scope).

Retain formal evidence under `records/<topic>/` when a milestone needs a lasting account of its acceptance, compatibility or preservation guarantees. Routine run outputs stay in ignored .artifacts directories. Select raw evidence that substantiates the report's claims, and preserve its original output and revision identity. Further runs use distinct date or version names instead of overwriting retained evidence.

Each report states the date, exact source baseline, change scope and observable success criteria. Its PDCA account records the actual changes, commands and exit results, independent review findings and their resolution. Distinguish passed, failed and untested checks; name coverage gaps and the effect of preexisting work. Preservation claims identify what was compared and the comparison result. Link raw evidence when readers need it to assess a conclusion.

Reports and navigation follow the repository's bilingual scope; raw JSON, logs and snapshots retain their machine format. Validate documents through the [repository checks](../../CONTRIBUTING.md#checks-and-scope). Existing migration evidence is read through its [pinned Git archive](source-import/README.md#archive), preserving original paths and revision identity.

## Dev Note

None.
