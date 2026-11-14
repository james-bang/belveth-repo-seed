---
description: Explain an end-to-end sequence with a diagram, narrative and links to the participating code and concepts.
---

# Flow pages

Read the [Pack contract](../../.belveth/SCHEMA.md#public-contract-and-task-routes) and its project-root public contract before writing. Apply the Pack's [profile](../../.belveth/SCHEMA.md#audience-and-depth) and [source references](../../.belveth/SCHEMA.md#source-references-and-navigation); this document owns only flow-specific requirements.

## Content and review

Describe a key end-to-end sequence, such as a request lifecycle, build/deploy path or core interaction. State its trigger and steps, provide a Mermaid sequence or flow diagram, and explain the sequence in prose using actual source evidence. Link every module and concept the flow crosses; at `tour`, link module coverage in architecture pages when separate module pages do not exist.

At `tour`, cover only the selected top flows and omit failure-mode sections. At `exhaustive`, every flow requires a filled **Failure modes** section and more detailed diagrams. At `standard`, include a failure-mode section only when useful for the selected task; the template's heading does not make it mandatory.

Review that diagrams and narrative agree on ordering and participating components. Apply the Pack's [page review](../../.belveth/SCHEMA.md#page-review), reporting diagram rendering separately from source inspection.

## Template

Read the [directory description](frontmatter.yml) and [flow-page template](templates/flow-page.md), then follow the Pack's [template instantiation rules](../../.belveth/SCHEMA.md#organization). Remove the template's **Failure modes** heading when the chosen depth/task does not call for it.
