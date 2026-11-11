---
description: "Design foundation capabilities, host configuration and Wiki/Notes modules with behavior-preserving migration."
---

# Repo Seed document foundation refactor

English | [中文](2026-11-11-document-foundation-refactor.zh.md)

## Summary

Maintainers use this plan to collect document formats, cross-cutting i18n, document/Skills checks, configuration and resource delivery into foundation inside the existing package. Wiki and Notes live in modules and consume foundation; host configuration selects enabled checks, policy values and bilingual paths. Each migration batch preserves host files, public commands and check behavior and receives its own validation.

- Date: 2026-11-11.
- Status: proposed; this design is unimplemented, and design checks do not establish runtime-refactor acceptance.
- Source baseline: `c474ff0da5b59c6c30a7f00ac8ae7ef3318440e1`.
- Decision owner: [shared document foundation proposal](../../.agents/notes/proposed/architecture/2026-11-11-document-foundation-refactor.md).
- Current implementation: [architecture](../architecture.md) and [package contract](../../packages/repo-seed/README.md); product goals remain in the [MVP design](2026_10_16-01-BelVeth-MVP知识维护设计.md).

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

Success requires equivalent public commands, configuration semantics, diagnostics, persistent formats and safety boundaries, with testable dependency direction. Installed internal source and launcher paths change through the explicit migration below; host resource locations stay stable, while affected links and pairing records are updated. Existing independent installation, workspace recovery, Notes lifecycles and all 26 adoption combinations and 74 lifecycle scenarios remain valid. Counts identify the expected scenarios; they do not replace assertions.

Separate npm packages, plugin interfaces, service containers, a universal document object, parser convergence, dependency upgrades and host-data migration are outside this scope. Substantive Wiki content, maintenance-commit indexing and new product commands retain their separate MVP acceptance. The architecture diagram must not introduce mandatory OKF fields into Notes or ordinary bilingual documents.

<a id="architecture"></a>

## Target dependencies and ownership

The target source has two implementation owners: foundation provides reusable configured capabilities, and modules contains Wiki and Notes. The CLI selects ordinary calls and presents results. Host configuration supplies the actual ranges and policy values.

```text
host .agents/config/ → foundation/config → selected scopes and policies

CLI: arguments, presentation, exit codes and fixed wiring
  ├─ foundation: configured checks, Skills metadata, i18n and resources
  └─ modules/wiki, modules/notes → foundation

CLI supplies selected ordinary calls → foundation/checks/run.ts → results
assets → foundation/resources → host files
```

### Foundation

Foundation owns Markdown parsing, Frontmatter boundaries, links, document IDs and Markdownlint; YAML reading and source positions; Schema compilation and validation; OKF format rules; bilingual pairing, review, confirmation, recovery and merge; project-document checks; Skills invocation-metadata checks; configuration loading; and resource reading, adaptation and initialization. Repository access and diagnostics supply the shared supporting mechanisms.

The project-document checks move into `foundation/checks/docs/`: scope evaluation, link exemptions, hard-wrap enforcement, budgets and finding construction are reusable configured behavior. `foundation/skills/` checks invocation metadata; it does not execute Skills or introduce an agent runtime. `foundation/config/` owns the existing root configuration and configuration-file access constraints. Specialized manifest parsing stays with its consuming capability, so config does not import i18n, checks or modules. `foundation/resources/` reads Pack trees, adapts resource links and applies the existing plan of missing files. Wiki/Notes-specific content-root mappings and resource selection remain with their modules, using the existing file-map representation.

Foundation operation entries receive an explicit project root and may load the configuration they need through foundation code. Cached checks and merge preserve their input-plane rules. A standalone i18n operation must not acquire a new dependency on Wiki settings or unrelated `config.yml` validation. Pure format parsers do not load project configuration; importing any capability does not run checks or write files, Git refs or configuration. CLI argument parsing and text/JSON rendering stay at the command boundary. There is no separate operations layer or i18n application facade.

Repository and diagnostics stay below format and higher configured capabilities. OKF uses Markdown/YAML, Schema and diagnostics; i18n uses Markdown, repository access and diagnostics without importing OKF or modules. Checks, Skills, configuration and resources use these mechanisms without acquiring Wiki or Note lifecycle rules. Existing rule arrays and explicit ordinary functions are sufficient; no plugin discovery, provider registry, service container or universal document object is introduced.

