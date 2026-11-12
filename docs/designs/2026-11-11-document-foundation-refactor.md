---
description: "Design foundation capabilities, host configuration and Wiki/Notes modules with behavior-preserving migration."
---

# Repo Seed document foundation refactor

English | [中文](2026-11-11-document-foundation-refactor.zh.md)

## Summary

Maintainers use this plan to collect document formats, cross-cutting i18n, document/Skills checks, configuration and resource delivery into foundation inside the existing package. Wiki and Notes live in modules and consume foundation; host configuration selects enabled checks, policy values and bilingual paths. Each migration batch preserves host content and unrelated files, public commands and check behavior and receives its own validation.

- Date: 2026-11-11.
- Status: implemented; batches 0–8 and unfiltered combined acceptance are complete. Verification and limits belong to the [implemented decision](../../.agents/notes/implemented/architecture/2026-11-11-document-foundation-refactor.md).
- Source baseline: `c474ff0da5b59c6c30a7f00ac8ae7ef3318440e1`.
- Decision owner: [shared document foundation decision](../../.agents/notes/implemented/architecture/2026-11-11-document-foundation-refactor.md).
- Current implementation: [architecture](../architecture.md) and [package contract](../../packages/repo-seed/README.md); product goals remain in the [MVP design](2026_10_16-01-BelVeth-MVP知识维护设计.md).

Subsequent internal ownership follows the implemented [six-domain design](2026-11-11-foundation-domain-refactor.md); this record retains its original source baseline and migration plan.

Current delivered documentation follows the [document-bundle retirement](../../.agents/notes/implemented/simplification/2026-11-11-optional-document-bundles-retirement.md). This design retains its source basis and the acceptance evidence from that refactor.

## Table of Contents

