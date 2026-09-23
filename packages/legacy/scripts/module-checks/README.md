---
description: "Check module delivery relationships and run read-only exit preflight against a specified host."
---

# Module delivery and exit checks

English | [中文](README.zh.md)

## Summary

Check module delivery relationships and run read-only exit preflight against a specified host. These tools belong to the seed; hosts receive only their selected capability materials. See [adoption acceptance](../../tests/adoption/README.md) for independent-host exercises. Start adoption from the [project entry](../../README.md#adopt-modules).

## Table of Contents

- [Architecture and exit checks](#checks)
- [Exit capabilities](#exit)
- [Replace owners or methods](#replace)

<a id="checks"></a>

## Architecture and exit checks

Run `pnpm run verify-capabilities` from the repository root.

[verify-capabilities.ts](verify-capabilities.ts) reads [modules.json](../../modules.json) and [package.json](../../../../package.json). It discovers managed materials independently of the delivery list and rejects missing or duplicate ownership, unknown or cyclic dependencies, foundation dependencies on optional modules, and undeliverable check entries. TypeScript AST imports and Markdown links must resolve within the required capability chain; stable rules cannot depend on migration or other undelivered material. Explicit host binding entries and the exact specialist links in [conditional references](../markdown/conditional-links.ts) have separate rules. Conditional skill links still require existing targets with the declared optional owner; they do not enable that module. All other Markdown and code dependencies remain checked. Dynamic paths, shell behavior and natural-language obligations require semantic review and host execution.

<a id="exit"></a>

## Exit capabilities

The maintainer performs exits explicitly; the seed preflight only reads the host. The retained set names capabilities and protection materials that must remain after the change, without requiring every retained workflow to accept new content. All non-foundation capabilities require `foundation`. An empty retained set means complete seed exit, not permission to delete host content, history or notices.

1. Record the host Git root, trusted pre-change commit, adopted files and their identities, project bindings, generated content, active and archived Notes, and original Git configuration values and scopes. Separate delivered material from host products; review host-modified files individually. Resolve unresolved merges and configuration ownership before changing anything.
2. Define the retained set and assign maintenance for every retained product. Apply the [Notes retention and stop-creation rules](../../.agents/notes/README.md#stop-creating-notes) and [Notes language-maintenance rules](../../.agents/notes/README.md#language-maintenance) before omitting Notes or i18n. Do not delete records or clear history to manufacture an empty state.
3. Run the following preflight from the seed checkout. Replace the host path with its actual Git root and the baseline with a readable, trusted full pre-change commit SHA. This example retains foundation and Guide; use `--retain ''` for complete exit. [Exit preflight](capability-exit.ts) rejects unknown capabilities and missing dependencies without adding them, discovers actual Notes fragments independently of host scan filters, and verifies current archive obligations against the trusted baseline. It writes no host files or Git configuration. A failure identifies the dependency, path or baseline that needs attention.

   ```sh
   pnpm run verify-capabilities --host /absolute/host/root --retain foundation,guide --base <trusted-full-commit-sha>
   ```

4. After preflight passes, update host task routing and valid inbound references, then adjust scanning and composed commands. Handle [i18n scope or capability exit](../../docs/i18n/README.md#leave-and-rejoin) separately. Restore registrations through their owning procedure before removing unused tools. Remove only reviewed, explicitly listed delivered files with no retained consumer; never recursively delete a content directory.
5. Run the remaining documentation checks and actual business tasks. Exercise a relevant violation through the real aggregate for each continuing protection, then restore the valid input and rerun. Checker files and a successful empty command do not prove protection. Compare retained content, history, configuration and unrelated work with the recorded state.
6. If an adjustment fails, retain its diagnostics, restore only this change's files, routes and configuration values, and validate the original combination. Do not reset the whole host or overwrite unrelated work. Resolve a configuration conflict or unfinished merge before retrying.

Preflight success establishes mechanically checkable dependency and Notes-history prerequisites. It does not certify task routing, ordinary-content ownership, arbitrary shell commands or substitute implementations; review and post-exit tasks establish those separately.

For ordinary content modules, retain generated documents, distinguish templates from filled project facts, and name their maintenance location, fact sources and applicable checks in the host entry. Retain a SCHEMA or template while it still explains those documents, or adopt a real replacement convention and repair valid inbound links in editable host content. Do not flatten links to text, delete content or rewrite another retained module's stable rules. Guide exit does not also exit i18n.

Shared skills belong to foundation and are not a separate exit unit. When only foundation remains and no Notes protection obligation survives, the host may take over ordinary document maintenance and leave seed. Preserve content, business behavior, history, LICENSE and NOTICE; exit does not require pruning dependency packages.

<a id="replace"></a>

## Replace owners or methods

List the tasks, inputs, outputs, failure behavior, content maintenance and history guarantees used by each consumer. Demonstrate that the new owner fulfills them before removing the original route, and explicitly resolve any guarantee it cannot retain. Changing fact locations, decision ownership or host command bindings can keep stable module prose unchanged. A renamed command or wrapper demonstrates only that binding change.

To replace Guide with a host-owned content method, establish a real convention for audience, prerequisites, steps, expected results, failure recovery and maintenance. Adapt retained host guides to that convention, repair their references, and execute their tasks and rejection/recovery paths. Then remove the Guide route and only its unused delivered material. A same-named file, successful empty checker or unowned document does not establish replacement.

Notes and i18n substitutes must preserve their complete consumer obligations, data and historical protection under their [Notes](../../.agents/notes/README.md) and [i18n](../../docs/i18n/README.md) rules. Retain the original capability when that evidence is missing. These procedures do not certify arbitrary third-party implementations or provide an installer, uninstaller or automatic language/package pruning.

## Dev Note

None.
