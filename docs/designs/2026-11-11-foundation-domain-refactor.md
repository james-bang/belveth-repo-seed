---
description: "Group foundation by six responsibilities, explain Frontmatter Schema, and define behavior-preserving migration and acceptance."
---

# Foundation domain refactor plan

English | [中文](2026-11-11-foundation-domain-refactor.zh.md)

## Summary

Maintainers can use this plan to organize foundation around document formats, knowledge format, bilingual consistency, project checks, host access and adoption. Establish ownership of rules and data before arranging files; ordinary functions and inward imports provide composition. Preserve existing public CLI, host configuration, persistent records and frozen-history semantics.

- Date: 2026-11-11.
- Status: implemented; batches 0–6 and the unfiltered complete acceptance are complete.
- Source basis: `c95cf075f04ab4cf1af353a8c3cb73a10d1c7184`.
- Decision owner: [Foundation domain boundaries decision](../../.agents/notes/implemented/architecture/2026-11-11-foundation-domain-boundaries.md).
- Current implementation: [architecture](../architecture.md) and the [implemented document-foundation design](2026-11-11-document-foundation-refactor.md).

Current delivered documentation follows the [document-bundle retirement](../../.agents/notes/implemented/simplification/2026-11-11-optional-document-bundles-retirement.md). This design retains its source basis and the acceptance evidence from that refactor.

## Table of Contents

