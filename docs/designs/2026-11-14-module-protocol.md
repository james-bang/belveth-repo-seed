---
description: "Design the Foundation, self-contained modules and the CLI contract for adopting, checking and upgrading repository knowledge."
---

# Repo Seed architecture and module integration protocol

English | [中文](2026-11-14-module-protocol.zh.md)

## Summary

A team can start by checking its existing documentation, add decision records later, and select just a few paths for bilingual maintenance. The same release must serve all three stages. Foundation supplies shared capabilities, each module owns one extension from code to delivery, and the CLI composes the host’s selection. The host owns its configuration, knowledge and history.

This proposal defines how maintainers add a module and what an adopting repository can rely on. Directory layouts, contribution names and Skill names below are design targets. The implementation baseline is `47e9347`. The [current architecture](../architecture.md) describes the shipped code and the [CLI guide](../../README.md) owns installed command usage.

## Table of Contents

- [Who owns each decision](#boundaries)
- [Source and delivery layout](#layout)
- [The module integration protocol](#protocol)
- [Skills, scripts and schemas](#skills)
- [CLI and host adoption](#journey)
- [Notes sealing across two host policies](#seal)
- [How to evaluate another knowledge domain](#extend)
- [Migration from the current tree](#migration)
- [Acceptance by behavior](#acceptance)

<a id="boundaries"></a>

## Who owns each decision

Two questions select different boundaries. The authoring location follows whoever defines a rule. Activation follows the host’s needs. For example, i18n defines how to pair texts and recover the last reviewed bytes, while each host selects which documents it maintains in two languages. It applies equally to a README, a Wiki page or a decision record. Their content owners keep their own paths and lifecycles.

```mermaid
flowchart TB
    Host["宿主 Host"] -->|配置 / selection| CLI["CLI"]
    CLI -->|装配 / compose| Module["Modules · Notes / Wiki"]
    CLI -->|调用 / use| Foundation["Foundation"]
    Module -->|共享接口 / shared API| Foundation
    Module -->|拥有 / owns| Domain["模块源码、材料与测试<br/>Module source, assets, tests"]
    Foundation -->|拥有 / owns| Shared["基础源码、材料与测试<br/>Shared source, assets, tests"]
```

| Owner | Owns | Example decision |
|---|---|---|
| Foundation | Host paths and Git access, formats, OKF, shared checks and results, resource delivery, optional i18n, and the module contract | How to adapt a link when copying a file, or verify that a pair matches its last confirmation |
| Module | One domain’s vocabulary, configuration, content rules, artifacts, operations, guidance and tests | Notes defines when a record can be sealed. Wiki defines its content root and navigation contract. |
| CLI | Public commands, the modules shipped in the release, host selection, execution order and diagnostics | Which checks apply to the requested path, and when to run a cross-capability check before a write |
| Host repository | Configuration, policy, adopted copies, authored content, Git history and frozen records | Which decisions need a Note, which paths receive translations, which local edits to keep on upgrade |

Foundation stays usable with all extension directories removed. A module uses its own internals and the public Foundation interfaces for its task. Peers communicate through explicit application composition when a concrete operation requires both. Ordinary Markdown links may point at an available public rule. A required instruction, executable call or template is a real dependency and must be supplied whenever the module is used.

<a id="layout"></a>

## Source and delivery layout

The unit of maintenance is a capability directory. The unit a host installs remains `@belveth/repo-seed`. The proposed release contains explicit built-ins. Each built-in can evolve with its own code, assets and tests, using the package’s existing build and version. The tree below shows ownership. A directory is needed only when it has contents.

```text
repo-seed/
├── foundation/
│   ├── src/
│   │   ├── module.ts
│   │   ├── formats/
│   │   ├── workspace/
│   │   ├── okf/
│   │   ├── checks/
│   │   ├── adoption/
│   │   └── i18n/
│   ├── assets/
│   │   ├── references/             # shared rules, including i18n and OKF
│   │   ├── skills/                 # shared methods and the i18n workflow
│   │   └── repo-seed-config.yml    # host defaults
│   └── tests/
├── modules/
│   ├── notes/
│   │   ├── module.ts
│   │   ├── src/
│   │   ├── assets/                 # Notes rules and archive Skill
│   │   └── tests/
│   └── wiki/
│       ├── module.ts
│       ├── src/
│       ├── assets/pack/            # .belveth/SCHEMA.md and starter files
│       └── tests/
├── cli/
│   ├── main.ts
│   ├── builtins.ts
│   └── commands/
├── tests/acceptance/
├── scripts/maintenance/
├── docs/
└── package.json
```

`foundation/src/module.ts` defines the small set of contributions the CLI consumes. `cli/builtins.ts` lists which extension definitions ship and binds any module-specific command composition. `cli/main.ts` handles arguments, the target repository, output and exit codes. A generic command such as `lint` iterates contributions. A dedicated command may coordinate public domain operations where timing matters.

A source checkout keeps one editable original per rule. The development repository can expose individual Skill directories and references through relative links from its root agent entry points. Link checks resolve from the actual source and run again on projected copies. An installed host receives ordinary files at stable host paths. Its configuration, Notes and archive manifest stay real host files. Packaging must include every shipped script and installed source-link target while excluding development tests, this project’s instructions and its real decisions.

<a id="protocol"></a>

## The module integration protocol

`modules/<id>/module.ts` is the entry the release imports. Only `id` is mandatory. Each other contribution has a named caller, inputs and an observable effect. Registering a module is a declaration. Reading the host or writing files starts with an explicit command. The names below specify responsibilities. Concrete TypeScript signatures should be extracted from Notes and Wiki during implementation.

| Contribution | Module supplies | Caller and effect |
|---|---|---|
| `id` | Stable identity such as `notes` or `wiki` | Release registration and host selection use the same identity. Duplicate identities fail assembly. |
| `config` | The fields it owns, their meaning, defaults for first use and validation | The CLI passes selected host settings. Common configuration and module settings keep their respective owners. A conflicting explicit selection is reported before adoption. |
| `assets` | Module-local source or named shared material, host destination and purpose | `init` and `resources diff` use the same projection for comparable resources. Sources resolve relative to their owner. Host configuration may determine the destination. Wiki can contribute content patterns with its projection. Foundation incorporates them only in first-use docs and Wiki defaults for docs.include and preserves existing scope. |
| `bootstrap` | A read-only plan for initial domain state, including prerequisites and evidence of existing state | Only `init` consumes it. The module can require recovery. The common writer creates eligible missing files after preflight. |
| `entry` | Root instruction fragment, the next host task and applicable public references | `init` assembles the selected handoff. Foundation owns root-file preservation, conflict handling and publication. |
| `checks` | Applicability to a requested path and the read-only operations that cover it | `lint` aggregates actual coverage and diagnostics. An out-of-scope path across all selections yields a scope error. |
| `commands` | Explicit domain operations, prerequisites, inputs and effects | The CLI binds public command names and reports results. Operations with side effects have a distinct invocation and own their writes. |

The two current extensions exercise different parts of the contract. Wiki resolves its pack under `content.dir`, requests the Foundation OKF reference, supplies its root entry and checks Wiki structure. A template-only extension could contribute just `id` and `assets`. Notes contributes archive instructions, its Skill, a root entry, lifecycle checks, initial archive state and a seal operation. Its trusted-baseline requirement belongs to that operation. Neither extension needs a language-selection field.

Adding an ordinary module takes three changes. Put its implementation, materials and tests in its directory. Export the contributions it actually provides through `module.ts`. Register that definition once in `cli/builtins.ts`. Generic commands must then discover it through the contract. A cross-capability operation has one additional, visible cost. The release binds a dedicated application composition at that module’s registration. Keep its dependencies out of the generic command loop so a build omitting that registration can omit the operation too.

Validate names and destination ownership before writing. Two independent sources claiming the same host path are an assembly error even if their current bytes match. Two consumers can request the same named Foundation material and resolve to a single delivery. A module may supply a Wiki starter that the host later edits. Compare it with its package source when included in the static projection, label the difference for review, and preserve the host’s text.

For example, a Notes archive Skill maps from `modules/notes/assets/skills/seed-notes-archive/` to `.agents/skills/seed-notes-archive/`. The Wiki pack maps from `modules/wiki/assets/pack/` to `<content.dir>/`, while the shared OKF reference resolves from Foundation to `.agents/references/okf.md`. The archive manifest `.agents/notes/archived/manifest.json` is supplied by `bootstrap` only on a genuinely new host. This distinction gives the comparison command its scope without inspecting file extensions.

For a concrete Wiki host, set `content.dir` to `knowledge/system`. The module’s `assets` maps the contract to `knowledge/system/.belveth/SCHEMA.md`, its `entry` returns root guidance pointing there, and its `checks` uses that same content root to select files. All three consume the resolved settings. Choosing another content root changes only host configuration and leaves the CLI free of Wiki path construction.

<a id="skills"></a>

## Skills, scripts and schemas

A Skill tells an agent when to act, what to read and which public operation to run. Its owner is the capability that can change the workflow. A host can keep the familiar flat discovery path `.agents/skills/<name>/` even though authors work in separate directories. The directory name, frontmatter `name`, invocation metadata and root instruction must identify the same Skill.

| Owner | Existing Skills | Proposed naming and discovery |
|---|---|---|
| Foundation shared methods | `agent-experience`, `dsh-doc`, `dsh-prose-standard`, `dsh-trim-cot-leakage`, `dsh-code-review`, `dsh-pre-push-checks`, `dsh-find-simplifications` | Use `seed-<verb>-<object>`, for example `seed-maintain-docs`. Descriptions identify the task. Shared methods use the host’s applicable capabilities and checks. |
| Foundation i18n | `dsh-translate-docs` | For example `seed-translate-docs`. Deliver it when i18n is selected and preserve explicit invocation. Routine bilingual edits follow the host’s maintenance rules. |
| Notes | `dsh-archive-agent-notes` | Use `seed-<module-id>-<action>`, for example `seed-notes-archive`. Its workflow covers selection, archival and sealing. The host entry supplies applicable language rules independently. |

The convention and examples guide naming. An actual rename requires an old-to-new mapping for shipped names, adopted copies, invocations and links. Stage name changes separately from moving source directories. A host with a customized Skill must be able to compare it, migrate callers, and retain the customization with one discoverable active name.

A reusable runtime operation belongs in the owner’s `src/` and is invoked through the public CLI when a Skill needs it. A script that only one delivered Skill directly executes can live under that Skill’s `scripts/` and travel with it. `scripts/maintenance/` is for developing repo-seed itself. A host workflow must be able to execute using the installed package. Wiki’s `SCHEMA.md` guides an agent reading the content tree. A machine-readable schema belongs in the module when a real validator consumes it. [Wiki contract](../../modules/wiki/assets/pack/.belveth/SCHEMA.md)

<a id="journey"></a>

## CLI and host adoption

Source ownership and host destinations answer different questions. The following figure follows a new Wiki host. The same projected source and destination allow the host to review an upgrade against its local copy.

```mermaid
flowchart LR
    W["Wiki pack"] --> P["只读交付计划<br/>Delivery plan"]
    F["Foundation · OKF"] --> P
    H["宿主配置<br/>Host config"] --> P
    P --> I["init"]
    P --> D["resources diff"]
    I -->|首次创建 / create| C["宿主副本<br/>Host copies"]
    C -->|读取 / read| D
    D --> R["维护者审阅<br/>Host review"]
```

| Public CLI surface | Caller-visible contract |
|---|---|
| `init`, `init --dry-run` | Select first-use defaults or read existing configuration, project resources, preflight, create missing resources and integrate root guidance. The preview is read-only. |
| `lint [path]`, `docs budgets --list`, `change-scope` | Aggregate selected checks and diagnostics, list document budgets or report Git change scope. Each operation exposes what it actually examined. |
| `resources diff [path]` | Compare known static resources with the installed version’s projection. Show `same`, `missing` or `different`. A named path can expose the patch. The root entry has its own preview. |
| `i18n check`, `i18n brief`, `i18n confirm`, `i18n check-prompt`, `i18n merge` | Foundation operations. Confirmation writes reviewed pair records and recovery snapshots. Preserve existing mode, scope and write semantics, including the explicit apply and merge modes. |
| `notes seal --base <commit>` | Notes owns the archive write. The application coordinates preparation, using a trusted pre-change commit. A module with no specialized action can rely on the shared commands. |

The current host selection is `.agents/repo-seed-config.yml` with `checks`. A new docs-only host can start with `init`. Wiki-only selection uses `--checks wiki --pack codebase-wiki`. A listing, if introduced for discovery, should be called `capabilities list` when it includes both Foundation and extensions and should distinguish what ships from what this host selected. A `modules list` would cover extensions only. The initial protocol needs neither command to operate. [Command and selection reference](../../README.md#adopt-modules)

On first use, the maintainer installs the package in an existing repository, previews `init`, then applies it. Foundation preserves the bytes of existing root instructions, creates or appends the selected entry and recognizes an exact repeat. Conflicting or ambiguous instructions and roots with active or retained pairing evidence require review. `--no-agent-entry` preserves the manual handoff. The output identifies the selected rules, the first useful check and remaining host decisions. For Wiki, the agent follows the entry to `<content.dir>/.belveth/SCHEMA.md`, investigates the host and drafts content. [First-use and root integration](../../README.md#root-instructions)

On upgrade, install the chosen package version, inspect `resources diff`, preview missing resources, and merge reviewed differences into local copies. A two-way comparison alone cannot attribute a change to the host or the package. Retired or renamed paths fall outside the current projection and require the release’s migration mapping. An intentionally customized file can continue to show `different`. Scope changes require reviewing existing root guidance and links. Archive state and Git history remain under their domain-specific checks.

Root publication follows resource delivery. A failed preflight leaves the host untouched. A later interruption can leave created or partially written resources. Report the paths and root-write result, recover only files identified as incomplete, then preview and retry. A missing archive manifest in a repository with Notes evidence calls for restoration from trusted history. Only a genuinely new Notes host may initialize an empty manifest. [Root publication](../../foundation/src/adoption/root-integration.ts) · [Notes initialization](../../modules/notes/src/resources.ts)

<a id="seal"></a>

## Notes sealing across two host policies

Consider a primary record `2026-11-14-storage.md` moving from `implemented/architecture/` to `archived/architecture/` under `.agents/notes/`. Notes groups the primary with every same-stem attachment. The host might maintain a Chinese counterpart, retain an old translation as an attachment, or have only the primary. Its module definition and archive Skill are identical in all three cases.

```mermaid
sequenceDiagram
    actor H as 宿主 Host
    participant C as CLI
    participant N as Notes
    participant I as Foundation i18n
    H->>C: notes seal --base BASE
    C->>N: 读取候选与基线 / read candidates
    N-->>C: 原路径、文件组 / paths and groups
    opt 新记录且原路径选中 / new and selected
        C->>I: 校验配对 / check pair
        C->>N: 校验相关正文 / check document metadata
    end
    alt 检查通过 / valid
        C->>N: 校验封存并追加 / verify and seal
        N-->>C: 封存结果 / seal result
        C-->>H: 返回结果 / report result
    else 准备失败 / invalid
        C-->>H: 报告原因 / no seal written
    end
```

The archive workflow first prepares the files. Notes owns the primary’s lifecycle and archive date, the move with all attachments, and repair of active inbound links. When the host has selected bilingual maintenance, its independently loaded Foundation guidance directs the corresponding metadata edit and re-recording of the pair after review. For a selected pair the dates must agree. The seal command consumes prepared bytes. Translation, editorial approval and content generation remain human or agent work.

Notes exposes the original active path, candidate group, trusted baseline and a domain validator for one or more related record bodies. The application tests the original path against the host’s i18n selection, uses the actual candidate bytes to check both texts and their confirmation, and asks Notes to validate the related archive metadata. Archive exclusions therefore cannot bypass preparation. A local manifest entry alone cannot prove a group is already frozen. [Sealing composition](../../cli/seal-notes.ts) · [Notes validator](../../modules/notes/src/archived-agent-notes.ts)

| Case | Required outcome |
|---|---|
| i18n off, or original path outside its scope | Notes checks the primary and seals all same-stem attachments as opaque bytes. A retained translation does not trigger pairing. |
| New group inside the selected scope | A missing counterpart, stale confirmation, invalid structure or mismatched dates stops the write. The maintainer repairs the identified files and retries against the trusted baseline. |
| Already sealed against the trusted baseline | Verify membership and hashes. Changed, missing or late-added attachments fail. Enabling i18n later does not reopen frozen text for translation review. |

The code already places the preparation check in the application layer. Today the Notes Skill and rules also contain their own bilingual branches. The target removes those instructions from the Notes delivery and makes the host’s independent i18n entry sufficient to discover the work. The public module protocol therefore needs neither `supportsI18n` nor a language callback. The composition remains a small, visible dependency of the shipped seal command. [Current archive Skill](../../modules/notes/assets/skills/dsh-archive-agent-notes/SKILL.md) · [Sealing scenarios](../../tests/cli/seal-notes.test.ts)

<a id="extend"></a>

## How to evaluate another knowledge domain

Domain-driven design is useful here as a way to find who can change a fact. A term such as “confirmation” belongs to i18n, “frozen record” to Notes, and “page in the content tree” to Wiki. A candidate deserves a module when a host can adopt a coherent outcome, there is an owner for its rules and artifacts, and removal has a describable effect. Multiple domains may govern different aspects of the same file. A reference link records where a fact is maintained. A mandatory integration must specify the participating operation and when it runs.

The eight governance topics below test the design’s reach. Notes, Wiki and Foundation i18n provide concrete examples. The other boundaries are questions for a future adopter. The list sets no delivery schedule and creates no empty extension directories.

| Question | Possible owner and deciding evidence |
|---|---|
| System facts and contracts | Source and package owners remain authoritative. Wiki can index them. Give a new contract module ownership only if it has its own checked artifact and lifecycle. |
| Decision records | Notes owns the decision lifecycle, supersession and frozen history. A system page can cite a decision without adopting its workflow. |
| Engineering standards | A host owns applicable rules, exceptions and examples. A policy collection with independent adoption and checks could become a module. |
| Incident experience | Incident mechanism, escape cause and follow-up defenses can form a separately maintained record. Link a durable lesson to its engineering rule. |
| Operating and learning guides | The guide owner maintains prerequisites, steps and observable outcomes. Shared writing methods suffice until there is an independent deliverable. |
| Persisted compatibility | The format owner governs schema changes, readers, writers and history. A module becomes useful with concrete historical artifacts and compatibility checks. |
| Bilingual maintenance | Foundation i18n owns pairing rules and recovery. The host selects existing content paths. Counterparts and confirmations live beside the selected document. |
| Website publishing | A publishing module could own a page manifest, routes and resource projection. Source owners retain facts and page content. |

<a id="migration"></a>

## Migration from the current tree

The current release already has separate Foundation domains and Notes and Wiki code. Central CLI selection and guidance, shared asset discovery, package paths and development aliases still encode their names or locations. The proposed work can ship in batches with a baseline, a focused change, an independent review and an attributable commit per batch. [Current architecture](../architecture.md#responsibilities) · [CLI selection](../../cli/main.ts) · [Material discovery](../../foundation/src/adoption/materials.ts)

### Starting point and commit sequence

First record the bilingual design, documentation index and proposal Note in a dedicated documentation commit. Use the pre-refactor revision `47e9347` as the behavior baseline. Build a reproducible installation package from it and prepare an existing host in a temporary repository with root policy, a customized Skill and sealed records. Record the package version, configuration, static resource inventory and hashes of the root and frozen files. Start each upgrade rehearsal from a copy of that initial state. Keep baseline artifacts in the local acceptance directory.

Implement the eight batches below in order. For each batch, Plan defines the observable outcome in the table, Do implements the scoped change, and Check exercises the affected behavior. An independent Fresh Review compares the baseline, actual diff and acceptance criteria. Act resolves findings and reruns affected checks before a dedicated Commit. Close review findings within the batch before starting dependent work.

### Eight implementation batches

| Batch and deliverable | Main changes | Acceptance and Fresh Review focus |
|---|---|---|
| 1 · Module registration and read-only checks | Give Wiki and Notes a `module.ts` and built-in registration in their existing locations. Introduce `id`, `config` and `checks` through their actual callers so configuration parsing and `lint` consume module contributions. Foundation continues to supply docs and i18n. | Compare coverage, diagnostics and exit codes for docs only, Wiki only, docs with Notes, docs with i18n and all capabilities together. Distinguish the first-use docs default from the Wiki default for an existing configuration omitting `checks`. Exercise conflicting selections and paths outside the selected scope. |
| 2 · Adoption, handoff and copy comparison | Connect `assets`, `bootstrap`, `entry` and the Notes `commands`. Share a static projection between `init` and `resources diff` and declare which resources are comparable. Compose root entries from contributions and use the existing integration path for writes. If no selected item contributes an entry, skip root integration and preserve the existing file or its absence. | Wiki OKF and `.belveth` resources are comparable. Host content and the archive manifest stay outside comparison. Initialization requires recovery when an existing Notes tree lacks its manifest, and resource comparison can still complete independently. Check destination conflicts, read-only preview, repeat execution, interrupted root integration and actionable handoff. |
| 3 · Foundation and CLI layout | Move base code, shared materials and their tests into `foundation/`, and command entry and application composition into `cli/`. Update build inputs, package resolution, the release allowlist, root development aliases, type checking and test discovery. Support modules still at their original locations. | A fresh checkout and a tarball installation can run docs and i18n. Compare discovered tests, development links at the root and links from older hosts into the package. Preserve public commands and one editable source for each resource. |
| 4 · Wiki as the first complete module | Bring the Wiki definition, implementation, pack, contract and domain tests together under `modules/wiki/`. Derive resource destinations, root guidance and check scope from the same `content.dir` and explicitly request the Foundation OKF reference. | Initialize and check an installed Wiki-only host with a nested custom content directory. First-use docs and Wiki defaults include Wiki documents. Existing docs.include stays intact. The root entry locates the actual contract. Initialization preserves edited Wiki content and static rule comparison excludes it. |
| 5 · Notes delivery ownership | Bring the definition, lifecycle code, dedicated rules, archive Skill and domain tests together under `modules/notes/`. Bind the specialized seal command at release registration with cross-capability composition in the CLI. Keep the existing Skill names and workflow for comparison during this move. | Adopt monolingual Notes and the full combination from an actual package. Exercise repeated initialization, missing-manifest recovery, trusted baselines and frozen groups. Compare paths, membership, seal hashes and existing customizations across host versions. |
| 6 · Notes operates independently of i18n | Move language decisions out of Notes rules, its archive Skill and handoff. Route bilingual maintenance through the host’s Foundation entry. The CLI uses the original active path to compose pair checks with Notes metadata checks before invoking the Notes seal operation. | Exercise the same Notes workflow with a monolingual host, selected bilingual records, out-of-scope records and retained inactive attachments. A missing translation, stale confirmation or mismatched dates must fail before the manifest write. Frozen groups still use membership and hashes. Follow the root entry with an agent to verify that bilingual duties are discoverable and monolingual archival completes independently. |
| 7 · Skill names and adopted-copy upgrades | Map all nine existing Skills to their destination names, host paths and callers. For each rename, migrate discovery metadata, root guidance, manual invocations, script references and paired copies together. Deliver upgrade instructions for customized hosts. | Upgrade the baseline host, review differences, merge its customizations, migrate old invocations and repeat initialization. Each retired path is accounted for, each Skill has one active discoverable name, and the translation Skill retains explicit invocation. Verify first installation in a fresh host. |
| 8 · Prove module independence and close acceptance | Register a test module that supplies only materials and a check in an isolated checkout. Build a release with the Notes directory and its dedicated command binding physically removed. Update the current architecture, decision records and retained acceptance evidence. | The ordinary module adds only its own directory and a registration and works through adoption, comparison and checks when selected alone. The reduced release builds, packs, installs and runs Foundation and Wiki. Also remove Wiki and its registration and verify that a Foundation-only package builds, installs and runs docs and i18n. The standard release passes full acceptance. Exercise exit constraints separately in a host with frozen history. |

### Verification and recovery

Run project type checking, tool tests and the documentation aggregate for tool changes. Starting with the first physical move, verify the actual tarball and an ordinary checkout so package allowlists, test discovery and document scopes follow the files. Add the relevant Notes, workspace or adoption acceptance for changes to sealing, root instructions or host upgrades. In the final batch run the full project acceptance with `pnpm run test:all` and record the outcome of a real agent completing the task from the root instructions separately. [Project checks](../../README.md#checks-and-scope) · [Full acceptance entry](../../tests/acceptance/all.mjs)

An older host can retain references under `node_modules/@belveth/repo-seed/` after upgrading its package. Before each move, inventory affected targets in the old package and adopted copies. Supply a transitional path or a migration that can run while the old package is available in the same batch and verify that the links resolve. If a rehearsal fails, restore the recorded package version and affected copies, preserve unrelated edits and frozen history, fix the batch and retry from the original state. [Shared asset ownership](../../.agents/notes/implemented/architecture/2026-11-12-shared-assets-ownership.md) · [Package contents](../../package.json)

<a id="acceptance"></a>

## Acceptance by behavior

| Level | Exercise | Pass condition |
|---|---|---|
| Unit | Module IDs, shared dependencies, paths, destination collisions, link projection, check applicability, Notes metadata and i18n content validators | Invalid inputs produce a diagnostic from the owner. Identical named shared assets resolve once. Read-only paths leave host bytes unchanged. |
| Command integration | Exercise docs only, Wiki only, docs with Notes, docs with i18n, and all selected together. Include custom `content.dir`, invalid scopes, damaged archive state and both seal paths. | Output names actual coverage, selected guidance resolves, writes respect baseline and preflight, and disabled capabilities contribute no mandatory reads or rules. |
| Installed-host end to end | Install a tarball into an existing repo with root policy. Preview, initialize twice, follow root guidance, run the first check, upgrade over a customized copy, review differences and recover from an interrupted adoption. | Root bytes and edits survive. A real agent finds the right Skill and rule. Package links and scripts work from the host. A second run preserves matching files. Frozen groups retain identical files and hashes. |
| Module independence | Register a minimal test module with an asset and a check. Build a release excluding Notes and its command binding, then exercise Foundation and Wiki from that package. Keep existing host history in a separate exit scenario. | Adding the test module needs one registration. An omitted module’s implementation and materials can be physically absent. Other capabilities work. Removing a module from a build never authorizes removing a host’s frozen data. |

Deactivation is a host decision with data prerequisites. A host retaining frozen Notes keeps their trusted-baseline verifier and public foundation. Leaving active i18n may retain inactive attachments and recovery snapshots. Rejoining requires scope review, restoring the reviewed baseline where needed, reconciling both sides and confirming named pairs. Packaging, link checks and structural validation can establish mechanical behavior. Editorial review and an actual agent walkthrough establish whether the guidance works for a reader. [Notes and i18n independence](../../.agents/notes/implemented/architecture/2026-11-12-notes-i18n-independence.md) · [Installed-host evidence at baseline](../records/user-journey/acceptance.md)
