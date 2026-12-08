# Documentation standard

English | [中文](documentation-standard.zh.md)

This file defines document structure, Markdown tiers, writing rules, and `verify-doc-budgets` ceilings. Use [seed-maintain-docs](../skills/seed-maintain-docs/SKILL.md) for placement and validation, and [seed-write-prose](../skills/seed-write-prose/SKILL.md) for required coverage and editorial judgment. One home per fact keeps rules consistent; standing instructions link to details so every session need not load the full corpus.

## Project applicability

All supplied skills are available as shared methods; their task and invocation conditions still apply. Availability does not adopt an optional module, require Notes, or expand bilingual scope. Read the project’s root `AGENTS.md` for adopted capabilities, task rules, fact owners, protected material, and actual check commands. Apply the rules selected there for the task; do not introduce another capability through a writing example. Templates require verified target-project facts; a passing check does not mean they are filled. Documentation and business checks provide separate evidence. Generators and websites require their own project configuration and verification. Design and evidence records preserve decisions, chronology and results under their own format.

Before creating, editing or reviewing a document, read its format owner identified by the project entry. Read that owner’s content requirements before using a template. Navigation pages explain purpose and entry points; templates are starting points, not separate rule owners. Missing required facts or rules remain explicit gaps.

<!-- repo-seed:if i18n -->
For content in the host’s selected bilingual scope, follow the shared [i18n reference materials](../../../i18n/assets/references/i18n/) and resolve terminology/template paths through the unified configuration. Ordinary documentation work does not activate the manual extended translation Skill.
<!-- repo-seed:endif -->

## Document structure

These structure rules apply to human-facing documentation; decision and evidence records retain their owning formats. An incident report is an incident-scoped reference; chronology records evidence, not a teaching sequence. A document's subject and tree position fix its scope: describe its own subject at appropriate detail and direct children only by purpose, responsibility, and high-level behavior; link to the owning descendant for lower-level detail. Document type does not widen that scope. A reference may be exhaustive only about its own subject. Testing mechanisms, fixtures, and harnesses belong at the lowest owning level; higher documents link there.

Classify every in-scope document as a tutorial or reference. Tutorials follow an ordered path to an outcome and introduce only what each step needs. References define a lookup scope and current behavior without a teaching sequence. Separate substantial tutorial and reference content; label a section when either part is small.

Before writing a tutorial, privately classify the reader's starting knowledge and each concept as beginner, intermediate, or advanced. Establish prerequisites before dependent concepts, increase difficulty gradually, and move unnecessary advanced material to a later tutorial or reference.

Author in this order: locate the document in the tree; set its permitted detail; choose tutorial or reference; for a tutorial, order concepts by prerequisite and difficulty; relocate descendant-owned detail; replace lower-level explanations with links to their owners.

## The tier taxonomy: one home per fact

Each fact has one home: the tier whose job it is; elsewhere, link there.

| Tier | Job | Does NOT belong there |
|---|---|---|
| Root `AGENTS.md` | Standing orders: rules an agent needs in context in every session, one to three lines each, linking its home | Stories, worked examples, situational procedures, anything restated from a linked home |
| Subtree `AGENTS.md` | Orders specific to that subtree | Repo-wide rules the root file already carries |
| Incident records | Incident stories and their causal evidence | Unrelated project history |
| Procedures | Step-by-step how-tos with numbered verify steps | Extended design rationale (→ its project decision owner) |
| Package README | The per-package contract: config, semantics, limitations, extension points, and effects visible to its consumers (including model-visible behavior when applicable) | JSDoc restatement, generated-catalog restatement (event/tool tables), other packages' concerns |
| Skills (`.agents/skills/`) | Reusable workflows and specialized decision standards | Product and runtime contracts (→ docs or source) |

Bind each subject to the project’s actual owner: architecture describes composition, interface references define contracts, task documentation teaches outcomes, contributor instructions own verified commands, procedures capture repeatable practices, and incident records retain failure evidence. These roles do not require particular files or a new documentation tree.

