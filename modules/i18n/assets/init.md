# i18n initialization

## Root instructions

```markdown
- Follow [bilingual maintenance](.agents/references/i18n/maintenance.md) within the scope declared in `.agents/repo-seed-config.yml`.
- Review both language versions of a named pair before confirming it.
- Before freezing records, apply the [original-path pairing procedure](.agents/references/i18n/maintenance.md#freezing-pairs).
```

## Handoff task

```text
Review and declare the bilingual scope in {{configPath}}: {{scope|"i18n section required"}}. Preserve intentionally monolingual content outside it. Read the maintenance contract and selected terminology, update and review counterparts, then confirm named pairs with {{command}} i18n confirm <pair>. Run {{command}} i18n check <pair>; when adopting prompts, also run {{command}} i18n check-prompt. The extended translation Skill requires explicit user invocation.
```
