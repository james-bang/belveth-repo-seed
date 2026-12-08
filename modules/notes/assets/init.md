# Notes initialization

## Root instructions

```markdown
Before a non-trivial change, search `.agents/notes/` for relevant active decisions and read them. Follow [Notes rules](.agents/references/notes/README.md) for decision records. The host must state when decisions require a Note and retain trusted-baseline archive checks.
```

## Handoff task

```text
Declare the host decision-recording policy in AGENTS.md. Before Notes checks, establish a trusted Git commit; local read-only checks may use committed HEAD. CI and sealing require an explicit trusted pre-change baseline (--base <commit>). Apply the host policy when the work requires a Note.
```
