---
description: Connect codebase Wiki reading and maintenance to the host root AGENTS.md.
---

# Codebase Wiki entrance snippet

## Root integration

Init appends the Markdown entry below inside its bounded root AGENTS.md block, preserving existing instructions. Matching entries remain unchanged; different or ambiguous entries require review. Use init --no-agent-entry for resource-only delivery, then merge only this Markdown block manually. The example uses `content.dir: wiki`. Replace the overview link's `wiki/` prefix with the actual project-relative content directory from the project's `.agents/repo-seed-config.yml`; for `docs/knowledge`, use `docs/knowledge/`.

Resolve the merged links from the host root AGENTS.md, not from this snippet file. Verify that they open the configured OVERVIEW and Pack contract. The public contract remains at project `.agents/references/okf.md`, independently of content nesting; follow the [Pack contract](SCHEMA.md#public-contract-and-task-routes) to read it for maintenance.

Init delivers this guide and only performs first root integration; it does not replace an existing snippet. Ordinary knowledge lookup does not require reading this integration guide.

## Entrance text

```markdown
Read project knowledge from [Wiki overview](wiki/OVERVIEW.md); follow only relevant pages and check source when needed.

To create or maintain knowledge, first read [Wiki contract](.agents/references/wiki/SCHEMA.md), then follow its routes to the shared contract, applicable procedure and directory contract.
```

## Other declared checks

Read `checks` in the host configuration before adopting additional entry text. For `docs`, link root AGENTS.md to the shared `.agents/references/documentation-standard.md` and bind `repo-seed lint`. For `notes`, link `.agents/references/notes/README.md`, state the host decision-recording policy and retain trusted-baseline archive checks. For `i18n`, link `.agents/references/i18n/maintenance.md`, declare the bilingual scope and bind `repo-seed i18n check-prompt` when adopting its prompt. Confirm only reviewed pairs. Add only routes for selected, delivered resources; a Wiki-only configuration does not require the other trees.
