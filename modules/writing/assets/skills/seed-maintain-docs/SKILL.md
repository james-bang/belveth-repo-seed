---
name: seed-maintain-docs
description: Create, restructure, review, audit, or migrate project Markdown documentation, package READMEs, and the documentation website using audience-first hierarchy, format-owned metadata, summary/contents navigation, progressive user-to-developer detail, executed-operation fact-checking, and repository validation. Use for new or revised project docs, docs-tree organization, documentation-quality audits and budgets, and website page publishing.
---

# Project documentation

<!-- repo-seed:if i18n -->
For content in the project’s selected bilingual scope, read the [maintenance contract](../../../../i18n/assets/references/i18n/maintenance.md), [translation rules](../../../../i18n/assets/references/i18n/translation-rules.md) and selected terminology. Use [style samples](../../../../i18n/assets/references/i18n/style-samples.md) for new pairs or uncertain register. Ordinary maintenance does not load the template, generate briefs or invoke the manual translation Skill.
<!-- repo-seed:endif -->

## Summary

The documentation standard: make every page searchable, newcomer-readable, and exact enough for agents and maintainers, and, when a website exists, keep it a tested projection of repository Markdown. Apply repository `AGENTS.md` files and executed gates first, then this workflow for format-owned metadata, progressive detail, corpus audits, and website publication. Preserve one owner per fact: source, tests, generated catalogs, package READMEs, guides, decision records, and temporary working records each keep their own kind of truth. Use the neutral example in [review criteria](references/review.md#reference-example) to calibrate structure without assuming product behavior.

## Table of Contents

- [Workflow](#workflow)
- [Fact-check procedure: test, do not assume](#fact-check-procedure-test-do-not-assume)
- [Kind system and templates](#kind-system-and-templates)
- [Voice rules](#voice-rules)
- [Quality criteria](#quality-criteria)
- [Audit the corpus](#audit-the-corpus)
- [Wordcount budgets](#wordcount-budgets)
- [Website publication](#website-publication)
- [Detailed references](#detailed-references)
- [Validation](#validation)
- [Dev Note](#dev-note)

## Workflow

Follow this sequence for each requested scope. Keep the common reader path brief, but do not delete failures, ownership, limitations, or other required contracts merely to reduce words.

1. Read root and more-specific `AGENTS.md`, [the documentation standard](../../references/documentation-standard.md), the target page, its source/tests, navigation owner, and project-selected format rules. Resolve required check commands, content ownership, and protected paths from those entries; report missing bindings instead of inventing them.
2. For a broken link, run the host’s documentation check as a standalone command before editing. Confirm it reports the missing target. Repeat that command on its own after the repair.
3. Classify the page by one primary job and reader: product quick start, user task guide, contributor tutorial, architecture overview, package/subsystem reference, generated reference, agent instruction, decision record, or scratch.
4. Place the page at its nearest owner. Keep package contracts beside package code; use the selected documentation modules for cross-component material; follow their existing owners rather than introducing a new tree.
5. Define the reader's starting state, observable outcome, likely failure, recovery path, and next useful depth before writing details.
6. Add or revise YAML metadata — only where the format owner requires it; select a template by verified consumer behavior, not directory name — then write `Summary`, `Table of Contents`, user-facing content, developer-facing content, optional `Further Exploration`, and final `Dev Note` in that order where the document type permits.
7. Verify every claim against code, tests, generators, package metadata, or a current decision owner — and run the operations the page instructs, per the fact-check procedure below. Update the owner before any derivative artifact.
8. Run focused checks, then the project documentation aggregate and `git diff --check`; for tool changes also run the project type/lint and tool tests; re-read the complete diff for correctness and then for brevity and repository fit.

When a change breaks a host-visible command, configuration, data format or package entry, update the target project’s migration instructions in the same change. Name affected users, old and new behavior, ordered actions and observable verification. Use the host’s release owner and directory. Where it adopts the checked [upgrade guide](templates/upgrade-guide.md), list the English page in `docs.upgradeGuides` and run the host documentation aggregate. For a persisted-format change, follow the [compatibility evidence](references/review.md#persisted-format-changes).

## Fact-check procedure: test, do not assume

Documentation states how the product behaves today, and the only admissible evidence for an operation claim is having run it. This procedure is mandatory for every new document and every new paragraph that claims an operation, command, default, error, or platform difference.

1. **Classify the subject before writing install guidance.** Read the target project manifest, entry points, loading code, and existing configuration. Distinguish a directly called library, a component loaded by a framework, and an installable configuration layer. Installing a dependency does not prove that it is activated. Choose the matching template only after reproducing the actual consumption path; never copy another component’s setup merely because its folder looks similar.
2. **Run every claimed operation against the current checkout.** Execute each CLI command, config snippet, and profile or patch example exactly as the document will show it; write down only what you observed, including the exact output, warnings, and failure modes. If a claim depends on a key or a network you do not have, say so and name the verification owner instead of asserting the behavior.
3. **Delete what you could not reproduce.** Never carry a command, field, default value, or behavior from memory, analogy, or a neighboring package's README. When a claim fails to reproduce, fix the claim — not the test.
4. **Check old docs against the relevant baseline.** Compare project claims against current code and tests; use the configured PR base when reviewing a PR rather than assuming a default branch. A stale statement in the baseline is still wrong: correct it against the code, not against the old prose.

## Kind system and templates

Select a template by the document’s job and the target project’s verified consumption model. A format owner may require metadata; this skill does not impose product-specific `kind` values or derive types from export names.

- [Group map](templates/package-group.md): orient a capability family and link direct children without restating their contracts.
- [Component reference](templates/package-reference.md): explain a configured or loaded component’s actual setup and consumer-visible behavior.
- [Library](templates/package-library.md): explain callable entry points and caller obligations, without inventing activation steps.
- [Configuration bundle](templates/package-bundle.md): explain an actual installable collection or configuration layer, including activation, override, removal, and failure semantics.

<!-- repo-seed:if docs -->
For a host adopting the package format, record each English README path and verified kind in `docs.packageReadmes`, for example `packages/parser/README.md: package-library`. Include the page in the documentation scope. Run `repo-seed lint` to check kind and description in both in-scope languages and the English Summary (at most 100 words). Leaf packages also require Table of Contents and Dev Note, with 概述, 目录 and 开发备注 in Chinese. Group maps keep their own navigation. Confirm model-visible effects and limitations against the actual consumer; bind any specialized checks in the host.
<!-- repo-seed:endif -->

Read the document’s owning content requirements before its template. Preserve the project’s existing format and parser requirements. Introduce a new kind only if the project has a real template-selection consumer and an unambiguous owner; update its mapping and focused checks together.

## Voice rules

These rules decide what a section may say. They apply to every authored human-facing page, and to package READMEs with particular force.

- **Summary says what the subject does.** The opening `Summary` and the user-facing sections describe what a user or agent can DO with the subject — outcomes, benefits, when to choose it, main cost — never its role, type, or internal identity. In a package Summary, “what it is” means only its reader-visible capability, not its registrations or internal components. Omit source identifiers unless the reader directly uses them in configuration, a command, or a public API. "The component registers a callback and appends internal event records" is identity narration; "you can save a note per message and it survives restarts" is what it does.
- **Developer sections explain, never enumerate.** Folded implementation content covers the overall design concept, architecture, and hand-waving dataflow — enough to understand how the package works — and links code for exact detail. No full API catalogs, exhaustive column lists, event-payload enumerations, or JSDoc restatement inside the folds.
- **Dev Note is the only slop zone.** Partial ideas, scratches, undecided directions, measured artifacts, and working hypotheses live only in the final Dev Note, marked explicitly non-authoritative. Every other section is polished, current-state prose.
- **Current state only.** Describe current compatibility obligations and supported migration procedures where readers need them. Keep repository change stories in decision or incident records, and unresolved working context in Dev Note; do not turn a current-state page into an implementation diary.
- **Use controlled technical English.** Give each sentence an explicit actor and one main action when ambiguity can change behavior. Reuse one term per concept, prefer direct verbs, split stacked instructions and conditions, and preserve modality and exceptions. Apply the non-certified, ASD-STE100-inspired discipline in [the page-style reference](references/style.md#controlled-technical-english). Do not force a shorter sentence when precision would fall.

## Quality criteria

Use these definitions in review. Each section opens with a short orienting paragraph before subsections or exhaustive detail.

- **Brief:** the common path contains only facts needed for its outcome; exhaustive truth remains one direct link or detail layer away.
- **Intuitive:** prerequisites precede dependent concepts, one next action is obvious, and headings use terms readers search for.
- **Friendly:** readers can recognize success, understand risk before acting, recover from likely failure, and choose whether to continue deeper.
- **Accurate:** each durable claim has one owner and a verification path proportionate to its risk.
- **Agent-readable:** metadata, stable headings, anchors, terminology, ownership, and current/proposed status support targeted retrieval without loading the corpus.
- **Newcomer-complete:** a professional engineer with no repository context can reconstruct the relevant architecture or feature through three to five linked pages.

Do not apply a universal word limit to exhaustive references. Measure entry-path length, unrelated material scanned for one lookup, largest section, heading count, and page size; split by an existing domain owner when retrieval cost is high.

## Audit the corpus

Read, do not re-summarize, [documentation standard](../../references/documentation-standard.md) for hierarchy, tutorial/reference forms, taxonomy, budgets, and the slop checklist, and [root AGENTS.md](../../../../../AGENTS.md) for the project’s selected task rules, decision owner, and protected material. Apply the declared exclusions to discovery, review, and edits; frozen history is not an evolving prose target.

Apply the standard's authoring order to every human-facing document in scope (formats owned elsewhere keep their own structure): locate the document and state its own subject; set the permitted detail level and move deeper explanations to owning descendants with links; classify tutorial or reference from intended use, not path; for a tutorial, order concepts by prerequisite and difficulty; split substantial mixed forms. Then check placement constraints: generated catalogs are never hand-edited; a move is atomic with every inbound link repaired in the same change.

After the structural pass, hunt the slop checklist with the cheapest probes first. Use [seed-trim-reasoning](../seed-trim-reasoning/SKILL.md) for reasoning-transcript leakage, grep distinctive phrases to find duplicated rules, replace hand-written catalogs and status inventories with their authoritative owners, and remove migration plans and future-tense spec language from current-state documentation while retaining proposals and historical evidence in their owning formats. Measure outliers with a word-count scan; if removing prose changes a promised behavior rather than its explanation, propose the behavior change through the project’s decision owner first. Keep every load-bearing rule, preferably as one to three lines plus a link to its rationale; do not create a new explanation merely to relocate disposable reasoning.

## Wordcount budgets

<!-- repo-seed:if docs -->
Run `repo-seed docs budgets` to compare standing documents against ceilings in [.agents/repo-seed-config.yml](../../../../adoption/assets/repo-seed-config.yml); a red gate follows the ordered relocate-condense-raise policy in [documentation standard](../../references/documentation-standard.md#wordcount-budgets). Ceilings are guardrails, not reduction targets: at or below target, retain at least 5% headroom; raise a ceiling only when the words need the space, and justify the manifest diff in the PR.
<!-- repo-seed:endif -->

## Website publication

Apply this branch only when the target project has a documentation website. Read its actual source mapping, build, and publishing policy. Keep canonical Markdown separate from generated output; update routes, links, and navigation atomically when moving a page. Verify projected links, assets, anchors, locales, and the public selection with the project’s own commands. See [website publication](references/website-sync.md). A local build does not deploy the site or authorize publication.

## Detailed references

Load only the reference needed for the task. Each reference links directly from this file so the skill has no deep reference chain.

- [Metadata and links](references/metadata-links-i18n.md): README frontmatter, template selection, description semantics, and repository paths.
- [Page structure and hierarchy](references/structure-hierarchy.md): mandatory section order, section summaries, user-to-developer progression, docs tree placement, small rule files, Further Exploration, and Dev Note ownership.
- [Page style](references/style.md): short Summary, `-----` section separators, foldable content sections, and emphasis discipline.
- [Review criteria](references/review.md): newcomer test, evidence checks, package README review, the reference example, and verification commands.
- [Website publication](references/website-sync.md): conditional source ownership, link behavior, preview validation, and deployment separation.

The README templates in [`templates/`](templates) are optional starting points for verified component shapes. They do not introduce a metadata classifier or package-specific checks.

Use [seed-write-prose](../seed-write-prose/SKILL.md) for sentence-level contract coverage and editorial judgment. The [neutral example](references/review.md#reference-example) illustrates layered explanation; it is not evidence about any target project.

## Validation

Validate the affected format, not merely Markdown syntax. A strong promise needs a focused valid fixture and an invalid fixture that proves the top-level gate can fail.

- README metadata: validate the actual format owner’s fields and template mapping, if present. Check descriptions for useful retrieval terms rather than advertising; do not invent metadata checks.
- Tutorials: exercise the documented entry path; identify unavailable prerequisites and the verification owner instead of claiming success.
- Generated references: run the target project’s freshness check when a generator exists; measure lookup cost rather than imposing a universal length limit.
- Component READMEs: verify consumer setup, behavior, failures, limitations, and applicable visible text. Run focused behavior tests when claims change and every documented command before asserting its result.
- Skills: run the repository’s skill-invocation metadata check.

Read the project entry for its actual documentation aggregate, focused checks, and any required type/lint and tool tests. Run the configured checks for the affected content and tools; keep documentation evidence separate from business behavior evidence. Report a missing required command or unavailable environment as a verification gap.

## Dev Note

None.
