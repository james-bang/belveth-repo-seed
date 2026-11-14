---
description: Describe a package or module's responsibilities, interfaces, source files, dependencies and flows.
---

# Module pages

Read the [Pack contract](../../.belveth/SCHEMA.md#public-contract-and-task-routes) and its project-root public contract before writing. Apply the Pack's [profile](../../.belveth/SCHEMA.md#audience-and-depth) and [source references](../../.belveth/SCHEMA.md#source-references-and-navigation); this document owns only module-specific requirements.

## Content and review

At `standard`, write one page per package/module in scope. At `exhaustive`, also cover the approved sub-modules. Skip separate module pages at `tour`, where module responsibilities belong in architecture pages.

Explain purpose, responsibilities, public API or entry points, key source files, dependencies and participating flows. Link key files with the source-reference convention and cross-link relevant concepts and flows. Base interface and dependency claims on the source actually read.

Review whether readers can find the module's entry points, distinguish its responsibilities and follow its dependencies and flows. Apply the Pack's [page review](../../.belveth/SCHEMA.md#page-review).

## Template

Read the [directory description](frontmatter.yml) and [module-page template](templates/module-page.md), then follow the Pack's [template instantiation rules](../../.belveth/SCHEMA.md#organization). Fill the responsibilities, interfaces, key files and dependencies for the selected module.
