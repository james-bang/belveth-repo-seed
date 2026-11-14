---
description: Map source changes to affected Wiki pages and update their evidence, navigation and freshness marker.
---

# Refresh a Codebase Wiki

## Starting conditions

Read the [Pack contract](SCHEMA.md#public-contract-and-task-routes) and locate its public contract. Use native files, Git and the CLI; no project server is required. Read [OVERVIEW](../OVERVIEW.md) for `source_commit` and `profile`, reusing the recorded profile unless the user explicitly changes audience or depth. An empty marker or seeded stub selects [generation](generate.md).

Confirm the Pack resources required for the affected directories are present. If the Pack is missing, report it and have `repo-seed init --pack codebase-wiki` run from the project root within existing authorization before restarting; do not build substitute folders. If files or the CLI are unavailable, preserve completed pages, report the missing prerequisite and stop before dependent work. If the user aborts, preserve completed work and the prior freshness marker. Empty or unreadable source cannot support a refresh.

## Procedure

1. In the actual source repository, resolve the recorded commit and current HEAD, run `git diff --stat <source_commit>..HEAD` and inspect changed paths and their diff. Substitute the recorded baseline for `<source_commit>`. This comparison excludes uncommitted changes; explicitly state whether they are in scope and report those changes separately.
2. If changes are large or structural across many packages, Git/the baseline is unavailable, or the user changes the profile, perform the full [generation investigation](generate.md). A profile change requires reviewing coverage and existing pages even when no source paths changed; do not stamp a new audience/depth over incompatible content. Record why full investigation was needed; respect scope and page-list authorization already given and obtain any missing confirmation before dependent writes. Never invent a baseline or source commit. Readable source can still be investigated without Git, but cannot receive a fabricated freshness stamp.
3. Otherwise, map changed code to affected knowledge pages. Read the changed source before editing its module, architecture or flow pages; include impacted concepts and guides. Update OVERVIEW when structure changes, such as a new package, removed subsystem or new top-level flow. Keep unaffected pages out of an incremental refresh.
4. For each affected page type, read its [directory contract](SCHEMA.md#organization) and existing page; read the template when creating a page. Follow [source references and navigation](SCHEMA.md#source-references-and-navigation), the selected profile and the current task's authorization.
5. Apply [completion and freshness](SCHEMA.md#completion-and-freshness) to changed pages and navigation, including source-change rechecks, successful-run metadata and logging, final lint and failure recovery.

Return the actual OVERVIEW link, affected coverage, source and validation evidence, and any uncommitted-change or unavailable-tool limits. Partial work remains available without being presented as a successful refresh.
