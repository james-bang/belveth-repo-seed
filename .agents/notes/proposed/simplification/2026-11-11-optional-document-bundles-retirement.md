# Agent Note: Optional document bundle retirement

Status: proposed

English | [中文](2026-11-11-optional-document-bundles-retirement.zh.md)

## Problem

Initialization excludes Reference, Guide, Testing and Postmortem, but their 51 rule/template files still ship. The acceptance matrix also treats those formats as adopted capabilities, tying shared documentation, i18n and Notes behavior to templates the package is retiring.

## Proposal

Retire the four bundles while keeping shared document rules, all Skills, i18n, Notes and Wiki. First decouple acceptance from specialized templates: host-owned report documents exercise business commands, bilingual scope, confirmation, recovery, real merges and exit/readoption. The retained matrix covers new and existing public, i18n, single-language Notes, bilingual Notes, full and empty-Notes hosts. Remove only retired format-generation and format-exit cases; keep effective failure controls, history and business checks.

The preparation changes only acceptance fixtures and their documentation. The four source trees, runtime exclusion and maintenance registry remain intact in this commit. Their atomic removal follows with package rejection checks, active links, host-protection instructions and the implemented decision. Existing host content and installed copies retain their ownership; no installer deletes host files.

The baseline is b3f2679. The complete pre-removal source remains at c4826e74ed0762c4bb8a3f0d870b3e596ff49d30. Existing source citations, attribution and frozen Notes retain their exact revisions and bytes. Earlier writing/composition/adoption decisions keep their independent rationale and receive partial-supersession links with actual resource retirement.

## Alternatives considered

**Move the bundles into another active tree:** keeps their maintenance cost and unclear support status.

**Remove shared writing methods:** discards rules still consumed by project docs, Notes and i18n.

**Keep old format cases after deletion:** requires missing templates and advertises unsupported formats. Git preserves former resources; host-owned samples preserve continuing checks.

## Acceptance criteria

Validate each named batch from its own staged tree, including the intermediate package that still contains the four bundles. Preparation must pass build, lint, tools, docs and new/existing public, i18n and full host scenarios. Final retirement must pass unfiltered complete acceptance, preserve all 12 retained adoption and 66 lifecycle identities, and reject the four directories in an actual tarball. Preserve licenses, frozen history and original snapshot refs. Routine evidence belongs in ignored package artifacts.

## Preparation evidence

The staged preparation tree passed lint, the tool build/tests and documentation checks. Six explicitly selected new/existing public, i18n and full hosts passed, exercising 26 lifecycle scenarios. The tool summary is 147 Node tests, 273 domain tests and no skips. All 51 optional source files remain in that intermediate tree. This filtered result does not establish the complete 12-host/66-lifecycle retirement matrix; full acceptance remains pending.

## Risks

Deleting templates before fixing consumers can break links or weaken independent checks. Reduced coverage must correspond to retired formats; document, pairing, Notes, recovery and business failures remain observable. Scripted validation does not prove Agent reading, semantic translation quality, remote CI or untested platforms.
