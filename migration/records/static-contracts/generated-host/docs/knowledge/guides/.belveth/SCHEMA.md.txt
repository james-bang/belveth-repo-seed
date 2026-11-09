---
description: Help a reader complete a codebase task with verified steps, relevant source and gotchas.
---

# Guide pages

Read the [Pack contract](../../.belveth/SCHEMA.md#public-contract-and-task-routes) and its project-root public contract before writing. Apply the Pack's [profile](../../.belveth/SCHEMA.md#audience-and-depth) and [source references](../../.belveth/SCHEMA.md#source-references-and-navigation); this document owns only guide-specific requirements.

## Content and review

Write task-oriented “how or where do I change X” walkthroughs with a goal, ordered steps, relevant code and gotchas. Link the modules and flows each guide touches and any necessary concepts. Give readers the prerequisites and observable outcome needed to complete the task.

At `standard`, cover useful common tasks from the approved page list. At `exhaustive`, provide richer task coverage. Do not generate guides at `tour`; existing guides outside a refresh's scope remain untouched.

Review steps against actual source and verify claimed operations with the available tools. State what was executed and what remains unverified; static source inspection is not operation success. Apply the Pack's [page review](../../.belveth/SCHEMA.md#page-review).

## Template

Read the [directory description](frontmatter.yml) and [guide-page template](templates/guide-page.md), then follow the Pack's [template instantiation rules](../../.belveth/SCHEMA.md#organization). Fill the steps, relevant code and applicable gotchas for the selected task.
