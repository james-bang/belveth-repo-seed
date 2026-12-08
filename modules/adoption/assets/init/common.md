# Shared initialization guidance

## Root entry introduction

```text root-introduction
Apply these methods within the host's existing policies and selected checks.
```

## Module group

```markdown enabled-modules
### Enabled modules
```

## Project directory

```text project-directory
Run subsequent commands from the project root: cd {{project}}
```

## Manual root integration

```text merge-root-entry
Review and merge the root instruction snippet into AGENTS.md, creating it if absent and preserving existing instructions. Verify that its links resolve and that your Agent reads the instructions.
```

## Automatic root integration

```text confirm-root-entry
Confirm that your Agent reads AGENTS.md and follows its selected methods within the host policies.
```

## Final checks

```text final-checks
Run {{command}} lint, review the adopted files and content evidence, then commit the host changes. Init delivers resources; checks do not establish factual accuracy, translation quality or Agent discovery.
```
