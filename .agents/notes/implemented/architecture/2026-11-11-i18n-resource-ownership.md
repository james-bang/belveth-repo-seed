---
type: Decision
title: "i18n resource ownership"
decision_status: implemented
---

English | [中文](2026-11-11-i18n-resource-ownership.zh.md)

## Problem

Reusable i18n material mixed into host docs obscures ownership. The template has Agent-reference, checker and historical translation consumers. Separate package defaults could make Agents and tools read different inputs; putting shared rules inside a manual-only Skill would obscure routine access.

## Decision

The [project architecture](../../../../docs/architecture.md) gives all nine materials one source home at modules/i18n/assets/references/i18n and delivers them at .agents/references/i18n. The README triplet is named maintenance; terminology, translation-prompt and style-samples retain their single-file formats. The i18n module owns executable behavior and fixed checker examples. Host configuration selects terminology and an optional prompt by exact project-relative path, defaulting to the delivered shared files. Missing or invalid inputs fail without package or legacy probing. brief reads only terminology; check-prompt reads both; pure renderers accept caller text.

Each existing Skill declares task-based reading. Routine bilingual documentation reads maintenance, rules and selected terminology, with style samples as needed. Explicit whole-document translation also reads the selected template; briefed updates prioritize their inline working set. Other Skills read applicable references without implicitly invoking translation. Both invocation flags and local OpenAI protection remain. No new Skill, model service, resource registry or package-only input tree is needed.

init supplies shared references without adding them to a host's content pairing scope or overwriting existing files/configuration. Ordinary docs/link checks include them. This repository pairs the physical maintenance/rule source triplets once; root aliases read the same files and the three single-file formats remain excluded. Shared references survive i18n exit. Migration instructions preserve customized inputs through explicit fields, account for old delivery files individually and retain unrelated content, comments, records, Git registration and recovery refs.

Generic English UI sentence case and same-change migration guidance are adapted from seed-write-prose and dsh-create-upgrade-guide at upstream fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159. The existing [MIT source notice](../../../../NOTICE) remains unchanged. DSH UI APIs, fixed guide/version trees, persistence/release requirements, section hashes and implemented-Note deletion policy are not adopted.

The [shared Skill alignment](2026-11-12-shared-skill-parity.md) adds opt-in format checks for upgrade guides at host-owned paths and preserves the confirmation, retention and freeze decisions above.

The [shared-ownership decision](2026-11-12-shared-assets-ownership.md) owns this repository's physical shared sources, Notes guidance separation and confined read-only aliases. Other hosts retain their own adopted files and configuration; the independent contracts in this record remain active.

## Alternatives considered

**Keep docs/i18n:** minimizes moves but mixes framework references into business docs. **Own shared material under seed-maintain-docs or seed-translate-docs:** binds it to one consumer or a manual loading boundary. **Keep inputs only in src or package assets:** makes Agents locate another installed version. **Duplicate runtime and Agent defaults:** allows competing bytes. One delivered reference home serves the actual consumers.

**Add a daily i18n Skill, implicit legacy fallback or automatic model pipeline:** shared access needs none of these. Explicit fields preserve customization while making missing migration visible.

## Consequences

Hosts receive nine shared files and review their adopted copies during upgrades. Default template rendering and recorded response bytes, full-file Git blob SHA-1 records, snapshots, recovery and merge semantics remain unchanged. Configured custom inputs replace defaults completely; old paths remain usable only when explicitly selected.

The [foundation decision](2026-11-11-document-foundation-refactor.md) and [domain boundary decision](2026-11-11-foundation-domain-boundaries.md) retain their configuration, dependency and delivery guarantees; this decision refines material placement and input selection. It partially supersedes the input/default-path clauses of [project documentation ownership](../process/2026-11-09-project-documentation-ownership.md), whose project-versus-delivery rationale remains active. [Notes/i18n independence](../process/2026-09-22-notes-i18n-decoupling.md) retains language transitions and frozen protection. The independently preserved optional-document retirement retains its own scope. No older Note is fully superseded, archived, deleted or rejected; these decisions remain active for their distinct rationale.

## Testing

Implementation followed batches 0–5 with scoped checks, independent Fresh Review and commits. Unfiltered pnpm run test:all passed all eight checks: build, documentation, lint, tools, workspace, Notes, adoption and packaging. The baseline retains original dirty bytes/index, protected files, snapshot refs and the real old package. The old tarball SHA256 is a53af049171a8e1fedae94e05ccbedb80940c57aa65dd3c1d6b0f76ea6966564. The migrated tarball SHA256 is 63911489d337ca6dcdda531dbad4663764d4873e166c997a883677aaa064a901. These packages include the separately preserved uncommitted optional-document retirement; commit OIDs alone do not identify their bytes.

The real old-package upgrade preserves byte-identical custom request/response snapshots through explicit old bindings and relocated inputs. Missing new defaults fail, and an unreviewed pair still fails. Host comments, unrelated old documents, license/notice fixtures, pairing records, nonempty snapshot refs and Git configuration survive. Persistent CLI regressions cover legacy selection and init/custom relocation. Focused checks passed with 147 Node tests, 273 domain tests, no skips, and documentation at 65 pairs / 259 files. Adoption and lifecycle coverage retains all 12 and 66 baseline identities.

Selected historical evidence is retained in the engineering record (`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/local-validation/acceptance.md'`, fragment `#history`). Static links and invocation metadata establish declared reading paths, not real-Agent obedience or translation quality. No real-Agent/model request, remote CI or publication was performed.
