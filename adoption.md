---
description: "Select modules for a new or existing target project, preserve its own facts and history, and verify the result without upstream snapshots."
---

# Adopt the seed modules

English | [中文](adoption.zh.md)

## Summary

Select modules for a new or existing target project, preserve its own facts and history, and verify the result without upstream snapshots.

## Table of Contents

- [Choose capabilities in project Markdown](#section-1)
- [Merge host configuration](#section-2)
- [Bind facts and route tasks](#section-3)
- [Configure scopes and checks](#section-4)
- [Initialize and validate](#section-5)
- [Exit capabilities](#exit)
- [Replace owners or methods](#replace)
- [Acceptance coverage](#section-6)

<a id="section-1"></a>

## Choose capabilities in project Markdown

Add only the module entries the project needs to its root AGENTS. For example:

```markdown
## 文档能力

- 编写使用指南，遵循 [Guide](docs/guide/README.md)。
- 本项目指南维护中英文，遵循 [i18n](docs/i18n/README.md)。
- 项目决定记录遵循 [Notes](.agents/notes/README.md)，并按上述 i18n 规则维护。
```

A monolingual Guide needs only the first requirement. Add Reference for current system facts, Testing for test policy, or Postmortem for incident evidence when needed. Notes can use English alone. For bilingual Notes, explicitly adopt i18n and declare the selected active scope; do not enable it automatically. A background link is not an adoption requirement.

Each entry routes the agent to rules and templates for the task. The public foundation supplies all existing skills; availability does not execute every method or create optional-module obligations. Extended translation remains explicit-invocation only. Unused module material can stay on disk. Markdown does not run programs or edit configuration: the agent performs necessary setup using the module instructions below.

The [module inventory](modules.json) serves seed maintainers for file ownership, dependencies and delivery checks; users do not edit it to activate capabilities. On first transfer, the agent copies the foundation and required module material once, preserving supplied contracts, both languages and sidecars. These reference translations impose no bilingual requirement on monolingual project content. Keep host facts separate from unfilled templates; never overwrite an existing owner.

Preserve LICENSE and NOTICE: copy both for a new project; in an existing project, keep its license and incorporate the complete seed LICENSE and NOTICE, including attribution and upstream license text. Copy Notes rules and tools, not seed records or frozen history. Initialize an empty archive manifest only when none exists; preserve all existing records and seals byte for byte.

<a id="section-2"></a>

## Merge host configuration

For a new repository, establish its README, AGENTS, package identity, business commands and Git baseline. For an existing project, first inspect and preserve its README, AGENTS, package identity, existing scripts, CI, business tests and decision records; merge navigation and rules rather than replacing these owners. Merge documentation dependencies from seed package.json without changing their ranges; preserve host dependencies and resolve conflicts explicitly. In a new tools-only package copy the seed lockfile; with an existing package regenerate and review the merged lockfile. Copy tsconfig and Vitest config only if absent; otherwise add the selected tools to the host configuration or use separately named tool configs. Do not overwrite an existing test or lint command: use docs:lint/docs:test:tools aliases and route callers through the host entry when needed.

<a id="section-3"></a>

## Bind facts and route tasks

The root AGENTS names adopted capabilities and routes tasks to their rules. Bind behavior to actual source and interfaces, operations to host commands and tests, and decisions to the existing owner. For each content module, link its entry, which routes tasks to the SCHEMA; keep project content navigation in the host README. For development methods, bind actual architecture, contributor instructions, applicable checks and decision ownership through explicit AGENTS links. Existing locations are valid; the module templates are optional. Keep templates separate from generated fact pages, record their source and fact evidence, and never replace an existing owner with an unfilled template. With i18n, link its maintenance contract and the configured bilingual scope. Resolve missing facts explicitly: an unfilled template is not a fact binding. Preserve existing ADR/RFC records without inventing old alternatives or converting their history. Ordinary content and development methods do not introduce Notes or i18n obligations. The host entry binds those rules only when selected.

<a id="section-4"></a>

## Configure scopes and checks

Configure include and ignore in scripts/markdown/markdown-scope.manifest.json to cover the adopted reference materials and actual host documents. Link and paragraph checks share that scope; scripts/markdown/doc-budgets.manifest.json separately owns standing-document budgets. Do not narrow the scope to hide broken adopted materials. Verify each added document directory with a deliberate broken link.

When i18n is selected, configure include, ignore and excluded in scripts/i18n/translation-pairing.manifest.json. Include selects English source paths and their translated/sidecar companions; ignore removes material from active scanning without forbidding retained pairs; excluded retains its stricter prohibition on translations and sidecars. For example, include ["docs/guide/**/*.md"], ignore [] and excluded [] requires bilingual guides while the root README can remain monolingual. Pair checks, confirmation, briefs, merges and link-locale checks use that same scope. Include the active Notes selected for bilingual maintenance; English-only Notes need no pairing. Existing bilingual Notes leave that scope through the [Notes language procedure](.agents/notes/README.md#language-maintenance). Use historical ignore for frozen Notes while retaining inbound-link checks and archive verification; excluded cannot replace ignore because it forbids retained triplets.

Compose test:docs from the selected checks in the module manifest. Public documentation requires link, paragraph and budget checks; skill invocation metadata is checked by the foundation; i18n adds pairing and prompt checks. Notes adds its own three checks. Preserve host business commands and declare documentation aliases in the host package; module prose is not rewritten to rename commands. Do not add verify-migration, verify-capabilities or migration acceptance commands to the host. The Notes-owned lifecycle workflow can run in its adopted toolchain. Selected rules must be complete without migration/upstream or other migration material; provenance, designs, reports, patches, ledger and acceptance fixtures stay in seed. Removing a required source link is not a repair. Keep source tests and their fixtures together when adopting tool development.

<a id="section-5"></a>

## Initialize and validate

Install with pnpm install --frozen-lockfile after reviewing the lockfile. Fill new project documents from real source, commands and operations, and execute every documented procedure. Compare stable delivered material with seed to ensure adoption did not rewrite its contracts. Run documentation checks and host business tests separately, reporting outcomes and missing evidence.

For in-scope bilingual content, review both languages and run verify-translation-pairing --write for each pair. Commit confirmed content so a fresh clone can recover it. Exercise a one-sided edit, inspect gen-translation-brief, synchronize and confirm the pair, recover former text through recorded Git blobs, and validate a composed pairing merge. Prove missing counterparts and unavailable baselines fail, while monolingual content outside the declared scope does not require pairing. A green record does not replace semantic review.

When first adopting Notes, establish an empty manifest and a real Git baseline; preserve any existing Notes and frozen manifest. Exercise proposed-to-implemented rewriting, full and partial supersession, rejected-record retention or deletion, and archive a qualifying completed record. Prove frozen body, triplet, location and seal changes fail, including simultaneous body-and-manifest forgery against the trusted pre-change baseline. Completion alone is not an archive criterion. Retain DSH_ARCHIVE_BASE_REF for trusted pre-change CI comparison. This Notes workflow does not establish that removing Notes or i18n preserves all continuing obligations.

<a id="exit"></a>

## Exit capabilities

The maintainer performs exits explicitly; the seed preflight only reads the host. A retained set names capabilities and protection materials that must remain after the change. It does not require every retained workflow to accept new content. All non-foundation capabilities require `foundation`. Notes does not require i18n; active bilingual Notes do. An empty retained set means complete seed exit, not permission to delete host content, history or notices.

1. Record the host Git root, trusted pre-change commit, adopted files and their identities, project bindings, generated content, active and archived Notes, and original Git configuration values and scopes. Separate delivered material from host products; review host-modified files individually. Resolve unresolved merges and configuration ownership before changing anything.
2. Define the retained set and assign maintenance for every retained product. Follow the [Notes stop-creation rules](.agents/notes/README.md#stop-creating-notes) when new decisions move elsewhere. Active record fragments or current or baseline archive seals require `foundation,notes`. Before omitting i18n, complete the [English-only conversion](.agents/notes/README.md#language-maintenance) of active bilingual Notes. Frozen bilingual history alone requires no i18n. Reference instructions or an empty manifest alone impose no permanent Notes obligation. Do not delete records or clear history to manufacture an empty state.
3. Run the following preflight from the seed checkout with the actual host root and trusted commit. This example retains public documentation and Guide; use `--retain ''` for complete exit. The preflight rejects unknown or missing dependencies without adding them, inspects actual Notes independently of host scan filters, and verifies current archives against the trusted baseline. It writes no host files or Git configuration. A failure identifies the dependency, path or baseline that needs attention.

   ```sh
   pnpm run verify-capabilities --host <root> --retain foundation,guide --base <sha>
   ```

4. After preflight passes, update host task routing and valid inbound references, then adjust scanning and composed commands. Handle [i18n scope or capability exit](docs/i18n/README.md#leave-and-rejoin) separately. Restore registrations through their owning procedure before removing unused tools. Remove only reviewed, explicitly listed delivered files with no retained consumer; never recursively delete a content directory.
5. Run the remaining documentation checks and actual business tasks. Exercise a relevant violation through the real aggregate for each continuing protection, then restore the valid input and rerun. Checker files and a successful empty command do not prove protection. Inspect retained content, history, configuration and unrelated work against the recorded state.
6. If an adjustment fails, retain its diagnostics, restore only this change's files, routes and configuration values, and validate the original combination. Do not reset the whole host or overwrite unrelated work. Resolve a configuration conflict or unfinished merge before retrying.

Preflight success establishes mechanically checkable dependency and Notes-history prerequisites. It does not certify task routing, ordinary-content ownership, arbitrary shell commands or substitute implementations; review and post-exit tasks establish those separately.

For ordinary content modules, retain generated documents and name their maintenance location, fact sources and applicable checks in the host entry. Retain a SCHEMA or template while it still explains those documents, or adopt a real replacement convention and repair valid inbound links in editable host content. Do not flatten links to text, delete content or rewrite another retained module's stable rules. Guide exit does not also exit i18n.

Keep templates separate from filled project facts. Shared skills belong to foundation and are not a separate exit unit. When only foundation remains and no Notes protection obligation survives, the host may take over ordinary document maintenance and leave seed. Preserve content, business behavior, history, LICENSE and NOTICE; exit does not require pruning dependency packages.

<a id="replace"></a>

## Replace owners or methods

List the tasks, inputs, outputs, failure behavior, content maintenance and history guarantees used by each consumer. Demonstrate the new owner fulfills them before removing the original route, and explicitly resolve any guarantee it cannot retain. Changing fact locations, decision ownership or host command bindings can keep stable module prose unchanged. A renamed command or wrapper demonstrates only that binding change.

To replace Guide with a host-owned content method, establish a real convention for audience, prerequisites, steps, expected results, failure recovery and maintenance. Adapt retained host guides to that convention, repair their references, and execute their tasks and rejection/recovery paths. Then remove the Guide route and only its unused delivered material. A same-named file, successful empty checker or unowned document does not establish replacement.

Notes and i18n substitutes must preserve their complete consumer obligations, data and historical protection. Retain the original capability when that evidence is missing. These procedures do not certify arbitrary third-party implementations or provide an installer, uninstaller or automatic language/package pruning.

<a id="section-6"></a>

## Acceptance coverage

The [acceptance implementation](scripts/capabilities/adoption-acceptance.ts) exercises independent new and existing Python hosts: foundation, each content module and Notes with and without i18n, and all modules. It compares stable delivered bytes and preserves host facts, business commands and history. These are scripted tool and content exercises, not evidence of an agent reading the entries.

Content exercises cover new public behavior, executed input-rejection recipes, and an explicitly labeled boolean-defect postmortem. Base templates remain unchanged while generated pages have individual source and fact records. Development-method exercises use engineering facts outside the fixed template paths. Notes-only hosts run the Notes-owned lifecycle and frozen-protection workflow; existing-host samples retain sealed history.

The fixtures cover a dependency-free Python project with a tools-only Node package; they do not establish arbitrary package/configuration merges, remote CI, publication platforms or translation quality. Capability exit and retained protection after removal require separate lifecycle acceptance. Mechanical results and semantic review provide separate evidence; dated reports belong under the [migration records](migration/records/).

## Dev Note

None.
