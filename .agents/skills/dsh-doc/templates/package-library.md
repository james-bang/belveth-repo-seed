# Template: Library

Use only when the real entry point is a callable library. Verify imports, declarations, and consumer calls; do not infer a library from its name or directory.

This is an optional writing skeleton, not a machine-checked package kind. Use the target format’s metadata if required; a description should say what the page covers and when to read it. Replace placeholders with verified project facts and retain only applicable sections. Follow the [consumer review](../references/review.md#package-readme-review).

## Suggested page

### Title and language links

Name the actual subject. A bilingual README uses `English | [中文](README.zh.md)` and `[English](README.md) | 中文` in its counterpart immediately below H1.

### Summary and contents

Write three to five sentences covering reader-visible capability, when to choose it, main cost, and the most important boundary. Add links to the actual sections. Honor the owning format’s size constraints; no product-specific Summary gate is assumed.

## Use the library

Name the callers and selection criteria. Show the smallest verified import and call in the project’s actual language. Explain return distinctions, errors, side effects, ownership, timing, cancellation, and persistence when applicable. Link the declaration owner for exhaustive API detail. Do not invent plugin mounting or configuration-layer activation for a plain dependency.

## Understand the implementation

Explain the overall design, ownership, lifecycle, and dataflow needed by maintainers. Keep heavy detail in a fold with its heading visible, and link source for exact implementation. Do not reproduce API catalogs or declaration comments.

## Limits and consumer-visible effects

State current limitations, security and performance constraints, persistent-data consequences, and non-obvious maintainer traps where applicable. Explain text or behavior exposed to users or automated consumers only when the component actually owns it; quote stable owned text and link generated or other-component content. A component with no such effect must not invent one. Durable gaps belong here; ordinary cleanup inventories do not.

## Further Exploration

Link useful adjacent owners, closest prerequisite first. Avoid repeating their rules.

## Dev Note

Keep active hypotheses or rough alternatives explicitly non-authoritative. Promote resolved facts and durable rationale to their owners, then remove resolved chatter. Use `None.` when empty.

## Verification

Execute each claimed operation against the current checkout; record unavailable prerequisites and the verification owner rather than assert an unobserved outcome. Run applicable behavior and documentation checks. Update both languages and re-record with `pnpm run verify-translation-pairing --write <pair>` only after semantic review. Templates do not prove the target project’s behavior.
