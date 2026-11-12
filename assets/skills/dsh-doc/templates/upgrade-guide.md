# Upgrade guide

Use for a shipped change that requires a consumer to act. Enroll the English file in `docs.upgradeGuides` when the host adopts this format. Keep the host’s release directory. The English file has a 500-word limit including metadata. Keep code or commands in the language the consumer actually runs.

```markdown
---
kind: upgrade-guide
description: "Which public behavior changes and who must migrate."
---

# Name the affected command or interface

## Change

Identify the affected users and versions. Explain the observable behavior before and after the upgrade.

## Migration

1. Give the ordered changes to the caller, configuration or data.
2. Run the migrated operation and describe the observable success condition.
```

When both languages are in scope, use the host’s language switchers and the Chinese headings 变更 and 迁移. A passing format check still requires testing the migration on the supported starting version.
