---
description: Describe an architectural area's boundaries, components, diagrams and design decisions.
---

# Architecture pages

Read the [Pack contract](../../.belveth/SCHEMA.md#public-contract-and-task-routes) and its project-root public contract before writing. Apply the Pack's [profile](../../.belveth/SCHEMA.md#audience-and-depth) and [source references](../../.belveth/SCHEMA.md#source-references-and-navigation); this document owns only architecture-specific requirements.

## Content and review

Write one page per architectural area: system boundaries, layers, subsystems or cross-cutting concerns. Include a Mermaid system-context or component diagram, key components with verified source references, and the design decisions behind them. If the reason for a decision is unknown, state that gap rather than inventing rationale.

Cross-link the modules and flows each area touches and the concepts it uses. At `tour`, fold package/module responsibilities into these pages. At `standard` and `exhaustive`, link separate module pages; `exhaustive` adds denser diagrams without replacing module coverage with architecture prose.

Review diagram and prose agreement, component boundaries and source evidence. Apply the Pack's [page review](../../.belveth/SCHEMA.md#page-review), including the distinction between rendered diagrams and source inspection.

## Template

Read the [directory description](frontmatter.yml) and [architecture-page template](templates/architecture-page.md), then follow the Pack's [template instantiation rules](../../.belveth/SCHEMA.md#organization). Fill the diagram, components and supported decisions for the selected area.