- [Goals and success criteria](#scope)
- [Domains and dependencies](#domains)
- [What Schema means](#schema)
- [Internal organization](#layout)
- [Migration mapping and handoffs](#mapping)
- [Behavior and delivery constraints](#contracts)
- [Implementation batches and acceptance](#delivery)
- [Verification and limits](#verification)
- [Decision relationships and trade-offs](#decisions)

<a id="scope"></a>

## Goals and success criteria

This work organizes foundation inside the same package. Each group owns a defined object, its rules and its reasons to change. General syntax does not read the host, host access does not interpret domain policy, and adoption calls domain rules. Wiki and Notes remain under modules; the CLI owns arguments, fixed composition, presentation and exit codes.

Success requires complete capability ownership, inward and acyclic runtime/type imports, equivalent public commands, diagnostics, scopes, input planes and write scopes, and materials readable from the installed package. Preserve existing host files, notices, pairing snapshots and frozen history. Directory and file counts are not acceptance criteria.

This work does not remove product checks, change configuration fields, introduce a general Document object, module registry or service container, split npm packages, upgrade dependencies, unify parsers, or complete substantive Wiki content or the maintenance index. Update internal paths atomically; do not assume unknown source-import consumers are absent. Audit affected known consumers and installed paths.

<a id="domains"></a>

## Domains and dependencies

Four capabilities interpret documents and maintenance rules. Two supporting groups handle host access and adoption. Shared results are an exchange contract rather than a seventh domain.

| Owner | Core object and responsibility | Allowed dependencies |
|---|---|---|
| `formats` | General Markdown, YAML, Frontmatter, Schema, links and document IDs; syntax and field diagnostics | Shared results |
| `workspace` | Host paths, discovery, selected input planes, configuration reading and actually shared Git mechanisms | formats, shared results |
| `okf` | Knowledge-document fields, bodies, reserved files and rule execution | formats, shared results |
| `i18n` | Document pairs, reviewed baselines, confirmation, briefs, recovery and merge | formats, workspace, shared results |
| `checks` | Project links, wrapping, budgets, Skills metadata, Markdownlint and neutral result aggregation | formats, workspace, shared results |
| `adoption` | Packaged materials, link adaptation, file plans and bounded initialization writes | formats, workspace, i18n, shared results |

The main chains below explain direction; the table defines the complete allowed relationships. Imports trigger no checks, host writes or Git operations.

```text
adoption -> i18n -> workspace -> formats -> result
checks   -> workspace, formats, result
okf      -> formats, result
```

Formats interprets supplied content without scanning projects or loading host configuration. It contains no OKF field policy or bilingual confirmation rules. OKF retains its dedicated remark execution pipeline; providing general formats does not require every consumer to use one parser.

Workspace owns accessible paths, discovery and content reading from the working tree or Git index. Each capability validates its own configuration values. Wiki owns content-root and Pack constraints; Notes owns lifecycle and trusted archive baselines. Do not require every domain file operation to pass through a general gateway.

The shared checks runner accepts ordinary functions and aggregates results. It does not import OKF, i18n or modules to discover checks. The CLI composes domain operations, Wiki calls OKF and Markdownlint itself, and shared i18n runs once per selected pair.

Adoption calls pure record adaptation owned by i18n. i18n accesses workspace, while workspace calls neither adoption nor i18n. Folding adoption into workspace would create a cycle on this chain.

<a id="schema"></a>

## What Schema means

Schema here validates Markdown Frontmatter structure. A caller supplies JSON Schema; the validator checks required fields, types, enums and other constraints in the leading YAML data and returns source positions. The existing [Schema implementation](../../packages/repo-seed/src/foundation/formats/frontmatter-schema.ts) and [field positions](../../packages/repo-seed/src/foundation/formats/frontmatter.ts) provide this behavior, using Ajv for JSON Schema validation.

For example, this Markdown contains valid YAML:

```markdown
---
title: 123
---

# Example
```

With the following caller-supplied constraint, title must be a string, so that data produces a type diagnostic. Changing it to `title: Project Overview` passes this example. This is not a new required field for every document.

```json
{
  "type": "object",
  "required": ["title"],
  "properties": {
    "title": { "type": "string" }
  }
}
```

YAML parsing interprets data, Frontmatter adaptation preserves boundaries and field positions, Schema validation executes supplied constraints, and OKF or host configuration chooses those constraints. [OKF field rules](../../packages/repo-seed/src/foundation/okf/frontmatter/registry.ts) and custom schemas loaded by Wiki share this execution capability; each owner retains its rule values.

Use the target name `formats/frontmatter-schema.ts`, without a broad schema directory or expanding it to all configuration validation. Existing root configuration and docs/i18n section validation retain their separate semantics; strict bilingual sidecars do not switch to general YAML validation. [okf.md](../../packages/repo-seed/assets/foundation/references/okf.md) is a format contract for people and agents, not executable JSON Schema.

Preserve current draft-06, draft-07, 2019-09, 2020-12, default-dialect, reference and compile-failure behavior. This work does not extend schema sources or dialects. Preserve field positions and diagnostic severity under existing checks.

<a id="layout"></a>

## Internal organization

The target arrangement follows responsibilities. Retain useful existing file divisions; merge or extract only mixed responsibilities or isolated levels. Each operation does not need a new file.

```text
src/
├─ foundation/
│  ├─ formats/
│  │  ├─ markdown.ts
│  │  ├─ frontmatter.ts
│  │  ├─ yaml.ts
│  │  ├─ frontmatter-schema.ts
│  │  ├─ links.ts
│  │  ├─ document-id.ts
│  │  └─ diagnostics.ts
│  ├─ workspace/
│  │  ├─ config.ts
│  │  ├─ paths.ts
│  │  ├─ files.ts
│  │  └─ git.ts
│  ├─ okf/                      existing rules and frontmatter schemas
│  ├─ i18n/                     existing pairing, brief, prompt and merge files
│  │  ├─ merge-translation-pairing-driver.sh
│  │  └─ examples/              installed checker inputs
│  ├─ checks/
│  │  ├─ run.ts
│  │  ├─ docs/
│  │  ├─ markdownlint/
│  │  └─ skills.ts
│  ├─ adoption/
│  │  ├─ read-tree.ts
│  │  ├─ materials.ts
│  │  ├─ plan.ts
│  │  └─ write.ts
│  └─ result.ts
├─ modules/
│  ├─ wiki/
│  └─ notes/
├─ cli.ts
├─ cli-requests.ts
└─ package-path.ts
```

Formats combines Frontmatter boundaries and field positions while keeping general YAML reading small. Schema types sit beside execution, and extension constants beside document IDs. Format-native diagnostics belong to formats; common operation results and project-relative diagnostics belong to result, avoiding reverse imports from shared results into domains.

Workspace groups host paths, scanning, configuration reading and actually shared Git access. Separate general object operations from i18n snapshot rules; do not extract new interfaces without consumers merely to unify a directory. Native Markdownlint configuration discovery, execution and setting types move together into checks.

i18n retains existing file divisions. Move command-line flag parsing and general Git mechanisms out, then put delivery record adaptation beside its existing record owner. Pairing operations accept explicit check/list/confirm requests; briefs accept an explicit apply option. External entries and request types express valid read/write combinations. The Git driver protocol entry remains an external adapter shipped with i18n, not evidence that domain core may import the CLI.

Adoption separates packaged-tree reading, installed-path adaptation, plan composition and host writing. The CLI supplies an explicit package root rather than inferring installation paths from the host. Retain OKF rule organization; its single-file project subdirectory may become a peer file without changing knowledge-format requirements.

<a id="mapping"></a>

## Migration mapping and handoffs

All 54 baseline foundation TypeScript files have a primary owner, alongside 12 documentation/pairing files, eight runtime examples and one driver. Counts describe current files rather than prescribe the final count; mixed files need responsibility extraction.

| Current owner | Target | Treatment |
|---|---|---|
| Five Markdown files outside lint | formats | Preserve general GFM, links, boundaries, IDs and extensions |
| Two YAML and two Schema files | formats | Combine Frontmatter positions and structure validation as described above |
| Two config and three repository files | workspace | Own host reading/access and extract mixed policy |
| Twelve OKF files | okf | Preserve rules, built-in schemas and the dedicated execution pipeline |
| Eleven i18n files | i18n | Preserve protocols/operations and clarify arguments and Git handoffs |
| Seven checks, one Skills and three Markdownlint files | checks | Group project checks and configured Markdownlint |
| Four resources files | adoption | Preserve material/write flow and call i18n record adaptation |
| Two diagnostics files | result and formats | Separate common results and format diagnostics while preserving coordinate conversion |

Wiki supplies validation for content, pack, schema mappings and content-directory constraints mixed into [root configuration loading](../../packages/repo-seed/src/cli.ts); the caller composes initialization defaults. CLI root-configuration composition must preserve existing field structure and validation triggers, including invalid supplied root fields when Wiki is unselected. Explicit i18n operations still read only their required section. Relocation must not make previously rejected inputs pass silently.

i18n owns bilingual sidecar updates mixed into [material adaptation](../../packages/repo-seed/src/foundation/adoption/materials.ts); adoption calls that pure operation. Preserve comments, field ordering and newlines. Canonical rerendering cannot substitute for byte-equivalence checks.

storeGitBlob in the [pairing Git helpers](../../packages/repo-seed/src/foundation/i18n/translation-pairing-git.ts) both writes objects and pins snapshot refs, so it cannot move wholesale into workspace. Workspace can provide object IDs and general index/object access; i18n retains snapshot naming, pinning and confirmation timing. The merge workflow still chooses its specific inputs.

Parse command-line arguments once. Literal arguments after `--` remain paths: a read-only check must not reinterpret `--write` as confirmation. The baseline duplicated flag parsing and could write a sidecar and refs through that input; explicit requests close this violation of the read-only contract. The CLI converts options into explicit requests, and domain operations no longer accept reconstructed flag arrays. Add no operations forwarding layer. Update known static/type imports, dynamic paths, file URLs, documentation links, shell paths and fault-injection strings in the same batch.

<a id="contracts"></a>

## Behavior and delivery constraints

Existing contracts constrain public commands, text/JSON results, 0/1/2 exits, rule order, independent failure aggregation, actual coverage and file preservation. Local lint retains global frozen-history protection. The runner registers no domains, and grouping introduces no policy or interface expansion.

General GFM and OKF Frontmatter parsing remain different, preserving physical lines and source offsets. General YAML, native Markdownlint configuration, Skills metadata and strict sidecars do not replace one another. Repository globs and extensionless appliesTo keep different meanings. Preserve native configuration precedence, inheritance and executable-file rejection, and conversion from zero-based format ranges to one-based public diagnostics.

Host runtime configuration remains solely `.agents/repo-seed-config.yml`, with one default template. Preserve fields, capability scope/exclusion semantics and rejection of the four retired inputs. Working-tree, staged and unresolved-index inputs remain explicit, without borrowing another plane as fallback. Configuration reading, ordinary checks and imports do not write host files, index, refs or Git settings; explicit operations retain their write scopes.

Assets retain delivery rules and templates without mirroring source domains. Wiki/Notes own module-specific resource selection. Initialization builds the complete target plan before creating missing files, preserving existing files and race handling; shared configuration is planned once. Bilingual material adaptation does not confirm host content, add snapshot refs or register Git drivers automatically.

Runtime examples remain with i18n and ship in the package; pure tests, helpers and golden files remain in tests. Prefer preserving the current launcher path. If implementation must move an installed path, provide explicit upgrade steps and real-install verification without silently rewriting Git settings. Audit source, bundle, installed material links and package-root location together.

Preserve baseline licenses/notices, frozen bodies/manifests, existing pairing ref names/object IDs, runtime-example bytes and golden bytes. Actual Notes, sidecars and host text do not move with source directories. Capture the protection inventory live at implementation start; historical counts cannot replace identity checks.

<a id="delivery"></a>

## Implementation batches and acceptance

These batches belong to this work rather than continue the completed document-foundation migration numbering. Each batch is independently verifiable. Fix failures and rerun affected checks before advancing.

| Batch | Work | Key validation and Fresh Review focus |
|---|---|---|
| 0: baseline | Record HEAD, existing work/index, configuration, source, installed package, notices, frozen material, examples and refs; reconfirm ownership/dependencies | Current package and key commands run; distinguish baseline/unrelated work; record protected identities |
| 1: formats/results | Establish formats and result; update format/module/test imports without changing parser pipelines | Frontmatter positions, schema dialects/references, GFM/OKF differences, coordinates; formats has no host dependency |
| 2: host access | Establish workspace; extract Wiki validation, initialization defaults and bilingual snapshot policy | Configuration selection, invalid root fields, independent i18n section, working-tree/index/unmerged inputs, path limits and read-only behavior |
| 3: project checks | Move Markdownlint and Skills into checks; preserve the neutral runner | Native precedence/inheritance, Markdownlint diagnostics, document scope/links/budgets, independent failures and partial coverage |
| 4: bilingual operations | Use explicit i18n arguments, CLI flag parsing and defined Git/snapshot handoffs | check/list/cached/confirm/brief/apply, object recovery, real merge conflicts, driver and snapshot refs; confirmation remains explicit writing |
| 5: adoption | Move resources to adoption; call i18n record adaptation; complete initialization composition | Independent installation, content roots, dry-run/repeat init, existing files, races/failures, material/sidecar bytes and withdrawal/readoption |
| 6: closure | Remove empty retired directories and stale entries; finish active docs/templates/test navigation and implemented rationale | Final dependency rules, full combination acceptance, installed bytes, protected identities and scenario identities; retain unfinished product work honestly |

Each batch follows PDCA. Plan declares its change manifest, preserved behavior and positive/negative cases. Do changes only authorized scope and updates callers, docs and delivered links. Check runs verification covering the batch. Act resolves failures/review findings and commits an independently usable batch.

Fresh Review is performed by a reviewer or independent agent who did not implement the batch, using the final diff, baseline and acceptance conditions. Check real consumers, failure propagation, input planes, delivery and frozen history rather than repeating implementation notes. Fix findings and rerun relevant checks before committing by an explicit file manifest; verify staged paths/content and preserve existing uncommitted work. Ignored baseline artifacts in batch 0 do not justify an empty commit. The completed implementation and its verification limits are recorded below.

Tool batches run root `pnpm run lint`, `pnpm run test:tools` and `pnpm run test:docs`, plus affected outer acceptance. Host/install boundaries use workspace/package acceptance, Notes/sealing changes use Notes acceptance, and adoption combinations use adoption acceptance. Build the CLI before dependent checks. Investigate failures rather than rerecord golden files or weaken rules to pass.

Closure runs unfiltered `pnpm run test:all`. Compare the baseline 26 adoption cases and 74 lifecycle scenarios by identity, retained capabilities and negative controls rather than counts alone; tool tests must not skip. Test ownership follows domains, preserving assertions, valid/invalid inputs and effective real fault injection instead of adding tests that mirror directory mappings.

<a id="verification"></a>

## Verification and limits

Static inspection at the source basis covers all 66 src TypeScript files and 151 relative imports, including 100 imports emitted by foundation. All 54 foundation source files and 21 accompanying items have owners. The existing dependency test passes. A negative control assigning all Markdownlint to formats exposes a formats/workspace cycle; corrected ownership is acyclic. Adding the planned adoption-to-i18n record-adaptation edge remains acyclic; folding adoption/workspace exposes a workspace/i18n cycle.

The Schema example ran at the source basis: numeric title passes YAML syntax, fails the supplied string constraint, and passes after correction. Schema/OKF, Markdown parsing and dependency tests also verified assumptions used by this design. That pre-migration evidence establishes baseline behavior and the static ownership model; implementation verification is recorded separately below.

Implementation passes the unfiltered `pnpm run test:all`: all eight commands, 26 adoption cases and 74 lifecycle scenarios, with no skipped tool tests. Runtime/type dependency checks enforce the six groups and an acyclic graph; installed-package checks compare actual bytes. All 54 protected files and 1013 existing snapshot refs retain baseline identities. Literal flags after `--` retain path semantics, closing the reproduced read-only defect described above. Routine logs belong in ignored package .artifacts; durable decisions and selected engineering evidence follow their existing homes. These results do not establish translation quality, remote CI, untested platforms or complete Wiki/MVP acceptance.

<a id="decisions"></a>

## Decision relationships and trade-offs

This plan refines internal organization in the [implemented shared-foundation decision](../../.agents/notes/implemented/architecture/2026-11-11-document-foundation-refactor.md). It retains unified configuration, module boundaries, read-only guarantees, both parser semantics, delivery scope and frozen-history obligations. That decision and related provenance, diagnostics, testing and Notes/i18n independence records remain independently useful and active. This refactor archives, deletes or rejects no existing Note. Substantive Wiki and maintenance-index MVP acceptance remains separate.

Compared with flattening shared files, this plan organizes host access by actual shared responsibility. Compared with command-shaped directories, it preserves adoption's combined responsibility for materials and write plans. Dependency constraints add limited test maintenance while preventing general syntax from reading hosts, infrastructure from owning domain policy, and common results from importing domains.

## Dev Note

None.
