---
name: seed-verify-push
description: Use before pushing, force-pushing, marking ready for review, or claiming checks pass on a branch of a repository adopting this seed, and immediately after an adopted stack workflow publishes rewritten branches, to select the smallest tests and checks that cover the outgoing or just-published diff without reflexively running the full repository suite.
---

# Selecting Pre-Push Checks

<!-- repo-seed:if i18n -->
When the diff changes the selected template, terminology or rendering/input-selection behavior, include the project’s prompt check and relevant consumer tests. Use the [maintenance contract](../../../../modules/i18n/assets/references/i18n/maintenance.md) for the actual selected inputs and scope; do not load the full reference corpus, translate, or confirm pairs merely to choose checks.
<!-- repo-seed:endif -->

## Project context

Read the [project entry](../../../../AGENTS.md), affected-directory instructions, and affected source or configuration. Follow the entry’s links to actual architecture, contributor setup, test commands and decision owners; no fixed fact-template paths are required. Resolve actual commands, default branch, installed hooks, coverage thresholds, and architecture from those owners. An unfilled template is missing evidence; report the gap instead of inventing a project fact.

Resolve applicable documentation maintenance, language scope, decision format and lifecycle from the project entry. Read and execute only the rules and checks selected there. Do not create a new decision system or require an unselected capability. Report missing architecture facts, check commands or decision ownership explicitly before relying on them. Preserve rationale, alternatives, compatibility obligations and verification gaps in the existing decision owner. Documentation checks and business checks provide separate evidence.

Run relevant local evidence before an authorized push. If the project's adopted stack tool combines rewrite and publication so validation cannot occur between them, use the post-sync exception below and block merging until checks pass. Inspect installed hooks and CI before assigning them any coverage; CI owns only the matrix its actual workflows execute.

## Inspect the outgoing change

1. Confirm the checkout and branch.

```sh
git status --short --branch
git rev-parse --show-toplevel
```

2. For an ordinary push, verify the destination base and use the exact local source commit you intend to push, including commits ahead of an existing PR. For a new branch, establish the intended integration base with the host; a PR need not exist. For review of a published PR or a post-publication stack check, fetch and use its verified remote base and head. From the selected worktree root, invoke the installed CLI using the host’s package runner (shown for a local npm installation). In the Repo Seed source checkout, use `node dist/cli.js` as the executable.

```sh
npx --no-install repo-seed change-scope --base <verified-base-ref> --head <verified-head-ref>
```

Read the resolved base, head and unique merge-base OIDs. Stop if the command fails. `paths.committed` compares the merge base to the requested head; inspect their blobs for the before and after versions. Staged, unstaged and untracked paths belong to the current checkout (`worktreeHeadSha`), even when reviewing another head. Inspect HEAD versus index, index versus worktree, and untracked worktree bytes respectively. Paths are JSON strings and renames include both names. Re-run after a retarget, merge or stack rewrite and reassess which tests cover the new range.

## Select relevant evidence

