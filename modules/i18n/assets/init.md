# i18n initialization

## Root instructions

```markdown
- Follow [bilingual maintenance](.agents/references/i18n/maintenance.md) within the scope declared in `.agents/repo-seed-config.yml`.
- Review both language versions of a named pair before confirming it.
```

## Handoff steps

```text
Review the bilingual scope in {{configPath}} and adjust it to fit the project.
When adding i18n to an existing configuration, provide i18n.include, i18n.ignore, and i18n.excluded.
Try the maintenance workflow on one pair, then run {{command}} i18n check <pair>.
If the host adopts a translation prompt, also run {{command}} i18n check-prompt.
```
