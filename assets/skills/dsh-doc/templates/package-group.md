# Template: Capability family

Use for a map of related components, regardless of directory layout. Link direct children by responsibility; each child owns its detailed contract.

For pages enrolled in the [package README format](../SKILL.md#kind-system-and-templates), set `kind: package-group` and supply a nonempty description. Other pages follow their host format; a description should say what the page covers and when to read it. Replace placeholders with verified project facts and retain only applicable sections. Use the [hierarchy rules](../references/structure-hierarchy.md#documentation-hierarchy); this navigation page has no runtime contract of its own.

## Suggested page

### Title

Name the actual subject. Follow the project-selected format for any additional title metadata or navigation.

## Summary

Write three to five sentences covering reader-visible capability, when to choose it, main cost, and the most important boundary. Keep the English Summary within 100 words on enrolled pages.

## Table of Contents

Link to the actual sections.

## Components

Explain the family’s purpose and composition relationships. List each direct component, what it lets a reader do, and a relative link to its owner. Do not repeat child configuration, APIs, or failure details.

## Further Exploration

Link useful adjacent owners, closest prerequisite first. Avoid repeating their rules.

## Dev Note

Keep active hypotheses or rough alternatives explicitly non-authoritative. Promote resolved facts and durable rationale to their owners, then remove resolved chatter. Use `None.` when empty.

## Verification

Execute each claimed operation against the current checkout; record unavailable prerequisites and the verification owner rather than assert an unobserved outcome. Resolve applicable behavior and documentation checks from the project entry, run them, and review the complete text against its factual owners. Templates do not prove the target project’s behavior.