Use project rules for the required baseline. Every behavior change needs the narrowest available test or purpose-built check that would fail for its regression; broaden checks only for affected shared surfaces. [Code review](../seed-review-code/SKILL.md#manual-checks) owns the lifecycle and reliability checks for resource-owning, asynchronous, platform-sensitive, or flaky tests. Select restoration, negative-control, concurrent-process, and quiescent-teardown evidence when those risks apply.

- **Component or script behavior:** run the owning tests; add consumers' tests when a shared contract changes.
- **Types, mocks, or generated declarations:** when the project uses static types, run its configured type checks. An unbuilt or permissive mock fallback is not strict evidence. Refresh missing or stale generated declarations before diagnosing remaining errors; keep test-only accommodations out of production types and global settings.
- **Documentation, decision records, catalogs, or doc-linked comments:** run the installed documentation checks and any required lint. Validate decision records through the project-selected lifecycle checks.
- **User-, model-, editor-, CLI-, or terminal-visible output:** run the owning snapshot or real runnable example. Review expected-output changes as behavior changes.
- **Persisted-data replay:** distinguish replay input and expected durable output from ordinary UI or unit expectations; use the project's respective harness and format/version selection rules. Do not relabel a unit snapshot as a persistence round trip.
- **Configuration and runtime composition:** test a shipped configuration through its real entry. Component fixtures do not establish that a complete application composition loads; examples must match their documented user task.
- **Manifests, exports, build configuration, worker/bin entries, or built runtime paths:** run the project's build, relevant hygiene checks, and the owning built-artifact smoke.
- **External services or real agent behavior:** run the owning integration target when credentials and environment are available; never print secrets. Missing access remains an explicit verification gap.

Do not repeat a passing check merely because commit or push follows. Credit a hook only after confirming it is installed, executes the required check, and covers the current revision. A declared but unexecuted hook is not a passing result.

### Focus unit coverage on the affected source

Test selection and coverage selection are separate: a focused test filter may still measure a broad source tree. When coverage is required, name both the owning tests and the affected source files, and retain the project's configured thresholds. Use the installed runner's documented options, not commands inferred from another project.

A dependency-graph query can suggest tests, but inspect that set before treating it as evidence. Static graphs miss configuration, dynamic loading, subprocesses, workers, built artifacts, and external services; select their owning tests explicitly. Do not allow an empty selection to pass, lower thresholds, or exclude an affected file to hide a gap. Add relevant owning tests when a focused test does not cover the chosen source scope; narrow that scope only when excluded modules cannot be affected.

## Full local rehearsal

Run the complete local approximation only when the user explicitly requests it, while diagnosing a CI failure, or when the change spans the repository so broadly that no narrower set is credible. Use current workflow files and project commands as the inventory; do not invent an aggregate command.

## Protect history-rewriting pushes

Rebase is allowed for standalone and stacked PR branches, including after review. Before a standalone history rewrite, fetch the current remote branch and record its exact OID; publish with `--force-with-lease=<branch>:<observed-oid>` so a concurrent update aborts the push. For a stack tool, verify its concurrency protection against current tool behavior before relying on it; the tool name alone is not lease evidence. Raw `--force` is never allowed.

After any rewritten push, fetch the live heads again and re-audit unresolved review threads, approvals, mergeability, and checks. Commit hashes and inline-comment anchors from before the rewrite are not current evidence.

### Post-sync validation

This exception applies only when the adopted stack tool combines fetching, cascading rewrites, and publication in one operation. Before running it, require a clean worktree, verify its concurrency protection, and record the stack order and exact remote heads. After it returns:

1. Re-query every branch head and the tool's authoritative stack order.
2. Discard check and approval evidence tied to each replaced head, even when a neighboring layer still has green checks. Inspect every rewritten layer against its live PR base.
3. Run the relevant evidence selected by this skill for each affected layer.
4. Keep every PR unmerged and report validation as pending until all selected checks pass.

If post-sync evidence fails, leave the lease-protected published heads in place, repair the failure, validate the repair, and publish the correction. Do not claim the sync made the stack ready merely because the command succeeded.

## Handle failures

If a relevant check fails before an ordinary push, stop and fix or explain the blocker. Do not push and hope CI differs. For the post-sync exception, block the merge and follow the repair procedure above.

If a failure looks environment-specific, prove it:

- Record the exact command, failing test, and platform-specific mismatch.
- Confirm the relevant non-platform evidence.
- Prefer fixing cross-platform nondeterminism when the check is required.
- Bypass a local hook only when the user explicitly asks or agrees, and report exactly what failed and why CI is expected to differ.

## Push procedure

For ordinary and standalone rebase pushes:

1. Run the selected relevant checks once.
2. Commit normally and inspect any files changed by installed hooks before continuing; refresh checks invalidated by those edits.
3. Push normally, or use the exact lease for an authorized rewritten branch; inspect the actual hook result if a hook runs.
4. Verify the remote ref matches local `HEAD`.

Resolve the publication remote and branch from the current workflow. Query that remote ref with `git ls-remote <remote> refs/heads/<branch>` and compare its OID with `git rev-parse HEAD`; a stale local tracking ref is not remote verification.

For GitHub PRs, inspect remote CI after the push:

```sh
gh pr checks
```

Report pending checks as pending. Inspect failures before attributing them to the branch or the environment.

When `gh pr checks` reports "no checks reported" and `/actions/runs?head_sha=<sha>` returns `total_count: 0`, read mergeability before suspecting the push or a dropped GitHub event:

```sh
gh pr view <number> --json mergeable,mergeStateStatus
```

A merge conflict can prevent PR-triggered workflows from running. Confirm conflicts against the verified current base, for example with `git merge-tree --write-tree HEAD <verified-base-ref>`, and resolve them before retrying. Also inspect workflow triggers, filters, and permissions before attributing absent CI to a lost event. Empty commits and draft/ready toggles are not evidence-based repairs.

For a combined stack rewrite and publication, use the post-sync validation sequence instead of pretending the ordinary order was possible.