### Modules and CLI composition

| Owner | Responsibilities | Foundation use |
|---|---|---|
| `modules/wiki/` | Content root, Wiki defaults, Schema mappings, check order, aggregation and Wiki-specific resource selection | Markdown, YAML, Schema, OKF, config, resources and diagnostics; configured paths can use i18n |
| `modules/notes/` | Classes, status/sections, supersession, lifecycle, trusted archive baselines, seals and Notes-specific resource selection | Repository, config, resources and diagnostics; configured paths can use i18n without adding Markdown/OKF parsing to lifecycle checks |
| `foundation/` | Reusable format, checking, bilingual, metadata, configuration and delivery behavior | Direct internal calls with no imports of modules or CLI |
| `cli.ts` | Parameters, selected fixed calls, package-path inputs, rendering and exit codes | Direct calls to foundation and the two modules; no content rules |
| Host `.agents/config/` | Enabled checks, actual paths, exemptions, limits and bilingual scope | Data consumed by the corresponding foundation capability |

For aggregate lint, the CLI assembles the existing finite check selection in configured order and supplies ordinary operation functions to `foundation/checks/run.ts`. The runner executes them independently and aggregates results, including functions supplied for Wiki and Notes; it does not import, discover or register modules. This retains explicit composition without making foundation depend on modules or moving all lint policy into the CLI. Shared i18n checking runs once per selected pair.

`checks: docs` retains its current name and composition, including links, wrapping, budgets and Skill metadata. `skills` is not a new public check name. Repository globs and OKF `appliesTo` retain different semantics; configured document scope, module scope and bilingual scope remain distinct.

### Configuration files

Configuration-loading code belongs to `src/foundation/config/`; a host's configuration values stay in its own project root, rather than being copied into package source. Existing files retain their names and fields:

```text
.agents/config/
├─ config.yml
├─ docs/
│  ├─ markdown-scope.manifest.json
│  └─ doc-budgets.manifest.json
└─ i18n/
   └─ translation-pairing.manifest.json
```

The configuration tree is separate from `assets/`, which owns delivered templates. This refactor adds no second configuration inventory, per-module i18n switches or speculative configuration fields. Module format rules and lifecycle evidence are not configuration values: actual Notes, frozen archives and their manifests retain their existing host locations. `modules/` groups executable source, not host documents or historical data.

<a id="i18n-scope"></a>

## i18n scope and activation

i18n is a foundation capability that upper modules can use independently. Using it for Wiki does not force Notes, Skills, source comments or every Markdown document to become bilingual. Runtime ownership, a CLI command group and an optional delivery-resource group describe different concerns: retaining `repo-seed i18n` and the current i18n adoption materials does not require an upper-level i18n domain.

The existing `.agents/config/i18n/translation-pairing.manifest.json` remains the single owner of active bilingual scope. Module-wide activation means including that module's actual document paths; finer activation includes a subtree or file. A custom Wiki root must use its configured real path. Do not introduce parallel `modules` switches, infer content ownership from `checks`, or activate every document merely because foundation is installed. Named module shortcuts can be reconsidered when actual configuration use requires them.

This example uses the existing manifest fields and enables Wiki and selected guides while leaving Notes outside active bilingual maintenance:

```json
{
  "include": ["wiki/**/*.md", "docs/guide/**/*.md"],
  "ignore": ["wiki/vendor/**", "wiki/generated/**"],
  "excluded": ["wiki/AGENTS.md"]
}
```

| Selection | Meaning |
|---|---|
| Matches `include`, without `ignore` or `excluded` | Require the complete `.md`, `.zh.md`, `.i18n.yaml` set and existing pairing rules |
| Outside `include`, or matched by `ignore` | No active pairing checks; existing artifacts may remain where the owning content policy permits |
| Matches `excluded` within the scanned scope | A pairing-format exemption: the translation and sidecar must be absent; entries are exact files or directory prefixes, not globs |
| `i18n` selected in `config.yml` `checks` | Run the configured bilingual check in aggregate lint; this is execution selection, not content scope or an architectural module declaration |

