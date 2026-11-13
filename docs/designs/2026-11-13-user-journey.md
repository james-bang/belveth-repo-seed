---
description: "Design first adoption, post-init handoff and adopted-copy upgrades for Repo Seed, with acceptance criteria."
---

# Repo Seed user journey optimization

English | [中文](2026-11-13-user-journey.zh.md)

## Summary

This proposal helps a new user complete one explicit task before adopting more capabilities. Task selection unifies entry, initialization hands off root instructions, Agent work and validation, and read-only differences support reviewed upgrades of adopted copies. This is a design proposal. New commands, flags and output fields below are proposed interactions that become executable after implementation; the [package README](../../README.md) owns current behavior. The [decision proposal](../../.agents/notes/proposed/architecture/2026-11-13-user-journey.md) records the tradeoffs and relationship to current decisions.

## Table of Contents

- [Users and success](#users)
- [Current evidence](#evidence)
- [First entry](#entry)
- [Post-init handoff](#handoff)
- [Adopted-copy upgrades](#upgrade)
- [Implementation ownership and compatibility](#implementation)
- [Batched acceptance](#acceptance)

<a id="users"></a>

## Users and success

The primary user maintains an existing repository and wants documentation methods. First adoption needs Node.js 24 and an available installation package, and can start with monolingual documents. Wiki users delegate source investigation to an Agent; the host explicitly selects Notes and bilingual maintenance.

| User task | First observable result | Ongoing result |
|---|---|---|
| Check existing documents | Locate a real broken link and pass after repairing it | Run the same check after document edits |
| Build code knowledge | An Agent generates a navigable Wiki grounded in source | Refresh against the actual baseline after code changes |
| Retain decision rationale | A Note following host policy passes its checks | Trace status transitions, archival and trusted sealing |
| Maintain two languages | Confirm and check a reviewed document pair | Update the counterpart after a one-sided edit and confirm again |

The first usability target is that a maintainer with the package can complete installation, initialization, root-instruction integration and the first check by following the quick start alone. Record elapsed time, requests for assistance and accidental adoption of other capabilities, then set time targets using the trial results.

<a id="evidence"></a>

## Current evidence

The comparison revision is `91e7566`. The preceding walkthrough used a real tarball in temporary hosts for document repair, bilingual updates, the Note lifecycle and generation and refresh of a small Python Wiki. This was one operator walkthrough; usability with real new users and across Agent clients still needs validation.

| Observation | Experience to improve |
|---|---|
| The README recommends docs-only; an unconfigured CLI recommends `init --pack codebase-wiki`, whose implementation selects all four checks | One goal should lead through one consistent entry |
| Docs-only init printed 25 file actions, and first lint passed after AGENTS.md integration | A summary and next steps should complete adoption |
| Running lint from a documentation subdirectory produced a missing-config error and initialization advice | Guide users to the existing project and avoid an accidental second configuration |
| After enabling i18n, the existing dsh-doc copy retained its exact bytes | Capability changes also require reviewing existing instructions |
| Repeated init preserves host files; current upgrades require a temporary installation and manual comparison | Present comparable changes directly |

The current facts are supported by [CLI configuration loading](../../src/cli.ts), [preserving writes](../../src/foundation/adoption/write.ts) and [capability-projected resource loading](../../src/foundation/adoption/materials.ts). Agents execute the Wiki [generation and refresh routes](../../assets/wiki/.belveth/SCHEMA.md#public-contract-and-task-routes).

<a id="entry"></a>

## First entry

### Generate the first configuration by task

Add a proposed `init --checks <names>` flag using the existing docs, wiki, notes and i18n names, separated by commas. Users can still author configuration directly.

| Starting state and proposed invocation | Result |
|---|---|
| No configuration, `repo-seed init` | Create docs-only configuration and resources |
| No configuration, `repo-seed init --pack codebase-wiki` | Create docs and wiki configuration and resources |
| No configuration, `repo-seed init --checks wiki --pack codebase-wiki` | Adopt Wiki only |
| No configuration, `repo-seed init --checks docs,notes` | Adopt docs and monolingual Notes, with Git prerequisites in the output |
| No configuration, `repo-seed init --checks docs,wiki,notes,i18n --pack codebase-wiki` | Explicitly adopt the full combination, with bilingual scope and Notes prerequisites |
| Existing configuration, `repo-seed init` | Read the existing selection and create missing resources |
| Existing configuration and explicit flags agree | Permit repetition and preserve exact configuration bytes |
| Existing configuration and flags conflict | Exit 2 before writes, identify the configuration path and conflicting choices, and use the expansion procedure below |

First-time flag selection of wiki requires `--pack codebase-wiki`; supplying only a pack uses docs and wiki as in the second row. A pack with explicit checks that omit wiki, unknown names and an empty selection fail before writing. First-use defaults do not introduce Notes or i18n prerequisites and scope obligations unless those capabilities are selected.

To expand an existing configuration, the user reviews and edits checks and the required sections, inspects resource differences, previews init, creates missing resources and merges reviewed changes into existing copies. Automatic rewriting of existing YAML, comment ownership inference and scope-policy writeback are deferred.

### Command help and project location

An argument-free `repo-seed` prints concise task-oriented help and exits 0. Unknown commands and invalid arguments still exit 2. Help, the README and missing-configuration diagnostics point to the same choices above. A missing-config lint lists the docs starting command; Wiki tasks show their explicit selection separately.

The default project remains the invocation directory. If that directory has no configuration but an ancestor does, diagnostics and default init identify the discovered project and offer a command to change directory or use `--project`. Default init pauses writes in that situation; explicitly selecting the nested directory with `--project` permits an intentional independent nested project. The explicit target always wins, and resource writes occur only within that selected target.

Installation instructions first explain how to obtain the package. The project is currently unpublished, so maintainers build the tarball and adopters install the supplied tarball. The quick start begins with adopter installation; release distribution and registry publication require a separate decision.

<a id="handoff"></a>

## Post-init handoff

### Output follows the current task

Default text first shows the project path, selected capabilities and counts of created and preserved files, followed by ordered next steps. Existing JSON entries retain the per-file inventory, and dry-run is explicitly a preview. Successful resource creation still exits 0, with pending human handoff tasks stated in ordinary text. Write failure exits 2 and reports actual created entries so the user can repair and retry.

| Capability | Root-instruction handoff | User or Agent action | Executable validation |
|---|---|---|---|
| docs | Supply rule links and the daily check command to merge | Maintain a target document against source | The host's repo-seed lint |
| wiki | Reuse the Pack entrance snippet with content.dir-correct root-relative links | Read host AGENTS.md and the Pack entrance, inspect source, propose scope and pages, then generate or refresh | Content checks, navigation and source review |
| notes | Supply the rule link and request the host's decision-recording policy | Maintain a record after the Git baseline is ready | Notes checks with the trusted baseline required by the execution context |
| i18n | Supply the maintenance link and selected scope | Review scope, complete pairs and confirm named pairs after semantic review | Pairing checks and the host aggregate |

Supply handoff only for selected capabilities. Ask users to review and merge into an existing AGENTS.md, or create one when absent; provide its path and the actual snippet. A link establishes navigation, while actual discovery by an Agent requires a separate trial. A matching word alone cannot establish completed adoption.

Notes needs a trusted Git commit before its first check. Local read-only checks may use committed HEAD; CI and sealing supply an explicit trusted pre-change baseline.

Add a proposed `guidance` object to existing JSON results for selected capabilities, root-instruction text and ordered next steps; preserve status, entries, failures and dryRun semantics. Text and JSON use the same handoff result. Commands use `npx --no-install repo-seed` in an installed host; source-workspace examples explicitly use `node dist/cli.js`. Commands containing project paths with spaces must be copyable.

The Wiki handoff names the actual content.dir, reading entrance and generation or refresh branch, and requires scope and page-list confirmation first. Routine i18n handoff uses the maintenance contract; the extended manual translation Skill remains explicitly invoked by name.

### State the completed scope

Successful init means selected resources were delivered. Successful lint means the configured checks passed; text briefly names the actual check scope, while existing JSON ran retains machine-readable evidence. Agents provide separate evidence for facts, translation and Wiki refresh. The first phase improves those explanations without adding persistent activation state or treating structural checks as content review.

<a id="upgrade"></a>

## Adopted-copy upgrades

### Read-only comparison with the current package

Add a proposed `repo-seed resources diff [path]`. It reads current host configuration and the current installation, uses existing capability projection and link adaptation, then compares corresponding host files. A path restricts comparison to that known resource. Adopted host copies are the comparison target; maintainers manage unprojected source-workspace files separately.

| State | Established fact | Next action |
|---|---|---|
| same | Host bytes match the current package projection under this configuration | Continue maintenance |
| missing | A static resource selected for delivery is absent | Preview init and create it |
| different | Host bytes differ from the current projection | Inspect the diff and merge after review |

Default output shows package version, project, capability selection, state counts and changed relative paths; naming a file displays its unified diff. JSON includes all states and source and target paths, avoiding a default text list full of same files. Completed comparison exits 0, including when differences exist; invalid paths, read failures and invalid configuration exit 2 while retaining diagnostics from completed comparisons. The command is read-only and launches no pager or review-file writes.

### Comparison scope and interpretation

| Resource | Treatment |
|---|---|
| Selected shared Skills and references | Compare projected and adapted bytes |
| Wiki .belveth rules, descriptions and templates at every level | Compare static resources beneath the configured content root |
| Host configuration, root and Notes-entrance AGENTS.md files | Host-maintained, outside package-upgrade replacement scope |
| Wiki OVERVIEW, log and authored knowledge pages | Host content, outside comparison with packaged starter bodies |
| Active Notes, archive bodies and manifest, Git refs, customized terminology or prompt inputs | Retain their data and configuration ownership, outside upgrade replacement scope |

Terminology or prompts at default delivery locations can appear as package-resource differences, with no automatic writeback; explicitly configured alternative inputs only have their selected paths reported. Scope, language maintenance and archive protection continue under their respective rules.

This compares the current version with the host. A difference can come from customization, package changes or capability projection, so results say “review required.” The current package alone cannot establish ownership of user files outside delivery, deleted historical package paths or old rename mappings. This proposal adds no persistent provenance manifest or automatic deletion. Review such remnants separately using actual adoption commits and inbound links.

Read only known resources and the named target, validating that real paths remain inside the host. Confined read-only aliases may be compared; external or dangling links are errors, while init keeps its existing write-path restrictions. Results describe the contents read in this run; compare again and inspect host changes before merging.

### Complete one upgrade

1. Install the target version through the host's package process and verify the actual installation path and version.
2. Run the proposed resources diff and inspect changes under the current capability selection.
3. Preview and run init for missing items; merge reviewed differences into adopted copies while retaining local customization.
4. Review bilingual rules and their pairing record as one unit. Maintain confirmation under the actual language scope and existing pairing workflow; Git registration, recovery snapshots and frozen archives follow their own contracts.
5. Run host documentation and affected checks, inspect the Git diff and commit. Intentional customization can retain a different state with its rationale recorded.

The representative docs-to-i18n expansion must show a difference between the old dsh-doc copy and its new projection, and newly delivered translation rules as missing. This flow removes the need to build a temporary installation first. Repeating the read-only comparison after manual merging explains states using actual bytes.

<a id="implementation"></a>

## Implementation ownership and compatibility

The CLI owns flags, argument-free help, location diagnostics and result presentation. Foundation/adoption continues to own expected selected-resource bytes and host handoff; Wiki and Notes own their resources and policies. Comparison reuses material loading and adaptation and selects static resources by existing ownership, with no second path or capability registry. It does not invoke Notes initialization that prepares actual archive state.

The proposal changes two unconfigured defaults and argument-free command behavior. Existing checks selections, the interpretation of omitted checks, customized fields and exact configuration bytes remain under the current contract. Existing JSON consumers retain their fields; default text becomes a summary and scripts should use stable JSON. Tests for the full combination use explicit configuration or flags so historical defaults do not become feature requirements.

Implementation must update the README, affected delivered Skill invocation guidance and actual-installation acceptance for new defaults, output and read-only comparison. The [unified CLI](../../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.md), [shared copies](../../.agents/notes/implemented/architecture/2026-11-12-shared-assets-ownership.md) and [Skill alignment](../../.agents/notes/implemented/architecture/2026-11-12-shared-skill-parity.md) decisions retain their other applicable conclusions; update affected facts and relationships after approval for implementation.

<a id="acceptance"></a>

## Batched acceptance

| Batch | Deliverables | Success criteria |
|---|---|---|
| 1 | First configuration, help, location diagnostics and quick start | Docs first use succeeds and a wrong location leads back to the right project; selections and conflicts validate before writes |
| 2 | Text and JSON handoff | Each selection shows relevant tasks, root-snippet links resolve, and delivery, pending human work and execution failure are distinguishable |
| 3 | Static-resource comparison and upgrade tutorial | Capability expansion and customization produce explainable differences, with no false inclusion of Wiki content or historical data |
| 4 | New-user and Agent walkthroughs | An independent operator completes first repair, Wiki generation and one adopted-copy upgrade from the docs, recording blockers and extra assistance |

Use PDCA, independent Fresh Review and separate commits for implementation batches. The current deliverable is a design document; these product acceptances await implementation.

Use real tarballs on new and existing hosts. Negative cases include docs-only without Git, monolingual Chinese documents, subdirectories and explicit nested projects, paths with spaces, customized configuration, checks conflicts, repeated init, Notes without HEAD, existing bilingual scope and frozen history. Read-only comparison also covers different bytes at the same version, conditional projection changes, custom terminology paths, limits around deleted package items, confined and external symlinks and read failures. Verify no unintended changes to files, index, refs or archive manifests.

Reuse repository documentation, type, tool, installation, workspace, Notes and adoption acceptance entry points, selecting coverage for the specific change; changed resource rules and entrances require actual-installation acceptance. Usability trials separately record task success, time to first useful result, navigation errors and lost upgrade customization. Acceptance fixtures must have no implicit capability expansion, wrong-target writes or loss of customization or history.
