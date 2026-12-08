# Notes initialization

## Root instructions

```markdown
- Before a non-trivial change, search `.agents/notes/` for relevant active decisions and read them.
- For decision records, follow the [Notes rules](.agents/references/notes/README.md).
- **Host policy**
  - State when a decision requires a Note.
  - Keep archive checks tied to a trusted baseline.
```

## Handoff task

```text
Declare the host decision-recording policy in AGENTS.md. Before Notes checks, establish a trusted Git commit; local read-only checks may use committed HEAD. CI and sealing require an explicit trusted pre-change baseline (--base <commit>). Apply the host policy when the work requires a Note.
```
