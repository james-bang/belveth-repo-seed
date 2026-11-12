---
description: "Unify shared i18n materials and define how each Skill, Agent and tool selects and reads them."
---

# Shared i18n materials and Skill consumption design

English | [中文](2026-11-11-i18n-resource-ownership.zh.md)

## Summary

Put all nine existing i18n material files in assets/references/i18n, including terminology and translation-prompt.md. Adopted hosts receive them at .agents/references/i18n. Agents and tools select the same host files through one configuration; each Skill states when to read which material. The template remains shared reference material with an executable rendering contract and is not moved into src.

- Date: 2026-11-11.
- Status: implemented. Batches 0–5 follow PDCA, independent Fresh Review and scoped commits. Unfiltered complete acceptance passed all eight checks.
- Git basis: `c4826e74ed0762c4bb8a3f0d870b3e596ff49d30`.
- Working-tree basis: the design began with 111 changed paths, including optional-document retirement and the proposal. Scoped staging preserves the other 102 paths as uncommitted work.
- Decision owner: [i18n resource ownership decision](../../.agents/notes/implemented/architecture/2026-11-11-i18n-resource-ownership.md).

## Table of Contents

- [Outcomes and scope](#outcome)
- [Verified current consumers](#current)
- [Ownership and target layout](#ownership)
- [How each Skill reads materials](#skills)
- [Reading and invocation rules](#reading)
- [Configuration and selected inputs](#configuration)
- [Tool consumption](#tools)
- [Delivery, links and language scope](#delivery)
- [Migration and lifecycle](#migration)
- [Upstream adoption decisions](#upstream)
- [Implementation batches](#batches)
- [Acceptance and limits](#acceptance)
- [Trade-offs and review decisions](#review)

<a id="outcome"></a>

## Outcomes and scope

A newcomer follows the project entry to shared i18n materials without locating package source files or implicitly activating a manual-only workflow. A monolingual project can keep the methods without translation duties. A bilingual project maintains only its configured content scope. A customized project keeps its selected terminology and prompt, and both its Agents and tools use those same bytes.

This design reorganizes existing materials and makes their consumers explicit. It preserves current foundation domains, Wiki/Notes modules, command names, full-file pairing records, snapshots and merge protocol. It adds no daily i18n Skill, automatic model service, duplicate module switch or separate assets/i18n directory. It does not restore retired optional documentation bundles.

<a id="current"></a>

## Verified current consumers

The upstream basis is `fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159`. Its current tracked files and call sites were inspected; historical usage is supported by Git records, not by replaying historical model requests. The [existing notice](../../packages/repo-seed/licenses/DSH-NOTICE.txt) remains the attribution owner.

| Consumer | Current evidence | Design implication |
|---|---|---|
| Upstream extended translation Skill | The whole-document path reads listed sources, including the [template](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/.agents/skills/dsh-translate-docs/SKILL.md); it says Agents do not render it | Preserve an explicit Agent reading path as well as programmatic consumption |
| Upstream documentation and historical decisions | The [pairing contract](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/docs/i18n/README.md) links the template; [the archived protocol decision](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/.agents/notes/archived/process/2026-07-23-translation-prompt-v4-contract.md) explains calibration and compatibility | Shared reference ownership covers multiple readers |
| Upstream checker and tests | [The checker](https://github.com/deepseek-ai/deepseek-harness/blob/fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159/scripts/verify-translation-prompt.ts) reads the file; doc-sync runs it; tests exercise rendering and recorded responses | The template is an actively checked input, not an unreferenced file |
| Repo Seed tools | [brief](../../packages/repo-seed/src/foundation/i18n/gen-translation-brief.ts) selects terminology; [check-prompt](../../packages/repo-seed/src/foundation/i18n/verify-translation-prompt.ts) reads selected terminology and template; [the parser](../../packages/repo-seed/src/foundation/i18n/translation-pairing.ts) accepts terminology and optional prompt | Agent and tool inputs share exact configured host paths |
| Repo Seed Agent workflow | [The adopted Skill source](../../packages/repo-seed/assets/skills/dsh-translate-docs/SKILL.md) also lists the template in its whole-document sources | Update that reference; keep the manual invocation boundary |

Historical upstream commits record six cookbook translations ([3d0ad3db3e](https://github.com/deepseek-ai/deepseek-harness/commit/3d0ad3db3e4002c565f7d592a152429e306843f7)), five core documents ([ec47f2e40f](https://github.com/deepseek-ai/deepseek-harness/commit/ec47f2e40fdfbff3809ad1db874f9d5df9db33c4)) and 146 RFC pairs ([2565133af3](https://github.com/deepseek-ai/deepseek-harness/commit/2565133af3840bfe6dae4b7284eb796718d02171)) produced through the committed pipeline. The current inspected repositories retain renderer/checker/test consumers; no maintained model-calling translation entry was found. These are different claims and neither makes the template unused.

<a id="ownership"></a>

## Ownership and target layout

The asset tree owns shared material sources. The host tree owns its adopted copies and deliberate customization. Skills own task flow; foundation/i18n owns executable behavior. A file can be read by an Agent and a parser without requiring two copies or two owners in the same host.

```text
packages/repo-seed/
├─ assets/
│  ├─ skills/
│  │  └─ existing Skills
│  └─ references/
│     ├─ documentation-standard.{md,zh.md,i18n.yaml}
│     ├─ okf.md
│     └─ i18n/
│        ├─ maintenance.{md,zh.md,i18n.yaml}
│        ├─ translation-rules.{md,zh.md,i18n.yaml}
│        ├─ terminology.md
│        ├─ translation-prompt.md
│        └─ style-samples.md
└─ src/foundation/i18n/
   ├─ translation-prompt.ts
   ├─ verify-translation-prompt.ts
   └─ existing operations, README, merge setup and checked examples
```

The former i18n README triplet becomes maintenance, avoiding accidental selection by a host-wide README pairing pattern. Two triplets plus three single files account for all nine existing files. Remove the old assets/docs/i18n directory only after updating its consumers. No template or terminology Markdown moves into src, and no separate package-only default directory is created.

Installed hosts receive the nine files under .agents/references/i18n. Optional project-specific files can stay at any legal configured host path, with .agents/i18n as a suggested location only. Document sidecars remain beside actual documents. Existing source READMEs, merge instructions and formally checked example files retain their current uses and are not relocated by this proposal.

<a id="skills"></a>

## How each Skill reads materials

The following reading contract is implemented in the source and adopted Skills. Project scope and selected inputs are resolved first. maintenance and translation-rules use the appropriate language companion; terminology and prompt always mean the exact selected files defined below. style-samples is shared bilingual calibration material.

| Entry or Skill | Trigger | Read | Do not infer |
|---|---|---|---|
| Project AGENTS and the shared documentation standard | Project adopts i18n for the target content | Unified configuration and direct maintenance entry | No copied full workflow or automatic extended Skill |
| dsh-doc | Create/change/move in-scope bilingual content | maintenance, translation-rules and selected terminology; style-samples for a new pair or register uncertainty | No routine template load, generated brief or delegated translation |
| dsh-prose-standard | Review/edit bilingual wording | Applicable maintenance rules, translation-rules and selected terminology; style-samples when judging register | No default machine-template load or translation orchestration |
| dsh-trim-cot-leakage | Trim in-scope prose | Its existing prose rules; consult translation-rules/terminology when the bilingual edit affects meaning or terms | No template load merely because Markdown is present |
| dsh-translate-docs: update | User explicitly invokes the Skill for an existing pair | Generated brief first; targeted shared references only when inline rules/context cannot resolve a decision | No full corpus/template reload for every small change |
| dsh-translate-docs: whole document | Explicit Skill invocation reaches new-pair or whole-document reconciliation | maintenance, translation-rules, selected terminology, selected translation-prompt and style-samples before translating | Reading the template does not render it, inject it as the active system prompt or require XML wrappers in the document |
| dsh-code-review | Review bilingual changes or prompt/rendering changes | Relevant shared contract, rules and selected terms; read the selected template and executable contract when that input/consumer changes | No automatic translation or extended-Skill invocation |
| dsh-find-simplifications | Assess i18n materials/consumers or change bilingual prose | Actual in-scope source and consumers; applicable rules/terminology; template when its retention/behavior is in scope | No deletion from an assumed lack of users, no corpus-wide preload |
| dsh-archive-agent-notes | Applicable Notes language/lifecycle work | Notes owner first; maintenance/rules/terms for active bilingual work | No default prompt load, no translation or link repairs inside frozen Notes |
| dsh-pre-push-checks | Select checks for an outgoing diff | Project command bindings and affected consumers; select prompt checks for changed template, terminology or renderer/checker behavior | No translation workflow, full reference reread or automatic confirmation |

These conditions do not prevent a Skill from reading a file that is itself the explicitly requested review/edit subject. They avoid unconditional context loading. No other Skill may infer an invocation of dsh-translate-docs from translation needs; preserve disable-model-invocation: true, user-invocable: true and local OpenAI allow_implicit_invocation: false.

<a id="reading"></a>

## Reading and invocation rules

1. Read the project entry and unified configuration to identify adoption, content scope, actual commands and protected history. Out-of-scope content has no new translation duty.
2. Enter shared maintenance directly through a relative link. From `.agents/skills/<name>/SKILL.md`, the default link is ../../references/i18n/maintenance.md; the same relationship works in asset sources and adopted hosts.
3. Resolve the selected terminology/prompt using the configuration rules below. A static default-reference link is navigation, not permission to ignore an explicit input path. Delegated work receives the resolved paths or the brief’s relevant content, not an independently guessed default.
4. Read only the task’s required material. A complete brief remains the update translator’s working set; an unanswerable term or whole-document escalation follows the explicit shared references.
5. Review meaning and structure before confirming named pairs, then run the project checks. A declared read path or green hash cannot establish that a model read or understood the material.

Ordinary work remains single-pass active-Agent maintenance, including ordinary new pairs, with final semantic/structure checking before confirmation. It does not generate a brief, spawn translation subagents, run the extended review sequence or render the machine template merely because i18n applies. Users may explicitly request a CLI brief without invoking the extended Skill. The extended workflow retains its existing delegation and review requirements when explicitly invoked.

For whole-document extended work, the template is a calibration/protocol reference alongside the rules. Preserve source meaning, protected structure and selected terminology; machine-response framing applies to the renderer/parser contract, while the authored document contains final Markdown only. Shared-reference reading never activates a Skill, calls a provider or grants frozen-record edits.

<a id="configuration"></a>

## Configuration and selected inputs

Keep .agents/repo-seed-config.yml as the sole runtime configuration, with existing checks selection and one i18n scope shared by modules. With delivered defaults, no terminology/prompt paths are required:

```yaml
i18n:
  include: ["docs/**/*.md"]
  ignore: []
  excluded: []
```

Optional terminology and prompt overrides go inside that same section:

```yaml
  terminology: .agents/i18n/terminology.md
  prompt: .agents/i18n/translation-prompt.md
```

| Input | No explicit field | Explicit field |
|---|---|---|
| Terminology | `<project>/.agents/references/i18n/terminology.md` | Exact project-relative i18n.terminology file |
| Template | `<project>/.agents/references/i18n/translation-prompt.md` | Exact project-relative i18n.prompt file |

Agents and tools use this same selection. They never read a host copy for the Agent and a hidden package default for the CLI. Each explicit file replaces its complete default; no implicit terminology merge or layered configuration is introduced. In-place customization of an adopted default remains possible and must not be overwritten. A separately maintained custom path is preferable when a project wants to distinguish its policy from package-supplied material.

Read-only inputs use lexical and resolved project confinement as refined by the [shared-ownership design](2026-11-12-shared-assets-ownership.md). Invalid supplied configuration fails; empty/absolute/escaping paths, external/dangling/cyclic symlinks and missing/unreadable selected files fail without fallback. Internal read-only aliases are allowed; configuration and resource writes remain strict. brief does not read the prompt body or require its file to exist. check/confirm/merge do not read either body. Exclude non-pairable custom inputs by exact path only if the selected content scope would otherwise include them.

check-prompt remains a standalone contract check and does not itself adopt i18n. With no i18n section, it can check the default reference files under the explicitly selected project root; missing files are an explicit error. Package-source validation uses a temporary host assembled from the package assets, so reference lookup follows actual installation paths. Do not probe node_modules, another installed version or the old docs/i18n path. Preserve other host settings and comments.

<a id="tools"></a>

## Tool consumption

| Tool or API | Actual target consumption |
|---|---|
| i18n check / confirm / merge | Existing scope, documents, records and Git inputs; no template or terminology body read |
| i18n brief | Existing adopted-i18n requirement and confirmed source context; read selected terminology and emit relevant rows plus the existing rule digest |
| i18n check-prompt / --snapshot | Read selected template and selected terminology; retain package-owned fixed examples/recorded response for conformance and snapshot checks |
| translation-prompt.ts | Accept caller-provided strings; extract the designated template fence, substitute three placeholders, assemble messages and parse the response |
| Existing tests and acceptance | Exercise default/explicit selections, protocol failures, delivered paths and snapshots; no provider calls |

Reuse a small input selector inside the existing i18n domain and current foundation/workspace configuration code. Keep the existing explicit package root only where fixed checker examples require it. No new resource registry, package-discovery layer, CLI resource-export command or model client is needed. Update diagnostic/result paths to report the files actually read.

Preserve the template body fence, placeholders, three-section response protocol, default terminology and default golden request/response bytes. Move outer explanatory links with their owner; do not bulk-replace example paths inside the machine template. Explicit custom inputs use separate meaningful tests rather than refreshing the default golden to make checks pass.

<a id="delivery"></a>

## Delivery, links and language scope

The existing [material reader](../../packages/repo-seed/src/foundation/adoption/materials.ts) traverses assets/references and assets/skills and reads assets/repo-seed-config.yml, so all nine reference files use the shared delivery tree. init supplies them alongside shared Skills and selected module material, stops creating host docs/i18n, and does not create a customization directory by default. Keep existing-file preservation; init is not an upgrade command or an automatic host-AGENTS editor.

Update source and adopted-copy relative links in the same change, including Skill default references, maintenance navigation, template prose, tool READMEs and active inbound links. All default input files are delivered locally, avoiding a separate package-only i18n link branch. Cross-links to executable source still follow existing installed-package adaptation and must be verified in real installs. Preserve locales, query/fragment suffixes and source-offset semantics; adapted sidecars describe adapted bytes.

Add shared references to ordinary Markdown/link checks without adding all references to the default host bilingual scope. Package maintainers own the two shared triplets’ translations; this repository pairs the physical asset sources once through its source scope; root shared directory aliases read those same files. Terminology, translation-prompt and style-samples remain excluded single-file formats. Remove obsolete docs/i18n exclusions and the old delivery branch. A host that deliberately expands its scope must declare its own exact exceptions.

A monolingual host receives nine method/reference files without adopting translation duties. A host-owned edit to any supplied file remains customization requiring review during updates. Shared rules remain available after i18n exit; do not treat the reference directory as exclusively owned by the optional checker.

<a id="migration"></a>

## Migration and lifecycle

Publish migration instructions in the existing CLI README with the default-path change. Name affected users, exact old/new input paths, required configuration changes, ordered actions and observable checks. Preserve explicit old paths when a project deliberately keeps them; this requires no permanent implicit compatibility probe.

1. Record the actual old package/tarball, dirty files/index, configuration, nine old materials, adopted Skills, active inbound links, pairing state, Git registration and snapshot refs. Compare against that exact version’s adapted delivery; unknown provenance is preserved.
2. Review the new nine-file reference delivery and selected Skill changes. Move unchanged old materials to their corresponding new locations; map the README triplet to maintenance. Repair links and adapted sidecars. Existing customized destinations must not be overwritten.
3. Preserve custom terminology/template bytes either in place with explicit fields or at a chosen new host path. Bind the same inputs for Agents, brief and check-prompt. Merge customized guidance semantically; preserve unrelated YAML fields/comments and business scope.
4. Update the host entry explicitly and confirm only reviewed affected pairs. Preserve business documents, Notes, their sidecars, Git objects/refs, driver registration and sealed history. Remove only exact old delivery files whose consumers/customizations are accounted for; leave unrelated docs/i18n content in place.
5. Exercise default/custom maintenance, extended-workflow reading paths, prompt checks, error cases, interrupted merge and exit/rejoin. Restore only this migration’s own changes on failure and retain the old usable combination for hosts not yet migrated.

i18n exit removes only its selected checks/scope and adoption-owned Git registration under existing restoration rules. Keep shared references, deliberate customization, retained content and recovery data; Notes language transitions and frozen protection remain independently governed. Rejoin checks preserved pairs against recoverable confirmed content before any confirmation. Do not re-record everything as a substitute for review.

<a id="upstream"></a>

## Upstream adoption decisions

| Upstream change or local adaptation | Decision | Boundaries |
|---|---|---|
| Explicit-only translation and template reading reference | Retain | Preserve both invocation flags/local OpenAI policy, update the whole-document reference to the selected shared template |
| English UI sentence case | Selectively adopt | Generic UI wording only, respecting proper nouns and explicit host style; no DSH UI API/check dependency |
| Upgrade-guide method | Adopt method within dsh-doc | Same-change affected-user/old-new/migration/verification guidance, no new Skill, fixed kind/version tree or 500-word gate |
| DSH persistence templates | Do not import | No Session/storage/release reconstruction requirements |
| Leakage-trimming wording | Keep current method | No standalone wording sweep or historical-link modernization |
| Delete implemented mechanical Notes | Defer policy adoption | Keep current keep/archive, monolingual support and frozen protection |
| Per-section pairing hashes | Defer protocol migration | Keep full-file Git blob SHA-1, snapshots, current brief/recovery/merge behavior |

The implemented decision records the exact upstream revision, selected UI casing/migration methods, adaptations and actual checks. Existing attribution and notices are unchanged. Source assets remain authoritative; adopted root copies retain intentional link adaptations.

<a id="batches"></a>

## Implementation batches

Batches 0–5 and their scoped commits are authorized. Keep the existing optional-document retirement and this design independently reviewable; do not bundle all current dirty paths into resource commits. Each batch defines its scope, behavior and meaningful positive/negative cases under PDCA, then uses independent Fresh Review of the final diff/callers, corrects and rechecks findings, and commits only the named scope.

| Batch | Scope | Required evidence |
|---|---|---|
| 0: basis | Actual commits, dirty bytes/index, old tarball, custom inputs, consumers, attribution, seals and refs | Reproducible preservation/scenario manifest; ignored evidence needs no empty commit |
| 1: generic writing methods | Selected UI casing/migration methods and actual upstream attribution; source/adopted Skill synchronization | Documentation and invocation metadata checks; no new Skill or invocation-policy change |
| 2: unified selection | Shared terminology/template selection and optional prompt field, initially retaining old default paths; update applicable reading rules and selection documentation | Agent/tool selection agreement, custom inputs, relevant invalid-input cases, no unrelated prompt read by brief, default golden bytes |
| 3: shared relocation | Move all nine files and switch defaults atomically; update Skill/entry links, adopted copies, init, scopes/exceptions, diagnostics and CLI migration instructions | Source/bundle/tarball links, adapted sidecars, declared reading matrix and metadata; no old active default or new host translation duty |
| 4: migration/lifecycle | Old defaults/custom/unknown inputs, host entry update, interrupted merge, exit/rejoin and recovery | Preserve all baseline scenario identities, content/configuration, Git registration/refs and sealed history; shared references survive exit |
| 5: complete acceptance | Current explanations and actual decision status, remove empty old asset directories and obsolete branches | Unfiltered test:all, real installed package, attribution/seals/refs and explicit remaining limits |

The design was committed as aab73a0; batches 1–4 as 859e411, 8b64b7e, 318a761 and 802af7d. Batch 0 retains ignored baseline evidence without an empty commit. Batch 5 passed unfiltered complete acceptance, retaining all 12 adoption and 66 lifecycle identities; the implemented decision records package hashes and verification limits.

Repair affected existing cases and docs in the owning batch; do not leave broken intermediate commits for batch 4. Documentation changes run test:docs and diff checks. Tool batches additionally run lint, test:tools and applicable package/workspace/adoption/Notes acceptance; finish with the unfiltered aggregate. Keep the current 12 adoption identities and 66 lifecycle identities, refreshing their basis before implementation rather than dropping coverage to match the new tree.

<a id="acceptance"></a>

## Acceptance and limits

| Concern | Observable acceptance |
|---|---|
| Reading entry | Each applicable Skill links directly to neutral references; template reading is explicit in whole-document translation; briefed updates do not require the full corpus |
| Invocation | Both frontmatter flags and local OpenAI policy remain; reference reading does not chain into the manual Skill |
| Default inputs | A fresh adopted host has one selected terminology/template copy; Agent instructions and CLI resolve the same paths; package-material checks use assembled host paths |
| Custom inputs | A distinct term/template marker demonstrates the configured file is actually consumed; stale unselected defaults cannot affect output; missing inputs fail |
| Prompt behavior | Default rendered request/recorded response remain byte-identical; custom changes use separate cases; no model call is introduced |
| Delivery/scope | Nine files and adapted sidecars/links survive real packaging and nested roots; monolingual projects acquire no content pairing obligation |
| History/lifecycle | Full-file records, snapshots and merge failures retain coverage; frozen bodies/outbound links, attribution, unrelated work and index are preserved |

Static links and invocation metadata prove declared paths and policies, not actual model reading or obedience. Mechanical checks do not establish faithful translation. Actual checks, installed-package migration evidence and complete-acceptance status are recorded in the implemented decision. Real-Agent execution, live provider requests, remote CI, publication and untested platforms remain outside this evidence.

<a id="review"></a>

## Trade-offs and review decisions

Shared delivery gives Agents a directly discoverable path and lets tools read the same host inputs, at the cost of nine supplied reference files and deliberate update review. A file format or machine consumer does not alone justify a separate runtime directory. Putting the template in src or a package-only default directory would add package-path discovery for its existing Agent reader. Duplicating it into both trees would create competing versions.

The implemented decisions are: one nine-file shared reference home; task-specific Skill reading without a new Skill; host-relative default inputs plus explicit terminology/prompt overrides; existing template/rendering checks and protocols retained; only generic UI casing/migration methods adopted from upstream. Implementation and scoped commits follow batches 0–5; real-Agent/provider execution is not required by this migration.

The owner is now implemented. This decision refines material placement and input selection within the [foundation boundaries](../../.agents/notes/implemented/architecture/2026-11-11-foundation-domain-boundaries.md). The separately preserved optional-document retirement and [Notes/i18n independence](../../.agents/notes/implemented/process/2026-09-22-notes-i18n-decoupling.md) retain their distinct scope and rationale. No older Note is fully superseded or archived, and frozen records remain unchanged.

## Dev Note

None.
