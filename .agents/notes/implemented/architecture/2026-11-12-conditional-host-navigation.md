---
type: Decision
title: "Conditional host guidance"
decision_status: implemented
---

English | [中文](2026-11-12-conditional-host-navigation.zh.md)

## Problem

A host can disable i18n while its shared methods and Notes guidance still link to i18n references inside the installed package. Ordinary link checks follow those targets and anchors, so an unselected reference can still break host lint even though resource traversal and capability checks are independent.

## Decision

Shared source guidance uses standalone, unindented `<!-- repo-seed:if notes -->` or `<!-- repo-seed:if i18n -->` comments closed by `<!-- repo-seed:endif -->`. Sections are self-contained and cannot nest. Adoption selects their contents from the host's declared checks before adapting links and pairing records. Disabled sections disappear; enabled markers disappear while their Markdown remains. Code examples stay literal.

A visible link into an unselected Notes/i18n reference or dedicated Skill fails delivery before host writes. It must belong to a conditional instruction section. Common source and package links retain their existing adaptation. Ordinary document checks validate every retained link and anchor; no path exemption or new checker option is introduced. Selected runtime inputs still fail when missing.

The package keeps one editable resource source. Existing adopted files and host customizations remain preserved by init; changing selection requires reviewed refresh of the affected guidance. This projection operates on package materials, not host documents, actual Notes or frozen archives. Application-level bilingual archive preparation remains unchanged.

This decision partially supersedes the [independence decision](2026-11-12-notes-i18n-independence.md): unselected capability navigation is projected out rather than redirected into the complete installed package. Its record grouping, pairing ownership, isolated resource traversal, exit/reentry, equal-language authority and trusted frozen-history guarantees remain binding.

## Alternatives considered

**Keep installed-package navigation:** retains optional reference access without creating resource variants, but gives host link checks a dependency on unselected package documents.

**Exempt package paths from link checks:** hides invalid required links and anchors alongside optional references.

**Flatten links into text or delete every linked instruction:** loses navigation ownership or active maintenance requirements. Conditional sections preserve each instruction as a complete proposition when it applies.

**Maintain separate copies for each capability combination:** duplicates methods and translation records. One source with bounded conditional sections provides the required projections.

## Consequences

Authors keep conditional prose and reference-style definitions together. Malformed markers and ungated cross-capability links fail before publication into the host. Enabling a capability retains its instructions and ordinary checks; disabling it does not create new references to its package material. Copied guidance is a reviewed projection, so selection changes require reviewing existing copies rather than expecting init to overwrite them.

## Testing

The root validation instructions own check selection. Real-CLI fixtures cover docs-only, Notes-only, i18n-only and combined adoption after removing every unselected reference and dedicated Skill directory from the package copy; init and lint must pass. Negative controls require ordinary broken host links and missing selected references to fail. Focused material tests cover active reference-style links and suffixes, literal fenced markers, malformed conditions and ungated links. Existing archive and pairing tests cover the retained application composition. Protected history, notices, runtime examples, golden files and original snapshot refs remain unchanged. Software checks do not establish Agent reading or translation quality.