Placement: failure evidence → incident records; rationale → the project decision owner; repeatable actions → procedures; type definitions → interface references; package contracts → READMEs; standing orders → root `AGENTS.md` with a rationale link.

## Writing rules

- **Document current state, not change history.** Name live mechanisms, not PRs, commits, stack positions, or "previously/now/no longer". Keep history in commits, PRs, decision records, or incident records. General format prose links to the project’s owning version/status definition instead of duplicating a changing version number; retain numbers for version-specific contracts, examples, or evidence.
- **One physical line per paragraph** (`verify-md-wrap`): use editor soft-wrap. Code blocks, tables, and list structure keep their formatting; code comments stay under the linter's column limit.
- **Update the owning reference when its documented interface changes.** Verify excerpts and examples against source using the host language’s tools; public Markdown checks do not supply business code compilation or API generation.
- **Comments and JSDoc state complete contracts, not reasoning transcripts.** Preserve behavior, failure, timing, ownership, modality, exceptions, consequences, and non-obvious orientation; delete narration, test walkthroughs, review analysis, and code restatement. Keep the local contract and link its rationale. Use [seed-write-prose](../skills/seed-write-prose/SKILL.md) for details.
- Write directly: name actors and facts so a reader can identify who acts and what is verified. Use project-defined terms only with their owning definition. Name the exact check, type, API, operation, or behavior instead of metaphorical "gate", "vocabulary", or "surface".

## Wordcount Budgets

[.agents/repo-seed-config.yml](../../../adoption/assets/repo-seed-config.yml) sets standing-doc ceilings. Run the project command for `verify-doc-budgets`; the checker rejects excess or missing files.

When the gate goes red:

1. **Relocate** content that belongs in another tier; leave a one-line link if needed.
2. **Condense** content that belongs here but can be shorter.
3. **Raise** the ceiling only when the words need the space; justify the manifest diff in the PR. A too-low ceiling is a budget bug.

Ceilings are guardrails, not reduction targets. At or below target, retain at least 5% headroom; above target, freeze the ceiling until relocation or condensation brings the document under target. Lower a ceiling only when the document still has room. Active targets: root `AGENTS.md` ≤ 1,950 and this file ≤ 1,320. Review governs unbudgeted tiers.

## The slop checklist

Hunt these in any doc; [seed-maintain-docs](../skills/seed-maintain-docs/SKILL.md) runs this list as an audit:

- The same rule stated in more than one home. Grep a distinctive phrase; keep one home and link the rest.
- Narrated history or war stories: "previously", "now", "no longer", "used to", "renamed", "was moved", PRs, or commits. State the current fact; link its decision or incident record when needed.
- Implementation-status annotations in prose or diagrams ("implemented!", "future: …"). Status rots; the repo layout and package manifests carry it.
- Hand-restated catalogs, JSDoc, or inventories of tests, packages, and status when source or a generator is authoritative.
- Reasoning transcripts: step-by-step implementation narration, proof of obvious branches, test walkthroughs, or rejected local alternatives. Keep the resulting contract or durable rationale; delete the path used to derive it.
- Rationale repeated beside sibling methods instead of once at the owning capability or helper.
- Paragraph walls: one paragraph carrying several rules and parenthetical asides. Split it or demote the detail to its home.
- Emphasis inflation: bold, CAPS, or "critically" everywhere means nothing stands out. Reserve emphasis for the clause that changes behavior.
- Spec-speak on a current-state page: "should", migration plans, acceptance checklists. Describe verified behavior in the present tense; proposals and historical evidence follow their owning formats.

## Cross-reference with machine-checkable links, never free prose

Link repository references with relative Markdown paths, never bare filenames or decision-record numbers. `verify-md-links` rejects missing targets and dead `#fragment` anchors.
