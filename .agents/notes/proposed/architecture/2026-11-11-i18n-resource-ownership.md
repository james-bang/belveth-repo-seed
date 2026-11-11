# Agent Note: i18n resource ownership

Status: proposed

English | [中文](2026-11-11-i18n-resource-ownership.zh.md)

## Problem

Host docs/i18n mixes reusable material and project documentation. The template has actual Agent-reference, programmatic checker and historical translation consumers; classifying it only as a machine default hides those uses. Separate hidden defaults would let Agents and tools read different files, while placing shared rules inside a manual-only Skill would obscure routine access.

## Proposal

The [review design](../../../../docs/designs/2026-11-11-i18n-resource-ownership.md) moves all nine materials to assets/.agents/references/i18n and delivers them at the same host-relative location. The README triplet becomes maintenance; terminology, translation-prompt and style-samples remain single-file formats. No Markdown input moves into src and no separate assets/i18n default tree is created.

Each Skill receives an explicit task-based reading contract. Ordinary bilingual documentation reads maintenance/rules and selected terminology, with style samples when needed. An explicitly invoked whole-document translation reads the selected template as reference as well; briefed updates prioritize their inline working set. Prose, trimming, review, simplification, Notes and pre-push methods read only their applicable material. Manual-only flags and local OpenAI protection remain intact, and no new Skill or model service is introduced.

Agents and tools use identical host-selected inputs. Without an override they read the delivered .agents/references/i18n files; existing terminology and optional prompt fields select exact host files. Invalid/missing selected inputs fail without hidden package/legacy fallback. brief reads terminology only; check-prompt reads both; pure rendering APIs retain caller-provided text. Keep default golden bytes, existing fixed checker examples, full-file Git blob SHA-1 records, snapshots, recovery and merge behavior.

Selectively adopt generic English UI sentence case and same-change upgrade instructions from upstream fcc0ad46. Preserve existing Notes policy and defer section-hash migration and implemented-mechanical-Note deletion; do not import DSH persistence/release requirements. Source attribution is recorded with actual adoption. Migration preserves host customizations and unrelated content/configuration, fixes active links and adapted sidecars, and removes only accounted-for old delivery files. Shared references survive i18n exit.

The generic UI casing and same-change migration methods are implemented, adapted from upstream fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159, specifically dsh-prose-standard and dsh-create-upgrade-guide. The adaptation omits DSH UI APIs, verification commands, fixed guide kinds and version directories. Input selection is implemented: Agents and tools share configured terminology/template paths, invalid configuration fails at the command boundary, and brief never reads template bodies. All nine materials now live in shared references and the same selected host files serve Agents and tools; old-version/custom-input migration is verified, with final acceptance still pending.

The existing [MIT source notice](../../../../packages/repo-seed/licenses/DSH-NOTICE.txt) is retained. Validation: pnpm run test:docs passed with 63 pairs and 250 files, including prompt conformance and delivered-resource checks; scoped diff checks passed.

Migration evidence includes a real old-tarball upgrade: explicit legacy bindings and relocated custom inputs produce byte-identical request/response snapshots, while missing shared defaults fail instead of probing old files. Host comments, unrelated legacy documents, license/notice fixtures, pairing records, nonempty snapshot refs and Git configuration survive; an unreviewed pair remains out of sync. Persistent CLI regressions also cover explicit legacy selection and init/custom relocation. These artifacts include the preserved uncommitted optional-document retirement, so a commit OID alone does not identify their bytes.

## Alternatives considered

**Keep docs/i18n:** smallest move but keeps framework material mixed into business docs. **Place shared references under dsh-doc or dsh-translate-docs:** ties ownership to one consumer or adds a manual-only loading ambiguity. **Keep template/terms only in src or a package-only asset directory:** adds package-path discovery and potential version differences for existing Agent readers. **Duplicate runtime and Agent copies:** creates competing defaults. A single delivered shared directory matches the actual consumers.

**Add a daily i18n Skill, resource-export command, implicit legacy probing or automatic model pipeline:** none is needed for shared-file access. Keep existing commands and explicit paths; the optional prompt field preserves current customization rather than hiding migration.

## Acceptance criteria

Run the authorized batches 0–5 with PDCA, independent Fresh Review and scoped commits. Verify declared per-Skill links/reading conditions, invocation flags, default/custom input agreement, relevant failure cases, unchanged default snapshots, real tarball delivery and monolingual scope. Preserve all current adoption/lifecycle identities, host customization, Git objects/refs/registration, attribution and sealed history; finish with unfiltered test:all. Link/metadata checks do not prove real-Agent obedience or semantic quality.

This revision updates only the design/proposal/navigation triplets and retains proposed status. The [foundation boundary decision](../../implemented/architecture/2026-11-11-foundation-domain-boundaries.md), [document foundation decision](../../implemented/architecture/2026-11-11-document-foundation-refactor.md), the independently preserved uncommitted optional-document retirement and [Notes/i18n independence](../../implemented/process/2026-09-22-notes-i18n-decoupling.md) retain independent rationale. Determine partial supersession only after implementation; this proposal archives no records.

## Risks

A valid source link may break after installation. Broad README/include patterns can accidentally make hosts maintain supplied translations. Overwriting adopted copies can erase customization; different Agent/tool selection can change terminology silently. Editing the machine fence while moving a Markdown reference changes behavior. Preserve actual consumers and protocol evidence, and validate packaging/scopes without modifying frozen bodies or outbound links.
