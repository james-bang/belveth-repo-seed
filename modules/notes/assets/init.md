# Notes initialization

## Root instructions

```markdown
- Before a non-trivial change, search `.agents/notes/` for relevant active decisions and read them.
- Use the [default Notes writing rules](.agents/references/notes/README.md#when-to-write-one) to decide whether to add or update a Note.
- Before sealing, follow the [archive procedure](.agents/references/notes/archiving.md) and use a trusted pre-change Git baseline.
```

## Handoff steps

```text
Establish a trusted Git commit before running Notes checks.
Use committed HEAD for local read-only checks. Use an explicit trusted pre-change commit for CI and sealing.
```
