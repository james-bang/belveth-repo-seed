# AGENTS.md — Implemented Agent Notes

These Agent Notes describe shipped decisions. Follow the [root instructions](../../../AGENTS.md), [documentation standard](../../../packages/repo-seed/assets/foundation/references/documentation-standard.md), and [Agent Note format](../README.md#the-file-format); `verify-agent-note-format` gates the lifecycle-specific structure.

## Keep an implemented Agent Note current with what actually shipped

Keep paths, symbols, defaults, and mechanisms current in the same change that alters them. Rewrite stale facts in place; do not append change history.

When a shipped note is unlikely to guide future work, archive its English file or complete bilingual triplet through [`dsh-archive-agent-notes`](../../skills/dsh-archive-agent-notes/SKILL.md) instead of continuing to maintain it.

### This is not a license to rewrite the *decision*

Update factual realization in place, including after new-note creation stops. Record a reversal of the decision or its rationale in the owner selected by the project entry and cross-link it with the old Note; while new Notes are enabled, create a new Agent Note. A fully superseded old note may be deleted only through the consolidation rule in the [Agent Note rules](../README.md). An external record owner does not qualify for that deletion; apply the [stop-creation rules](../README.md#stop-creating-notes).