- [Scope and success criteria](#scope)
- [Target dependencies and ownership](#architecture)
- [i18n scope and activation](#i18n-scope)
- [Target layout and migration map](#layout)
- [Parsing, protocols and delivery](#contracts)
- [Implementation batches and validation](#delivery)
- [Decision relationships and trade-offs](#decisions)

<a id="scope"></a>

## Scope and success criteria

This refactor changes internal ownership, direct calls, test placement and active documentation within one `@belveth/repo-seed` package. Foundation must not import modules or the command boundary. It owns reusable configured operations; Wiki and Notes move into `src/modules/` and retain their domain rules. Host configuration owns actual scopes and policy values. The i18n protocol belongs to foundation and supports multiple upper capabilities. Resource adaptation stops depending on i18n for Git blob hashes; Notes and i18n share one hash implementation.

Success requires equivalent public commands, scope/policy semantics, document diagnostics, pairing/seal formats and safety boundaries, with testable dependency direction. Runtime configuration is consolidated through an explicit format migration; configuration errors name the unified file and section. Installed internal source and launcher paths also change through the explicit migration below; host locations other than the retired standalone configuration files stay stable, while affected links and pairing records are updated. Existing independent installation, workspace recovery, Notes lifecycles and all 26 adoption combinations and 74 lifecycle scenarios remain valid. Counts identify the expected scenarios; they do not replace assertions.

Separate npm packages, plugin interfaces, service containers, a universal document object, parser convergence, dependency upgrades and document/confirmation/seal data migration are outside this scope. Substantive Wiki content, maintenance-commit indexing and new product commands retain their separate MVP acceptance. The architecture diagram must not introduce mandatory OKF fields into Notes or ordinary bilingual documents.

<a id="architecture"></a>

## Target dependencies and ownership

The target source has two implementation owners: foundation provides reusable configured capabilities, and modules contains Wiki and Notes. The CLI selects ordinary calls and presents results. Host configuration supplies the actual ranges and policy values.

```text
host .agents/repo-seed-config.yml → foundation/config → selected scopes and policies

CLI: arguments, presentation, exit codes and fixed wiring
  ├─ foundation: configured checks, Skills metadata, i18n and resources
  └─ modules/wiki, modules/notes → foundation

CLI supplies selected ordinary calls → foundation/checks/run.ts → results
assets → foundation/resources → host files
```

### Foundation

Foundation owns Markdown parsing, Frontmatter boundaries, links, document IDs and Markdownlint; YAML reading and source positions; Schema compilation and validation; OKF format rules; bilingual pairing, review, confirmation, recovery and merge; project-document checks; Skills invocation-metadata checks; configuration loading; and resource reading, adaptation and initialization. Repository access and diagnostics supply the shared supporting mechanisms.

The project-document checks move into `foundation/checks/docs/`: scope evaluation, link exemptions, hard-wrap enforcement, budgets and finding construction are reusable configured behavior. `foundation/skills/` checks invocation metadata; it does not execute Skills or introduce an agent runtime. `foundation/config/` owns the existing root configuration and configuration-file access constraints. Specialized configuration-section validation stays with its consuming capability, so config does not import i18n, checks or modules. `foundation/resources/` reads Pack trees, adapts resource links and applies the existing plan of missing files. Wiki/Notes-specific content-root mappings and resource selection remain with their modules, using the existing file-map representation.

Foundation operation entries receive an explicit project root and may load the configuration they need through foundation code. Cached checks and merge preserve their input-plane rules. The unified YAML must be syntactically valid; a standalone i18n operation validates its own section without requiring unrelated Wiki settings. Pure format parsers do not load project configuration; importing any capability does not run checks or write files, Git refs or configuration. CLI argument parsing and text/JSON rendering stay at the command boundary. There is no separate operations layer or i18n application facade.

Repository and diagnostics stay below format and higher configured capabilities. OKF uses Markdown/YAML, Schema and diagnostics; i18n uses Markdown, repository access and diagnostics without importing OKF or modules. Checks, Skills, configuration and resources use these mechanisms without acquiring Wiki or Note lifecycle rules. Existing rule arrays and explicit ordinary functions are sufficient; no plugin discovery, provider registry, service container or universal document object is introduced.

### Modules and CLI composition

| Owner | Responsibilities | Foundation use |
|---|---|---|
| `modules/wiki/` | Content root, Wiki defaults, Schema mappings, check order, aggregation and Wiki-specific resource selection | Markdown, YAML, Schema, OKF, config, resources and diagnostics; configured paths can use i18n |
| `modules/notes/` | Classes, status/sections, supersession, lifecycle, trusted archive baselines, seals and Notes-specific resource selection | Repository, config, resources and diagnostics; configured paths can use i18n without adding Markdown/OKF parsing to lifecycle checks |
| `foundation/` | Reusable format, checking, bilingual, metadata, configuration and delivery behavior | Direct internal calls with no imports of modules or CLI |
| `cli.ts` | Parameters, selected fixed calls, package-path inputs, rendering and exit codes | Direct calls to foundation and the two modules; no content rules |
| Host `.agents/repo-seed-config.yml` | Enabled checks, actual paths, exemptions, limits and bilingual scope | Data consumed by the corresponding foundation capability |

For aggregate lint, the CLI assembles the existing finite check selection in configured order and supplies ordinary operation functions to `foundation/checks/run.ts`. The runner executes them independently and aggregates results, including functions supplied for Wiki and Notes; it does not import, discover or register modules. This retains explicit composition without making foundation depend on modules or moving all lint policy into the CLI. Shared i18n checking runs once per selected pair.

`checks: docs` retains its current name and composition, including links, wrapping, budgets and Skill metadata. `skills` is not a new public check name. Repository globs and OKF `appliesTo` retain different semantics; configured document scope, module scope and bilingual scope remain distinct.

### Configuration files

Use `.agents/repo-seed-config.yml` as the single runtime configuration file. Move the old `.agents/config/config.yml` entry and consolidate the three JSON manifests into it, preserving root `checks`, `content`, `pack` and `schemas` meanings and adding `docs` and `i18n` sections. Configuration-loading code belongs to `src/foundation/config/`, while a host's values remain in its project root.

| Current input | Unified location |
|---|---|
| Existing `.agents/config/config.yml` fields | Existing root keys in the new file |
| `docs/markdown-scope.manifest.json` | `docs.include` and `docs.ignore` |
| `docs/doc-budgets.manifest.json` | `docs.budgets`, preserving each path and ceiling |
| `i18n/translation-pairing.manifest.json` | `i18n.include`, `ignore`, `excluded` and optional `terminology` |

The following format illustrates scope selection; it does not replace this repository's actual scope:

```yaml
checks: [docs, notes, i18n]

docs:
  include: ["README*.md", "AGENTS.md", "docs/**/*.md", "wiki/**/*.md", ".agents/notes/**/*.md"]
  ignore: [".agents/notes/archived/**"]
  budgets:
    AGENTS.md: 1950

i18n:
  include: ["wiki/**/*.md", "docs/guide/**/*.md"]
  ignore: ["wiki/vendor/**", "wiki/generated/**"]
  excluded: ["wiki/AGENTS.md"]
```

The file is consolidated; scopes remain independent. `docs.include` controls document checking and `i18n.include` selects English anchor paths for active pairs. Preserve each glob grammar, exclusion rule, budget and terminology path. No duplicate per-module enable flag, file inheritance, secondary override source or new configuration command is needed. One file broadens the effect of syntax errors or merge conflicts across readers; use ordinary Git merging and explicit validation without a custom configuration merge driver.

Foundation config reads YAML from the explicitly selected worktree/index plane and supplies section data. Each consuming capability validates its own section; config does not import all validators or modules. Shared YAML syntax must be valid, but an independent i18n operation does not require unrelated Wiki settings to be complete. Commands that do not consume runtime configuration gain no new file prerequisite.

### Configuration migration and ownership

Consolidation is an explicit configuration-format change, separate from source relocation. Preview the lossless combination of the existing four inputs, preserve host edits and report conflicts instead of overwriting them. Validate the converted configuration with the new tool in an isolated host copy, then create the new host entry and retire the old YAML entry and three JSON manifests in the same batch. The completed host has one authoritative file; the old YAML entry or JSON manifests receive an actionable migration error rather than silent fallback, merging or continued ownership. Do not add a permanent compatibility reader or a general migration framework.

The shared file belongs to foundation. Withdrawing i18n changes its section and the relevant check selection after resolving bilingual obligations; it must not delete the file or another capability's settings. Adoption inventories, conditional links and actual exit/readoption tests must follow section ownership, not use file existence as proof of i18n adoption. Cached checks read the unified file from the index; merge preserves its existing index/worktree selection and fails on unresolved or invalid selected configuration rather than borrowing another plane.

The delivered default comes from one `assets/foundation/repo-seed-config.yml` template, replacing the three JSON templates. Initialization assembles this template and selected host/module values once; it must not create a root config and then overwrite it while copying generic materials. Reinitialization preserves existing host configuration, and partial adoption/withdrawal edits only the applicable sections. No second material inventory or template engine is introduced.

Configuration values remain separate from format contracts and lifecycle evidence. Document pairing sidecars, snapshot refs, actual Notes, frozen archives and seal manifests keep their existing locations and formats. They are data, not sections to inline into this file. Remove the old `.agents/config/` directory only if it becomes empty; retain unrelated material such as the Wiki format contract. The example does not alter this repository's currently declared bilingual obligations.

<a id="i18n-scope"></a>

## i18n scope and activation

i18n is a foundation capability that upper modules can use independently. Using it for Wiki does not force Notes, Skills, source comments or every Markdown document to become bilingual. Runtime ownership, a CLI command group and an optional delivery-resource group describe different concerns: retaining `repo-seed i18n` and the current i18n adoption materials does not require an upper-level i18n domain.

The `i18n` section in `.agents/repo-seed-config.yml` becomes the single owner of active bilingual scope. Module-wide activation means including that module's actual document paths; finer activation includes a subtree or file. A custom Wiki root must use its configured real path. Do not introduce parallel `modules` switches, infer content ownership from `checks`, or activate every document merely because foundation is installed. Named module shortcuts can be reconsidered when actual configuration use requires them.

The unified example above enables Wiki and selected guides while leaving Notes outside active bilingual maintenance. Module-wide selection still means its actual document paths.

| Selection | Meaning |
|---|---|
| Matches `include`, without `ignore` or `excluded` | Require the complete `.md`, `.zh.md`, `.i18n.yaml` set and existing pairing rules |
| Outside `include`, or matched by `ignore` | No active pairing checks; existing artifacts may remain where the owning content policy permits |
| Matches `excluded` within the scanned scope | A pairing-format exemption: the translation and sidecar must be absent; entries are exact files or directory prefixes, not globs |
| `i18n` selected in `repo-seed-config.yml` `checks` | Run the configured bilingual check in aggregate lint; this is execution selection, not content scope or an architectural module declaration |

Foundation configuration and i18n entries supply one resolved scope to lint, explicit check/confirm/brief, language-aware links and merge; the CLI selects operations without a separate application facade. Preserve each operation's existing input-plane rules: cached checks read the index configuration, and merge retains its index/worktree selection. A narrowed lint request intersects the requested paths with bilingual scope and checks each pair once. Explicit operations reject out-of-scope pairs. Turning off aggregate checks must not implicitly cancel a host's bilingual obligations.

Range contraction does not delete or reconfirm content, remove snapshot refs or register/unregister Git drivers. Existing bilingual Notes follow the [Notes/i18n independence decision](../../.agents/notes/implemented/process/2026-09-22-notes-i18n-decoupling.md) before withdrawal: commit reviewed pairs, remove active translations and sidecars, repair links, and preserve frozen history. This repository keeps its currently declared bilingual obligations; the example is a host configuration illustration, not a scope change here. No new language-pair format or automatic translation service is introduced.

<a id="layout"></a>

## Target layout and migration map

The source separates foundation capabilities from product modules. Foundation retains the seven format/support groups and adds configured checks, Skills metadata, configuration and resources. No separate root checks, skills, operations or i18n implementation remains. File names below are targets, not claims that the migration has shipped.

```text
packages/repo-seed/
├─ assets/                           existing host rules and templates
└─ src/
   ├─ foundation/
   │  ├─ markdown/                   parsing, links, IDs and Markdownlint
   │  ├─ yaml/                       data reading and source positions
   │  ├─ schema/                     compilation, dialects and validation
   │  ├─ okf/                        knowledge-format rules and execution
   │  ├─ i18n/                       configured bilingual operations and examples
   │  │  └─ merge-translation-pairing-driver.sh
   │  ├─ checks/
   │  │  ├─ run.ts                  independent execution and result aggregation
   │  │  └─ docs/                   scope, links, wrapping and budgets
   │  ├─ skills/                     invocation-metadata checks
   │  ├─ config/                     host configuration loading and validation
   │  ├─ resources/                  Pack reading, adaptation and initialization
   │  ├─ repository/                 paths, discovery and Git blob hashes
   │  └─ diagnostics/                positions, diagnostics and operation results
   ├─ modules/
   │  ├─ wiki/                       Wiki scope, defaults and orchestration
   │  └─ notes/                      Note lifecycles and frozen-history checks
   ├─ cli.ts                         command boundary and fixed composition
   └─ package-path.ts                package location shared by src and dist
```

| Current owner | Target and treatment |
|---|---|
| [markdown/markdown.ts](../../packages/repo-seed/src/foundation/formats/markdown.ts) | Move to `foundation/markdown/parse.ts`, preserving parsing results and source offsets |
| [markdown/verify-md-links.ts](../../packages/repo-seed/src/foundation/checks/docs/verify-md-links.ts) | Keep configured checking in `foundation/checks/docs/`; extract existing pure anchors, slugs and link structure into `foundation/markdown/links.ts`, retaining source order and positions |
| `markdown/markdown-scope.ts`, `conditional-links.ts`, `verify-md-wrap.ts`, `verify-doc-budgets.ts` | Move to `foundation/checks/docs/`; retain existing manifest semantics, exemptions, ceilings and per-check caches |
| [repository/repo-files.ts](../../packages/repo-seed/src/foundation/workspace/files.ts) | Move to `foundation/repository/files.ts` without replacing existing glob semantics |
| The four current runtime configuration files | Consolidate into `.agents/repo-seed-config.yml` with `docs` and `i18n` sections in the dedicated format-migration batch; update all readers, templates, inventories, conditional links and active instructions |
| Pure path functions and `yamlData` in [config.ts](../../packages/repo-seed/src/modules/wiki/config.ts) | Move to `foundation/repository/paths.ts` and `foundation/yaml/parse.ts`; move configuration schema, compatible defaults and retired-root rejection into `foundation/config/` |
| [result.ts](../../packages/repo-seed/src/foundation/result.ts) and generic diagnostic types | Move to `foundation/diagnostics/result.ts` and `types.ts`, updating all consumers while retaining public results and distinct internal/public positions |
| i18n/Notes `gitBlobHash` and resources' cross-domain hash import | Consolidate in `foundation/repository/git-blob.ts`; snapshot refs remain in the i18n protocol, while archive SHA-256 remains Notes-owned |
| i18n pairing, record, links, units, terminology, brief, prompt, Git and merge implementations | Move reusable behavior into `foundation/i18n/`; retain strict sidecars, snapshot refs and explicit write semantics as part of this capability |
| Host-manifest reads, terminology defaults and packaged prompt-example inputs inside existing i18n tools | Load the selected scope through foundation config/i18n using an explicit project root; the CLI parses options and supplies package paths. No separate operations file remains |
| Skills metadata checker | Move to `foundation/skills/`, preserving its source, diagnostics, current default roots and selection through `checks: docs` |
| Root `lint.ts`, `seed.ts`, `resources.ts`, `pack.ts` | Move reusable execution/aggregation to `foundation/checks/run.ts`, and Pack reading, adaptation and initialization to `foundation/resources/`; CLI supplies fixed calls and modules supply their domain resource plans |
| Existing i18n READMEs, merge setup and eight prompt examples | Move with the capability to `foundation/i18n/`; keep example bodies byte-identical, update links, package-relative lookups and the declared language scope |
| Existing shell merge driver | Move with its capability to `src/foundation/i18n/merge-translation-pairing-driver.sh`; update the bundled-CLI location and explicit Git setup instructions. Existing package `src` selection includes it |
| Wiki `frontmatter.ts`, `frontmatter-validate.ts`, `applies-to.ts`, `doc-extensions.ts` | Place boundaries in `markdown/frontmatter.ts`, validation in `schema/validate.ts`, document-ID matching in `markdown/document-id.ts`, and extensions in `markdown/extensions.ts`; put YAML syntax/field locations in `yaml/positions.ts`, preserving differing parser constraints |
| Wiki `markdown-config.ts`, `markdownlint-runner.ts` | Move to `foundation/markdown/lint/config.ts` and `run.ts`; keep defaults in `modules/wiki/default-config.ts` |
| Wiki `okf-*`, `okf-frontmatter/`, `okf-project/`, `rules/`, `reserved-docs.ts` | Move to `foundation/okf/`, retaining IDs, fixed arrays, scopes and execution failures |
| [wiki/types.ts](../../packages/repo-seed/src/foundation/formats/diagnostics.ts) | Split diagnostics, Markdownlint, Schema and OKF types by actual consumers; do not promote old presentation types into a public API |
| [wiki/lint.ts](../../packages/repo-seed/src/modules/wiki/lint.ts) and remaining Wiki-specific source/docs | Move to `modules/wiki/`; retain scope, defaults and orchestration while consuming foundation |
| Existing Notes source and module docs | Move to `modules/notes/`; retain protocols and trusted-baseline checks. Actual Notes, archives and seal manifests do not move |
| Tests | Shared and policy tests follow `tests/foundation/`; Wiki/Notes tests follow `tests/modules/wiki/` and `tests/modules/notes/`. Outer acceptance retains its existing responsibility |

The supporting repository and diagnostics groups contain only actually shared mechanisms. Git blob hashing belongs to repository access; snapshot-ref policy remains in i18n. `appliesTo` matches extension-free document IDs, so it belongs with Markdown document identity and is reused by Schema and OKF; it must not be merged with repository-path globs. Markdownlint execution and native configuration are one Markdown subcapability. Do not add a generic `core`, `common` or `utils` directory, a root barrel or new public interfaces merely to fill this tree.

Every move updates imports, direct consumers, embedded-script URLs, active documents and pairing records in the same batch. The final source root contains foundation, modules, CLI and its package-location anchor. There are no old top-level i18n, Wiki, Notes, checks, Skills or operations implementations. Foundation has the only bilingual implementation; configured entries load their inputs directly. Module docs/examples and the i18n Git launcher follow their capability owner; one adapter does not require a separate package-level `bin/` directory. Temporary delegates support atomic migration only and do not qualify as the completed target.

<a id="contracts"></a>

## Parsing, protocols and delivery

### Parsing compatibility

[General Markdown parsing](../../packages/repo-seed/src/foundation/formats/markdown.ts) uses `fromMarkdown + GFM`; the [OKF runner](../../packages/repo-seed/src/foundation/okf/run.ts) uses `unified + GFM + YAML Frontmatter`. The same Frontmatter can produce different nodes, headings and links in those pipelines. Retain both semantic entries in this refactor; do not introduce a universal document object or switch every consumer to one parser.

Configuration YAML reading, Frontmatter syntax checks and field locations retain their error policies and options. In particular, [i18n sidecars](../../packages/repo-seed/src/foundation/i18n/translation-pairing-record.ts) retain the strict protocol of two Markdown filenames and two 40-character hashes; generic YAML parsing must not replace it. Notes status and sections keep their own text-format checks.

Built-in OKF fields continue to ship as code, while Markdown contracts remain instructions for people and agents. `.agents/config/okf` in `okf-frontmatter/paths.ts` is currently an internal input label, not a host directory to create. The refactor introduces no Schema generator; removing unused labels or exports requires separate targeted evidence and is excluded from placement batches.

### Observable behavior

Retain arguments, finite `checks`, defaults, local scope and 0/1/2 exit meanings. Public diagnostic `file`, `source`, `code`, `severity`, `message`, one-based lines/columns, actual coverage and ordering remain equivalent. Internal ranges remain zero-based, with conversion at the existing boundary. Failure `path/base` stays distinct.

YAML syntax findings still prevent OKF and Schema checks for that document while Markdownlint remains independent. Configuration and Schema compilation failures still precede document checks. Rule exceptions remain execution failures; aggregation retains prior findings and other domains' results. Refreshing golden output cannot resolve an unexplained diagnostic difference.

Read-only operations preserve content, index, refs and Git configuration. Explicit confirm, apply, merge and seal keep their existing write scope. Code movement does not reconfirm host pairs, recompute old seals or register Git drivers. Notes history protection can still run globally for a local lint request.

### Installation and resources

Keep the package identity, `repo-seed`, `dist/cli.js`, Node requirement and single-package delivery. Use the 116 baseline `assets/` resources to audit scope. The three old configuration templates are replaced by one unified template, and the new `.agents/repo-seed-config.yml` becomes its sole generated destination. Other host-delivered locations stay stable; only scoped configuration changes, relocated links and corresponding bilingual records change, while unrelated resource bodies remain byte-identical. The scoped diff must identify every such change. The [shared contract](../../packages/repo-seed/assets/foundation/references/okf.md), Wiki Pack and docs/.agents host mapping need not mirror code layout. Preserve AST-based resource link adaptation and delivered-version sidecar calculation without another material inventory or template engine.

The merge launcher belongs at `src/foundation/i18n/merge-translation-pairing-driver.sh`; its stable installed location resolves `../../../dist/cli.js` and retains the existing unavailable-runtime conflict behavior. Git registration can name that file directly, so no package-level bin directory, added file group or npm command is needed. This shell process entry may launch the bundled CLI; the TypeScript implementation still obeys the source-import direction and receives package paths explicitly. Canonical i18n source/docs links target `src/foundation/i18n/`, and the eight runtime examples move to `src/foundation/i18n/examples/translation-prompt/` with their bytes unchanged. Golden prompt JSON remains unchanged. Pure tests remain outside the installed package, and real tarball installation must match current corresponding source and resources.

This is an explicit installed-path migration. Existing Git configuration can contain the old shell path, and previously delivered Markdown can link to old source paths. Update shipped setup instructions and templates, test both a fresh installation and an upgrade from the baseline package, and document how an existing host changes its own registration and refreshes affected links. Preserve unrelated Git configuration and attributes; package initialization must not silently rewrite them. Keep the old installed version until its host registration is migrated. CLI names, driver keys, pairing records, snapshot refs and seal formats do not change. The final design does not promise compatibility for old deep source paths or retain `src/i18n/` indefinitely; an unresolved known registration must be reported as a migration gap.

[package-path.ts](../../packages/repo-seed/src/package-path.ts) serves source and bundle execution and remains at the src root. The CLI supplies its resolved package/assets paths to foundation. Move seed behavior into `foundation/resources/` and replace seed's current `import.meta.url` asset lookup with that explicit input; do not change relative parent counts after moving the file or make foundation import the root anchor. Public CLI entries remain compatible; the known source/launcher paths identified above require migration. Unknown deep imports of internal source files have no compatibility promise. Resource links into the former `src/notes/` and `src/wiki/` homes must also follow the new `src/modules/` homes wherever they remain valid.

Preserve license attribution, sealed Note bytes/locations/manifests, confirmed Git objects/refs and historical citations' commit/original-path/fragment. Source history retains its existing archive revisions without refreshed import hashes or restored working copies. Frozen Notes keep historical source links unchanged; their targets are read at the corresponding Git revision rather than restored as current-source copies.

<a id="delivery"></a>

## Implementation batches and validation

Use preparation stage 0 followed by eight implementation batches. Each batch must leave a buildable, testable checkout with its actual consumers, documentation and delivery paths working. Passing depends on the current batch's evidence, not a later cleanup. Implementation follows this execution plan; completed batches are recorded in the decision owner.

### 0: Prepare the baseline

Record the current HEAD, design-content hash, staged/unstaged/untracked work and the scope of preserved user edits. Do not require a clean checkout or hide those edits through a reset or stash. Record the actual environment and save a baseline tarball, installed source/resource inventory, representative positive/negative CLI diagnostics and the four current configuration inputs. Preserve hashes for attribution, frozen Notes/manifests and runtime-example bodies, plus confirmed objects, snapshot refs and the trusted archive baseline.

Prior reports can establish baseline behavior only when their source, configuration and environment match; they cannot validate later code. Refresh missing baseline evidence with focused checks rather than automatically running the full suite. Record whether preserved edits participate in a run. Keep routine evidence under `packages/repo-seed/.artifacts/`. Selected historical results follow the [engineering record](../records/local-validation/acceptance.md#history). Create no empty interfaces, directories or process-only commits for preparation.

### The PDCA cycle for every batch

| Step | Required outcome |
|---|---|
| Plan | Name the files and consumers, allowed observable changes, protected data, focused cases and completion criteria before editing. Treat the preserved working tree as part of the execution context. |
| Do | Move real implementations and their required types together; update direct imports, embedded URLs, manually copied runtimes, failure-injection paths, active docs and pairing records in the same batch. Introduce explicit package-path inputs when their first moved consumer needs them. |
| Check | Run required checks and the batch-specific outer evidence below. A fresh review context that did not implement the batch reviews the final diff and actual logs, dependency direction, scope, compatibility and persistent-data guarantees. Record findings and missing coverage. |
| Act | Resolve blocking findings, return to implementation/verification when changes require it, and refresh the review for the revised diff. Record the batch result, verify staged paths and content against its manifest, then make a scoped commit. Preserve unrelated edits and their staging, including edits in the same file. |

A batch is complete only when its positive cases, meaningful negative cases, required outer checks and Fresh Review are closed without an unexplained difference or uncovered requirement. Commit that state before starting the next batch. Unused abstractions, copied implementations, placeholders and permanent forwarding trees do not count as intermediate completion.

### Batch boundaries and extra checks

Batches 1–5 retain the current four-file configuration protocol. Batch 6 switches readers, template/writer, hosts and adoption together to `.agents/repo-seed-config.yml`; batch 7 finishes remaining source ownership and CLI composition. A path or package-input prerequisite moves with its first consumer, rather than waiting for batch 7. Source batches run the common checks below; the table names additional outer checks and batch-specific assertions.

| Batch | Changes that must land together and completion condition | Extra evidence beyond common checks |
|---|---|---|
| 1: Shared mechanisms and config-code placement | Put real diagnostics/results, path/discovery and the single blob hash in foundation; relocate the existing config loader without changing its old input protocol; update every consumer and establish import/cycle tests | `test:acceptance:workspace`; path boundaries, globs, defaults/retired-root rejection, read-only behavior and unchanged Note/pair hashes |
| 2: Markdown/YAML and configured checks | Extract existing parsers/positions and required types; place document policies in `foundation/checks/docs/` and metadata in `foundation/skills/`; retain current manifest readers, exemptions and parser distinctions | Links/anchors/escapes, physical positions, budgets, metadata selection and partial-scope behavior; install acceptance also runs if the actual diff changes a shipped path or resource link |
| 3: Schema, OKF and Wiki | Move generic validation/native Markdownlint/rules and their types into foundation, and remaining Wiki source/docs/tests into module ownership; defaults and content-specific scope remain with Wiki | `test:acceptance:package`; four Schema dialects, constraint composition, native inheritance/boundaries, document IDs, indexes/logs, MDX, rule exceptions and exact diagnostics |
| 4: i18n and the Git entry | Move protocols/docs/eight examples and the shell driver into `foundation/i18n/`, keeping its old scope input until batch 6; CLI supplies package paths as soon as moved prompt code needs them; update shipped links, dynamic runtime copies and driver instructions now | `test:acceptance:package` plus filtered Guide/i18n and bilingual Notes adoption cases; exact prompt output, scope/deduplication, cached reads, confirmation/recovery, real merges, unavailable-runtime conflicts and explicit baseline-host driver migration |
| 5: Notes module | Move executable Notes source/docs/tests into `modules/notes/`; update active links and dynamic paths while leaving actual Note data, archives, manifests and seals in place | `test:acceptance:notes` in both supported language modes and `test:acceptance:package`; discovery, lifecycle, trusted baselines, local-lint global history protection, restoration and frozen-byte equality |
| 6: One runtime configuration | Switch all readers and section validators, the single assets template, initialization's config writer, host inputs, instructions/skill copies, conditional links and adoption inventories together; create the new entry and retire all four old files while preserving values and shared-section ownership | `test:acceptance:package`, `test:acceptance:workspace`, `test:acceptance:notes` and filtered new/existing public, monolingual Notes, bilingual Notes and full-adoption cases; lossless values, invalid/missing sections, actual index/worktree selection, fresh/reinit, exit/readoption, dual-source rejection and unchanged confirmations/seals |
| 7: Remaining resources and CLI composition | Relocate the remaining Pack/read/adapt/init implementation and extract the actual result runner; CLI supplies fixed module calls and resource plans, preserving config order, aggregation and package-root inputs; remove old executable roots without an operations facade or package bin directory | `test:acceptance:package`; raw-source/bundle location, dry-run/reinit, actual tarball source/resources, preserved literal examples, selected-call failure aggregation and absence of upward imports/duplicate implementations |
| 8: Full rehearsal and decision closure | Verify the final source/configuration/delivery combination, preserve the existing scenario identities and finish current architecture/decision records according to actual results | One unfiltered `test:all`; retain all existing 26 adoption cases and 74 lifecycles, report added cases separately, inspect aggregate coverage and protected hashes, and validate documentation-only state/link updates afterward |

Batch 6 is a configuration-format change; it cannot leave initialization, shared-file ownership or host recipes broken for batch 7 to fix. Build the new CLI first with `build:cli`, validate conversion in an isolated host, then switch this repository and run checks with that new build. Conversion covers roots and section values in their original order, partial adoption and the new default template. Old files receive migration errors after this switch; earlier batches continue using the old protocol without a dual-source fallback.

### Verification selection and release conditions

Every source/tool batch runs the repository-required type and tool checks; changed documentation runs its aggregate. The current commands are:

```sh
pnpm run lint
pnpm run test:tools
pnpm run test:docs
```

`test:tools` builds the CLI and includes Node and Vitest cases. Focused cases supplement these requirements. Commands named in the table run from the repository root through `pnpm run`. When a batch changes installed source locations, package-relative paths, resource links or a launcher, real package acceptance belongs to that batch; it must not be deferred to final delivery. Add a consumer check when the actual diff affects another consumer beyond the planned scope.

Filtered adoption uses the existing `SEED_ADOPTION_CASES` input. Batch 4 can select `new-guide-i18n`, `existing-guide-i18n`, `new-notes` and `existing-notes`; batch 6 also includes `new-public`, `existing-public`, `new-notes-mono`, `existing-notes-mono`, `new-full` and `existing-full`. Reports must list actual matches; an empty selection is no evidence. A filtered report cannot establish the full matrix. Remove that filter before final `pnpm run test:all`.

Keep disabled-implementation and removed-declaration negative controls, with precise restored rule/source diagnostics. Check existing hidden consumers: esbuild exception injection, installed-bundle function mutation, merge tests' copied runtime, Notes-inventory URLs and source/example resource links. Test the shell driver against both an available bundle and unavailable runtime. A config move must not bulk-confirm pairs, alter old snapshot refs or register a host Git driver automatically; explicit merge/confirm writes retain their documented scope.

Dependency tests start in batch 1 and run with each batch. They inspect runtime/type imports and cycles, prohibit foundation imports outside foundation or into tests, keep repository/diagnostics below format capabilities, and keep OKF and i18n independent. Modules do not import each other or CLI/package-location code. Required types move atomically with their lowered consumer. The generic runner executes supplied ordinary functions without importing modules; dynamic shell/process and installed paths are proved by outer checks rather than the import test alone.

Final `test:all` covers docs, type/tools, workspace, Notes, adoption and package checks through the existing aggregate. Do not rerun its individual checks merely to restate the same passing evidence. After it passes, state-only decision moves, inbound-link updates and pairing records run documentation checks; changed source, configuration or delivered resources invalidate their affected evidence and require appropriate reruns. Fresh Review examines the final diff and these actual results before commit. Documentation and lifecycle results do not establish semantic translation quality, other platforms or remote CI.

### Evidence, stop conditions and rollback

Each batch records its input/content hashes, file manifest, allowed behavior differences, command results, matched cases, skipped/uncovered coverage, before/after protected hashes, Fresh Review outcome and commit ID. Routine logs and receipts stay in the ignored batch directory. Summaries retain `passed`, `failed` and `uncovered`; a missing report, unexpected skip or zero matching cases cannot be green. Existing pairing/seal formats and document diagnostics remain equal, while batch 6's declared config-path/section errors change deliberately.

Stop the current batch for an undesigned parser/resource difference, changed rule ID/location, host-data mutation, invalid trusted baseline, seal mismatch or unresolved review blocker. Diagnose and repair the batch or undo only its changes. Do not refresh golden output, relax assertions, rewrite frozen records, reset unrelated work or create a half-working commit to continue. Repair or reverse committed batches through normal follow-up commits. Source that already moved must not require a later batch to restore its imports, examples, resource links or installed entry.

### Design validation boundary

This plan is grounded in current source, configured scripts, outer runners and their adoption filters. Read-only experiments already checked parser differences and lossless configuration conversion; configuration support is verified separately during implementation. The original design revision validated bilingual documentation only. That evidence did not establish implementation checks or final acceptance; batch execution now records its own evidence separately.

<a id="decisions"></a>

## Decision relationships and trade-offs

| Existing decision | Relationship after design approval and implementation |
|---|---|
| [Wiki runtime ownership](../../.agents/notes/implemented/architecture/2026-11-10-wiki-runtime-ownership.md) | Replace the old root Wiki source home with `modules/wiki/` and generic formats with foundation; retain orchestration, diagnostics, attribution and explicit consumer migration |
| [Script responsibilities](../../.agents/notes/implemented/process/2026-09-22-script-responsibility-layout.md) | Partially replace Markdown/repository source locations; retain repository-only tools/tests, direct calls and host protection |
| [Unified CLI](../../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.md) | Retain one package, finite check selection, one resource source, explicit hosts and safe exit |
| [Fixed MVP proposal](../../.agents/notes/proposed/architecture/2026-10-16-belveth-mvp-integration.md) | Place i18n in foundation while retaining the fixed product composition, substantive Wiki content and maintenance-index acceptance |
| [Notes/i18n independence](../../.agents/notes/implemented/process/2026-09-22-notes-i18n-decoupling.md) | Retain optional active bilingual maintenance, equal language authority, explicit withdrawal/readoption and frozen-history protection |
| [Test maintenance](../../.agents/notes/implemented/testing/2026-11-10-test-maintenance-scope.md) and [source/test separation](../../.agents/notes/implemented/process/2026-11-10-test-source-separation.md) | Update placement while retaining distinct behavior, negative controls, installed bytes and repository-only tests |

This proposal does not mark an existing decision as superseded by shipped work and archives or deletes no Notes. Implementation updates realization facts per batch; partial owners remain active and cross-linked, and frozen history is excluded from rewriting.

Keeping current paths reduces internal changes but obscures independent format ownership. Multiple packages or plugins add public protocols without current consumers requiring them; this plan uses ordinary functions in one package. Parser convergence reduces entry points but has observed Frontmatter differences and therefore requires a separate behavior change. i18n belongs in foundation because its protocol supports upper capabilities across scopes; host scope selection remains explicit configuration data loaded by foundation. Keeping it as an upper domain or activating it separately inside every domain obscures that relationship and risks duplicated checks.

## Dev Note

None.
