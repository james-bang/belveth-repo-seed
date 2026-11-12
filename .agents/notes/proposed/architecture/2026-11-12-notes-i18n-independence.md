# Agent Note: Independent Notes and bilingual maintenance

Status: proposed

English | [中文](2026-11-12-notes-i18n-independence.zh.md)

## Problem

Notes can run without i18n but still interprets translation filenames and consistency records. Resource delivery copies every capability, and exit rules require removing translations before i18n can leave. Independent selection does not yet provide independent formats, resource adoption or lifecycle policy.

## Proposal

Notes owns a dated primary record and same-name attachments, lifecycle metadata and SHA-256 sealing against a trusted baseline. It does not interpret languages, pairing records or language links. i18n owns those formats. The CLI matches each pending archive against its original implemented-record path, then combines pairing validation with Notes metadata checks before sealing; archived-target ignores must not bypass this preparation; existing frozen bytes and manifest version stay unchanged. A sealed record cannot acquire attachments later.

Host checks and i18n path scope select composition. Resource adoption copies only selected capabilities plus shared foundation. Unselected reference navigation may target the complete installed package; selected runtime inputs never fall back to package defaults. Generic i18n defaults cover README/docs, while the current repository keeps its explicit Notes bilingual scope.

The [earlier decoupling decision](../../implemented/process/2026-09-22-notes-i18n-decoupling.md) retains its single-language adoption, equal authority during selected bilingual maintenance, trusted history and review rationale. This proposal replaces its triplet interpretation and mandatory English-only conversion on exit. Retained inactive attachments carry no synchronization promise; re-entry requires review against confirmed history. Neither frozen artifacts nor existing refs are rewritten.

## Alternatives considered

**Keep triplet parsing in Notes:** leaves translation policy in a domain that must operate without it.

**Remove pairing checks without composing archive preparation:** loses validation of selected bilingual archives. The CLI preserves those checks through the owning capabilities.

**Split packages or add a plugin registry:** adds installation and composition machinery to a single product. Ordinary imports and selected resource sets suffice.

## Acceptance criteria

Five scoped PDCA/review/commit batches cover baseline, atomic record/archive changes, selected resource delivery, lifecycle rules and complete acceptance. Preserve all original adoption/lifecycle identities, frozen paths/hashes, source notices, runtime examples, golden output and snapshot refs. Verify independent Notes/i18n, paired and unpaired attachments, scope-aware sealing, late-attachment rejection, selected-input failures, resource closure, re-entry drift and ordinary-clone recovery. Existing guard tests move to the appropriate owner instead of disappearing.

## Risks

Generic filenames require an unambiguous primary record; audit active and sealed names before changing discovery. Mutable pairing validation must apply only to new archive candidates, never frozen history. Optional reference routing must not become a runtime-input fallback. Withdrawal permits retaining attachments but does not claim they remain synchronized. Local checks do not establish translation quality, real Agent behavior, remote CI or untested platforms.
