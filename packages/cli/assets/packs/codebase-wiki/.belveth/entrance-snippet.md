---
description: Connect codebase Wiki reading and maintenance to the host root AGENTS.md.
---

# Codebase Wiki entrance snippet

## Manual integration

After seeding, merge only the Markdown block below into the host root AGENTS.md, preserving existing instructions. The example uses `content.dir: wiki`. Keep the .agents/README.md route at the project root. Replace both `wiki/` link prefixes with the actual project-relative content directory from the project's `.agents/config/config.yml`; for `docs/knowledge`, use `docs/knowledge/`.

Resolve the merged links from the host root AGENTS.md, not from this snippet file. Verify that they open the configured OVERVIEW and Pack contract. The public contract remains at project `.agents/config/SCHEMA.md`, independently of content nesting; follow the [Pack contract](SCHEMA.md#public-contract-and-task-routes) to read it for maintenance.

Seed delivers this file without merging root instructions or updating an existing snippet. Ordinary knowledge lookup does not require reading this integration guide.

## Entrance text

```markdown
Use [project collaboration](.agents/README.md) to find task methods and settings.
Read project knowledge from [Wiki overview](wiki/OVERVIEW.md); follow only relevant pages and check source when needed.
To create or maintain knowledge, first read [Wiki contract](wiki/.belveth/SCHEMA.md), then follow its routes to the shared contract, applicable procedure and directory contract.
```

## Other declared checks

Read `checks` in the host configuration before adopting additional entry text. For `docs`, link root AGENTS.md to host `docs/AGENTS.md` and bind `bv lint`. For `notes`, link `.agents/notes/README.md`, state the host decision-recording policy and retain trusted-baseline archive checks. For `i18n`, link `docs/i18n/README.md`, declare the bilingual scope and bind `bv i18n check-prompt` when adopting its prompt. Confirm only reviewed pairs. Add only routes for selected, delivered resources; a Wiki-only configuration does not require the other trees.
