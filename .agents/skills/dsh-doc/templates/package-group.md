# Template: Capability family

Use for a map of related components, regardless of directory layout. Link direct children by responsibility; each child owns its detailed contract.

This is an optional writing skeleton, not a machine-checked package kind. Use the target format’s metadata if required; a description should say what the page covers and when to read it. Replace placeholders with verified project facts and retain only applicable sections. Use the [hierarchy rules](../references/structure-hierarchy.md#documentation-hierarchy); this navigation page has no runtime contract of its own.

## Suggested page

### Title and language links

Name the actual subject. A bilingual README uses `English | [中文](README.zh.md)` and `[English](README.md) | 中文` in its counterpart immediately below H1.

### Summary and contents

Write three to five sentences covering reader-visible capability, when to choose it, main cost, and the most important boundary. Add links to the actual sections. Honor the owning format’s size constraints; no product-specific Summary gate is assumed.

## Components

Explain the family’s purpose and composition relationships. List each direct component, what it lets a reader do, and a relative link to its owner. Do not repeat child configuration, APIs, or failure details.

## Further Exploration

Link useful adjacent owners, closest prerequisite first. Avoid repeating their rules.

## Dev Note

Keep active hypotheses or rough alternatives explicitly non-authoritative. Promote resolved facts and durable rationale to their owners, then remove resolved chatter. Use `None.` when empty.

## Verification

Execute each claimed operation against the current checkout; record unavailable prerequisites and the verification owner rather than assert an unobserved outcome. Run applicable behavior and documentation checks. Update both languages and re-record with `pnpm run verify-translation-pairing --write <pair>` only after semantic review. Templates do not prove the target project’s behavior.
