# Template: Configured component

Use for a component with a verified setup or loading mechanism. Read its manifest, entry, loader, and consumer before writing setup guidance.

For pages enrolled in the [package README format](../SKILL.md#kind-system-and-templates), set `kind: package-reference` and supply a nonempty description. Other pages follow their host format; a description should say what the page covers and when to read it. Replace placeholders with verified project facts and retain only applicable sections. Follow the [consumer review](../references/review.md#package-readme-review).

## Suggested page

### Title

Name the actual subject. Follow the project-selected format for any additional title metadata or navigation.

## Summary

Write three to five sentences covering reader-visible capability, when to choose it, main cost, and the most important boundary. Keep the English Summary within 100 words on enrolled pages.

## Table of Contents

Link to the actual sections.

## Use the component

Explain when to choose or avoid it and the smallest verified configuration. State required fields, observed defaults, effects, likely errors, and recovery. Link an exhaustive configuration owner if one exists rather than duplicating its catalog. Installing a dependency is not evidence that the component has loaded.

## Understand the implementation

Explain the overall design, ownership, lifecycle, and dataflow needed by maintainers. Keep heavy detail in a fold with its heading visible, and link source for exact implementation. Do not reproduce API catalogs or declaration comments.

## Limits and consumer-visible effects

State current limitations, security and performance constraints, persistent-data consequences, and non-obvious maintainer traps where applicable. Explain text or behavior exposed to users or automated consumers only when the component actually owns it; quote stable owned text and link generated or other-component content. A component with no such effect must not invent one. Durable gaps belong here; ordinary cleanup inventories do not.

## Further Exploration

Link useful adjacent owners, closest prerequisite first. Avoid repeating their rules.

## Dev Note

Keep active hypotheses or rough alternatives explicitly non-authoritative. Promote resolved facts and durable rationale to their owners, then remove resolved chatter. Use `None.` when empty.

## Verification

Execute each claimed operation against the current checkout; record unavailable prerequisites and the verification owner rather than assert an unobserved outcome. Resolve applicable behavior and documentation checks from the project entry, run them, and review the complete text against its factual owners. Templates do not prove the target project’s behavior.
