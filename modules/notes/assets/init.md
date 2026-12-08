# Notes initialization

## Root instructions

```markdown
- Before a non-trivial change, search `.agents/notes/` for relevant active decisions and read them.
- Use the [default Notes writing rules](.agents/references/notes/README.md#when-to-write-one) to decide whether to add or update a Note.
- Before sealing, follow the [archive procedure](.agents/references/notes/archiving.md) and use a trusted pre-change Git baseline.
```

## Handoff task

```text
Before Notes checks, establish a trusted Git commit. Local read-only checks may use committed HEAD. CI and sealing require an explicit trusted pre-change baseline.
```