Foundation configuration and i18n entries supply one resolved scope to lint, explicit check/confirm/brief, language-aware links and merge; the CLI selects operations without a separate application facade. Preserve each operation's existing input-plane rules: cached checks read the index manifest, and merge retains its index/worktree selection. A narrowed lint request intersects the requested paths with bilingual scope and checks each pair once. Explicit operations reject out-of-scope pairs. Turning off aggregate checks must not implicitly cancel a host's bilingual obligations.

Range contraction does not delete or reconfirm content, remove snapshot refs or register/unregister Git drivers. Existing bilingual Notes follow the [Notes/i18n independence decision](../../.agents/notes/implemented/process/2026-09-22-notes-i18n-decoupling.md) before withdrawal: commit reviewed pairs, remove active translations and sidecars, repair links, and preserve frozen history. This repository keeps its currently declared bilingual obligations; the example is a host configuration illustration, not a scope change here. No new language-pair format or automatic translation service is introduced.

<a id="layout"></a>

## Target layout and migration map

The source separates foundation capabilities from product modules. Foundation retains the seven format/support groups and adds configured checks, Skills metadata, configuration and resources. No separate root checks, skills, operations or i18n implementation remains. File names below are targets, not claims that the migration has shipped.

```text
packages/repo-seed/
├─ bin/
│  └─ merge-translation-pairing-driver.sh
├─ assets/                           existing host rules and templates
└─ src/
   ├─ foundation/
   │  ├─ markdown/                   parsing, links, IDs and Markdownlint
   │  ├─ yaml/                       data reading and source positions
   │  ├─ schema/                     compilation, dialects and validation
   │  ├─ okf/                        knowledge-format rules and execution
   │  ├─ i18n/                       configured bilingual operations and examples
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
| [markdown/markdown.ts](../../packages/repo-seed/src/markdown/markdown.ts) | Move to `foundation/markdown/parse.ts`, preserving parsing results and source offsets |
| [markdown/verify-md-links.ts](../../packages/repo-seed/src/markdown/verify-md-links.ts) | Keep configured checking in `foundation/checks/docs/`; extract existing pure anchors, slugs and link structure into `foundation/markdown/links.ts`, retaining source order and positions |
| `markdown/markdown-scope.ts`, `conditional-links.ts`, `verify-md-wrap.ts`, `verify-doc-budgets.ts` | Move to `foundation/checks/docs/`; retain existing manifest semantics, exemptions, ceilings and per-check caches |
| [repository/repo-files.ts](../../packages/repo-seed/src/repository/repo-files.ts) | Move to `foundation/repository/files.ts` without replacing existing glob semantics |
| Pure path functions and `yamlData` in [config.ts](../../packages/repo-seed/src/config.ts) | Move to `foundation/repository/paths.ts` and `foundation/yaml/parse.ts`; move configuration schema, compatible defaults and retired-root rejection into `foundation/config/` |
| [result.ts](../../packages/repo-seed/src/result.ts) and generic diagnostic types | Move to `foundation/diagnostics/result.ts` and `types.ts`, updating all consumers while retaining public results and distinct internal/public positions |
| i18n/Notes `gitBlobHash` and resources' cross-domain hash import | Consolidate in `foundation/repository/git-blob.ts`; snapshot refs remain in the i18n protocol, while archive SHA-256 remains Notes-owned |
| i18n pairing, record, links, units, terminology, brief, prompt, Git and merge implementations | Move reusable behavior into `foundation/i18n/`; retain strict sidecars, snapshot refs and explicit write semantics as part of this capability |
| Host-manifest reads, terminology defaults and packaged prompt-example inputs inside existing i18n tools | Load the selected scope through foundation config/i18n using an explicit project root; the CLI parses options and supplies package paths. No separate operations file remains |
| Skills metadata checker | Move to `foundation/skills/`, preserving its source, diagnostics, current default roots and selection through `checks: docs` |
| Root `lint.ts`, `seed.ts`, `resources.ts`, `pack.ts` | Move reusable execution/aggregation to `foundation/checks/run.ts`, and Pack reading, adaptation and initialization to `foundation/resources/`; CLI supplies fixed calls and modules supply their domain resource plans |
| Existing i18n READMEs, merge setup and eight prompt examples | Move with the capability to `foundation/i18n/`; keep example bodies byte-identical, update links, package-relative lookups and the declared language scope |
| Existing shell merge driver | Move to package-level `bin/merge-translation-pairing-driver.sh`; update the relative bundled-CLI location, package file selection and explicit Git setup instructions |
| Wiki `frontmatter.ts`, `frontmatter-validate.ts`, `applies-to.ts`, `doc-extensions.ts` | Place boundaries in `markdown/frontmatter.ts`, validation in `schema/validate.ts`, document-ID matching in `markdown/document-id.ts`, and extensions in `markdown/extensions.ts`; put YAML syntax/field locations in `yaml/positions.ts`, preserving differing parser constraints |
| Wiki `markdown-config.ts`, `markdownlint-runner.ts` | Move to `foundation/markdown/lint/config.ts` and `run.ts`; keep defaults in `modules/wiki/default-config.ts` |
| Wiki `okf-*`, `okf-frontmatter/`, `okf-project/`, `rules/`, `reserved-docs.ts` | Move to `foundation/okf/`, retaining IDs, fixed arrays, scopes and execution failures |
| [wiki/types.ts](../../packages/repo-seed/src/wiki/types.ts) | Split diagnostics, Markdownlint, Schema and OKF types by actual consumers; do not promote old presentation types into a public API |
| [wiki/lint.ts](../../packages/repo-seed/src/wiki/lint.ts) and remaining Wiki-specific source/docs | Move to `modules/wiki/`; retain scope, defaults and orchestration while consuming foundation |
| Existing Notes source and module docs | Move to `modules/notes/`; retain protocols and trusted-baseline checks. Actual Notes, archives and seal manifests do not move |
| Tests | Shared and policy tests follow `tests/foundation/`; Wiki/Notes tests follow `tests/modules/wiki/` and `tests/modules/notes/`. Outer acceptance retains its existing responsibility |

The supporting repository and diagnostics groups contain only actually shared mechanisms. Git blob hashing belongs to repository access; snapshot-ref policy remains in i18n. `appliesTo` matches extension-free document IDs, so it belongs with Markdown document identity and is reused by Schema and OKF; it must not be merged with repository-path globs. Markdownlint execution and native configuration are one Markdown subcapability. Do not add a generic `core`, `common` or `utils` directory, a root barrel or new public interfaces merely to fill this tree.

Every move updates imports, direct consumers, embedded-script URLs, active documents and pairing records in the same batch. The final source root contains foundation, modules, CLI and its package-location anchor. There are no old top-level i18n, Wiki, Notes, checks, Skills or operations implementations. Foundation has the only bilingual implementation; configured entries load their inputs directly. Module docs/examples follow their code owner, and the external-process launcher belongs in package `bin/`. Temporary delegates support atomic migration only and do not qualify as the completed target.

<a id="contracts"></a>

## Parsing, protocols and delivery

### Parsing compatibility

[General Markdown parsing](../../packages/repo-seed/src/markdown/markdown.ts) uses `fromMarkdown + GFM`; the [OKF runner](../../packages/repo-seed/src/wiki/okf-runner.ts) uses `unified + GFM + YAML Frontmatter`. The same Frontmatter can produce different nodes, headings and links in those pipelines. Retain both semantic entries in this refactor; do not introduce a universal document object or switch every consumer to one parser.

Configuration YAML reading, Frontmatter syntax checks and field locations retain their error policies and options. In particular, [i18n sidecars](../../packages/repo-seed/src/i18n/translation-pairing-record.ts) retain the strict protocol of two Markdown filenames and two 40-character hashes; generic YAML parsing must not replace it. Notes status and sections keep their own text-format checks.

Built-in OKF fields continue to ship as code, while Markdown contracts remain instructions for people and agents. `.agents/config/okf` in `okf-frontmatter/paths.ts` is currently an internal input label, not a host directory to create. The refactor introduces no Schema generator; removing unused labels or exports requires separate targeted evidence and is excluded from placement batches.

### Observable behavior

Retain arguments, finite `checks`, defaults, local scope and 0/1/2 exit meanings. Public diagnostic `file`, `source`, `code`, `severity`, `message`, one-based lines/columns, actual coverage and ordering remain equivalent. Internal ranges remain zero-based, with conversion at the existing boundary. Failure `path/base` stays distinct.

YAML syntax findings still prevent OKF and Schema checks for that document while Markdownlint remains independent. Configuration and Schema compilation failures still precede document checks. Rule exceptions remain execution failures; aggregation retains prior findings and other domains' results. Refreshing golden output cannot resolve an unexplained diagnostic difference.

Read-only operations preserve content, index, refs and Git configuration. Explicit confirm, apply, merge and seal keep their existing write scope. Code movement does not reconfirm host pairs, recompute old seals or register Git drivers. Notes history protection can still run globally for a local lint request.

### Installation and resources

Keep the package identity, `repo-seed`, `dist/cli.js`, Node requirement and single-package delivery. The 116 currently tracked `assets/` resources retain their host-delivered locations. Only links to relocated implementation/docs/launcher paths and the corresponding bilingual records change for this migration; unrelated resource bodies stay byte-identical. The scoped diff must identify every such change. The [shared contract](../../packages/repo-seed/assets/common/SCHEMA.md), Wiki Pack and docs/.agents host mapping need not mirror code layout. Preserve AST-based resource link adaptation and delivered-version sidecar calculation without another material inventory or template engine.

The new merge launcher is `bin/merge-translation-pairing-driver.sh`; it locates `../dist/cli.js` and retains the existing unavailable-runtime conflict behavior. Add `bin` to package file selection without creating another npm command. Canonical i18n source/docs links target `src/foundation/i18n/`, and the eight runtime examples move to `src/foundation/i18n/examples/translation-prompt/` with their bytes unchanged. Golden prompt JSON remains unchanged. Pure tests remain outside the installed package, and real tarball installation must match current corresponding source and resources.

This is an explicit installed-path migration. Existing Git configuration can contain the old shell path, and previously delivered Markdown can link to old source paths. Update shipped setup instructions and templates, test both a fresh installation and an upgrade from the baseline package, and document how an existing host changes its own registration and refreshes affected links. Preserve unrelated Git configuration and attributes; package initialization must not silently rewrite them. Keep the old installed version until its host registration is migrated. CLI names, driver keys, pairing records, snapshot refs and seal formats do not change. The final design does not promise compatibility for old deep source paths or retain `src/i18n/` indefinitely; an unresolved known registration must be reported as a migration gap.

[package-path.ts](../../packages/repo-seed/src/package-path.ts) serves source and bundle execution and remains at the src root. The CLI supplies its resolved package/assets paths to foundation. Move seed behavior into `foundation/resources/` and replace seed's current `import.meta.url` asset lookup with that explicit input; do not change relative parent counts after moving the file or make foundation import the root anchor. Public CLI entries remain compatible; the known source/launcher paths identified above require migration. Unknown deep imports of internal source files have no compatibility promise. Resource links into the former `src/notes/` and `src/wiki/` homes must also follow the new `src/modules/` homes wherever they remain valid.

Preserve license attribution, sealed Note bytes/locations/manifests, confirmed Git objects/refs and historical citations' commit/original-path/fragment. Source history retains its existing archive revisions without refreshed import hashes or restored working copies. Frozen Notes keep historical source links unchanged; their targets are read at the corresponding Git revision rather than restored as current-source copies.

<a id="delivery"></a>

## Implementation batches and validation

Before implementation, record HEAD, staged and unstaged changes and protected-file hashes. Save a baseline build and representative positive/negative diagnostics in a temporary location. Verifiable existing reports remain historical evidence, not proof that a modified revision passes. Preserve user work; stage only batch changes whose manifest and contents have been checked.

Use the batches below with PDCA, independent Fresh Review and a scoped commit per batch; implementation requires a separate start. Source/tool batches run the existing `pnpm run lint` and `pnpm run test:tools`; documentation changes run `pnpm run test:docs`. Focused cases supplement rather than replace these project requirements.

| Batch | Atomic changes and completion condition | Focused evidence |
|---|---|---|
| 1: Shared mechanisms and configuration | Establish repository/diagnostics, relocate the existing root config loader into foundation, introduce dependency tests and update consumers; retain existing YAML entry semantics until its extraction | Path boundaries, globs, defaults/retired-root rejection, Note hashes, pairing recovery and actual dependency direction |
| 2: Formats and configured checks | Extract Markdown/YAML with required types; move document policies into `foundation/checks/docs/` and metadata into `foundation/skills/`; extract the actual result runner without changing order | Parser distinctions, source locations, links, budgets, Skill metadata, selected scope and failure aggregation |
| 3: Schema, OKF and Wiki | Relocate format validation/rules and move remaining Wiki source/docs into `modules/wiki/`; keep defaults and content-specific policy in the module | Schema dialects, native config, IDs, indexes/logs, MDX, rule exceptions and Wiki diagnostic equivalence |
| 4: Cross-cutting i18n | Move protocols/docs/examples into foundation with direct configured entries, move the launcher to bin and update scoped resources/records; remove old i18n source without an operations facade | Partial/inactive scopes, cached/merge planes, briefs, confirm/merge, withdrawal/readoption, snapshots and launcher behavior |
| 5: Notes module | Move Notes source/docs and tests into module ownership, updating active links and dynamic paths; actual Note data and frozen history stay in place | Single/bilingual lifecycle, trusted baselines, seals, restoration, exact diagnostics and unchanged frozen bytes |
| 6: Resource and CLI closure | Relocate Pack reading/adaptation/init into foundation; pass package paths explicitly, compose module resource plans and selected check calls at CLI, remove remaining root implementations and verify real delivery | `test:acceptance:package`, src/bundle location, dry-run/reinit, literal examples, scoped links, fresh/baseline-upgrade driver registration, module callback aggregation and no upward imports |
| 7: Complete rehearsal | Verify final host recovery, Notes and every adoption combination; update current architecture and decision status | One complete `pnpm run test:all`, retaining all existing 26 combinations and 74 lifecycles, reporting added scope/composition cases separately and checking protected hashes |

Negative cases must prove that the target rule executes. Retain disabled-implementation and removed-declaration controls plus precise restored diagnostics. Update CLI esbuild path-based exception injection, installed-bundle function mutation, the merge tests' hand-copied source runtime and embedded Notes-inventory URLs. Static import searches alone do not cover these paths. Test the moved shell launcher both with the bundled runtime and without an available runtime, retaining its conflict outcome. Upgrade acceptance must show the old registered path is detected as needing migration and the explicitly migrated registration works, without automatic host reconfiguration.

A dependency test is introduced in batch 1 and runs with every batch. It reads actual source imports, rejects foundation imports of package source outside foundation and of the test tree, and detects static cycles. Repository and diagnostics must not import document-format or i18n capabilities, and OKF and i18n must not import each other. Only the CLI composes module calls; foundation checks accept supplied ordinary functions without importing modules. Modules do not import each other, and neither modules nor foundation import CLI/package-location code. Required diagnostic and input types move in the same batch as a lowered function; temporary imports of `wiki/types.ts` are not an intermediate solution. The test protects dependency direction only; outer acceptance proves dynamic scripts, installed behavior and effects. Tests use one implementation rather than copied foundation code that keeps old paths passing.

Aggregate reporting retains `passed`, `failed` and `uncovered`; permission skips and missing summaries cannot count as complete acceptance. Filtered adoption runs support diagnosis but cannot replace the full matrix. Stop a batch for a resource difference outside the declared link/record migration, a parser difference, changed rule ID/location, host-data mutation or changed seal. Diagnose and repair or undo that batch without lowering tests or rewriting frozen evidence. Repair or undo committed batches through normal follow-up commits, preserving unrelated work and history.

### Design validation boundary

This plan uses source, static dependencies, delivery links, existing tests and decision records; the current launcher and delivered links establish the need for installed-path migration; read-only experiments check the parser distinction and example scope selection. Design delivery runs documentation and pairing checks only. Implementation batches and the full rehearsal remain future work and are not reported as passed here.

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
