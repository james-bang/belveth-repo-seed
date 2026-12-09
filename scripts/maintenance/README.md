---
description: "Check delivered resources and a selected host’s exit preconditions."
---

# Resource delivery and exit checks

English | [中文](README.zh.md)

## Summary

Check delivered resource completeness and run read-only exit preflight against a specified host. These tools belong to the seed; hosts receive only their selected capability materials. See [adoption acceptance](../../CONTRIBUTING.md#acceptance-tests) for independent-host exercises. Start adoption from the [project entry](../../README.md#adopt-modules).

## Table of Contents

- [Architecture and exit checks](#checks)
- [Historical evidence](#history)
- [Exit capabilities](#exit)
- [Replace owners or methods](#replace)

<a id="checks"></a>

## Architecture and exit checks

Run `pnpm run verify-resources` from the repository root.

Run `pnpm run lint` from the repository root. The single [TypeScript configuration](../../tsconfig.json) explicitly checks source, tests and maintenance tools together.

[verify-resources.ts](verify-resources.ts) first checks that root shared aliases point at the source while host configuration and Notes remain real files, then creates a temporary host from the selected module [resources](../../modules/adoption/assets/README.md) source tree and checks all delivered links and bilingual structure. Installed acceptance also compares tarball resource bytes and runs the real CLI. The resource tree describes delivered files without a second ownership registry or dependency graph. Runtime and static resources must be complete; [capability-exit.ts](capability-exit.ts) independently preserves historical exit protection.

<a id="history"></a>

## Historical evidence

Read pinned source revisions and original paths in the [source-import closure decision](../../.agents/notes/implemented/process/2026-11-09-source-import-closure.md). The former working-tree evidence checker is retired with those copies; ordinary source changes do not require migration hashes or patch updates.

The [workspace acceptance](../../tests/acceptance/workspace.ts) preserves the archive revision as a real ancestor and exercises historical references in an ordinary clone. [Notes](../../docs/user/README.md#notes-archives) retain their separate seal verification and trusted-baseline requirements.

<a id="exit"></a>

## Exit capabilities

The maintainer performs exits explicitly; the seed preflight only reads the host. The retained set names capabilities and protection materials that must remain after the change, without requiring every retained workflow to accept new content. All non-foundation capabilities require `foundation`. An empty retained set means complete seed exit, not permission to delete host content, history or notices.

1. Record the host Git root, trusted pre-change commit, adopted files and their identities, project bindings, generated content, active and archived Notes, and original Git configuration values and scopes. Separate delivered material from host products; review host-modified files individually. Resolve unresolved merges and configuration ownership before changing anything.
2. Define the retained set and assign maintenance for every retained product. Apply the [Notes retention and stop-creation rules](../../modules/notes/assets/references/notes/README.md#stop-creating-notes) and [pairing scope rules](../../modules/i18n/assets/references/i18n/maintenance.md#leave-and-rejoin) before omitting Notes or i18n. Do not delete records or clear history to manufacture an empty state.
3. Run the following preflight from the seed checkout. Replace the host path with its actual Git root and the baseline with a readable, trusted full pre-change commit SHA. This example retains foundation and i18n; use `--retain ''` for complete exit. [Exit preflight](capability-exit.ts) rejects unknown capabilities and missing dependencies without adding them, discovers actual Notes fragments independently of host scan filters, and verifies current archive obligations against the trusted baseline. It writes no host files or Git configuration. A failure identifies the dependency, path or baseline that needs attention.

   ```sh
   pnpm run check:exit --host /absolute/host/root --retain foundation,i18n --base <trusted-full-commit-sha>
   ```

4. After preflight passes, update host task routing and valid inbound references, then adjust scanning and composed commands. Handle [i18n scope or capability exit](../../modules/i18n/assets/references/i18n/maintenance.md#leave-and-rejoin) separately. Restore registrations through their owning procedure before removing unused tools. Before deleting capability references, review and refresh conditional guidance for the retained selection. Establish a reviewed host replacement for any remaining required reference, or retain it. Existing adopted files are not repaired by init. Remove only reviewed, explicitly listed delivered files with no retained consumer; never recursively delete a content directory.
5. Run the remaining documentation checks and actual business tasks. Exercise a relevant violation through the real aggregate for each continuing protection, then restore the valid input and rerun. Checker files and a successful empty command do not prove protection. Compare retained content, history, configuration and unrelated work with the recorded state.
6. If an adjustment fails, retain its diagnostics, restore only this change's files, routes and configuration values, and validate the original combination. Do not reset the whole host or overwrite unrelated work. Resolve a configuration conflict or unfinished merge before retrying.

Preflight success establishes mechanically checkable dependency and Notes-history prerequisites. Primary records and opaque attachments require Notes and foundation; attachments do not impose i18n. Selected bilingual scope and review obligations remain a host-policy responsibility. It does not certify task routing, ordinary-content ownership, arbitrary shell commands or substitute implementations; review and post-exit tasks establish those separately.

When withdrawing writing material, preserve ordinary host documents and distinguish supplied templates from filled project facts. Name their maintenance location, fact sources and applicable checks in the host entry. Keep a supplied contract while a retained document still depends on it, or establish a host-owned replacement and repair editable inbound links. Do not flatten links to text, delete host content or rewrite another retained capability's stable rules. i18n scope and Notes-history obligations follow their own exit rules.

General-purpose Skills belong to foundation and are not a separate exit unit; the archive and manual translation Skills belong to Notes and i18n respectively. When only foundation remains and no Notes protection obligation survives, the host may take over ordinary document maintenance and leave seed. Preserve content, business behavior, history, LICENSE and NOTICE; exit does not require pruning dependency packages.

<a id="replace"></a>

## Replace owners or methods

List the tasks, inputs, outputs, failure behavior, content maintenance and history guarantees used by each consumer. Demonstrate that the new owner fulfills them before removing the original route, and explicitly resolve any guarantee it cannot retain. Changing fact locations, decision ownership or host command bindings can keep stable module prose unchanged. A renamed command or wrapper demonstrates only that binding change.

Replacing a supplied writing method requires a host-owned convention for audience, prerequisites, operations, results, recovery and maintenance. Adapt retained documents, repair their references and execute their tasks and rejection/recovery paths before withdrawing unused material. A same-named file, successful empty checker or unowned document does not establish replacement.

Notes and i18n substitutes must preserve their complete consumer obligations, data and historical protection under their [Notes](../../modules/notes/assets/references/notes/README.md) and [i18n](../../modules/i18n/assets/references/i18n/maintenance.md) rules. Retain the original capability when that evidence is missing. These procedures do not certify arbitrary third-party implementations or provide an installer, uninstaller or automatic language/package pruning.

## Dev Note

None.
