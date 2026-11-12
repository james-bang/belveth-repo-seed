# Agent Notes

English | [中文](README.zh.md)

An **Agent Note** records a decision or proposal that affects this codebase — the *why* and *what we gave up*, the parts code and docs can't carry. This reference defines where Agent Notes live, when to write one, and [the in-file format](#the-file-format).

Notes can be adopted with the public documentation foundation alone. The [project entry](../../../AGENTS.md) binds checks and selects any bilingual scope. English-only Notes are complete records; bilingual Notes use an English/Chinese/sidecar triplet under the project-selected i18n rules. Preserve existing host records and archive-manifest bytes during adoption; only a new host without a manifest starts empty. Keep archive paths in historical ignore with inbound-link and seal checks.

<a id="language-maintenance"></a>

## Language maintenance

An English `foo.md` is authoritative outside bilingual scope. Within the explicitly selected scope, `foo.md`, `foo.zh.md` and `foo.i18n.yaml` are required, both languages have equal authority, and either can lead an update. Missing companions do not opt a record out of that scope. Notes checks require a primary `yyyy-mm-dd-topic.md` (with no dots in the topic) and treat all same-stem attachments as opaque files. i18n checks completeness and synchronization only within the selected scope.

To leave bilingual maintenance for selected active Notes:

1. Review both sides, resolve decisions present in only one language, and commit recoverable pairs to reachable Git history. Record the pre-change commit so a normal clone can recover them.
2. Explicitly change project policy and i18n scope. Name the primary record as the current reading and maintenance target. Translations and sidecars may remain as inactive attachments: the sidecar points to the last confirmed snapshots, while retained document text may have drifted and carries no synchronization promise. Repair editable navigation so readers can distinguish current decisions from retained translations; do not alter frozen archives.
3. Run the remaining Markdown and Notes checks. Keep i18n for any other selected consumers; otherwise restore only owned Git merge registrations and remove its check selection and configuration section. Retain guidance still used for navigation, or repair those links before removing unused materials. Initialization preserves existing files rather than repairing adopted links.
4. On failure, restore only this operation’s files and configuration from the recorded state, preserve unrelated work, and verify the original combination.

To re-enable bilingual maintenance, declare the scope and run the pairing check before confirmation. Review retained attachments against the recorded baseline, recover missing confirmed text from history, and synchronize the current documents. If companions were explicitly removed, create and review them from the current record. Restore language links and confirm only reviewed pairs. Old sidecars and bulk hash updates cannot establish synchronization. After confirmation, both languages regain equal authority. Frozen translations remain untouched.

## Layout and naming

Every Agent Note has two axes, both encoded in its **path** — `{lifecycle}/{class}/yyyy-mm-dd-topic-title.md`:

- **Lifecycle** (the top-level folder) is the Agent Note's status, and an Agent Note moves between folders as that status changes:
  - **`proposed/`** — proposals reviewed before implementation; not yet built (or only partly).
  - **`implemented/`** — the decision shipped. The file records what was decided and what was rejected, and is **kept current with what actually shipped**: when the code later moves a file, renames a package, or changes a key/default, the Agent Note is updated in the same change to match (facts only — paths, names, structure — not the decision itself). See [implemented-record guidance](implemented.md).
  - **`rejected/`** — the proposal was considered and declined. Keep it only while its rationale prevents a tempting, meaningful mistake; otherwise delete the Note and all its files.
- **Class** (the nested folder) is the *kind* of decision — see [Classification](#classification) below.

The date in the filename is when the topic was **first proposed** (per git history). Cross-references between Agent Notes use relative markdown links (`[topic](../../../../implemented/architecture/2026-…-….md)`) — never bare prose or numbers — so they are mechanically checkable and survive moves between folders.

The active lifecycle tree is the working inventory: browse its lifecycle/class folders or search the repository. Do not add a centralized `INDEX.md`: it duplicates path, date, and title facts and makes unrelated additions and moves contend on one file. Regenerating an index does not remove that contention; an on-demand renderer adds a command without improving on tree navigation, and a handwritten index also risks omission and ordering errors. Readers use the tree or search rather than a single chronological page. Low-future-value implemented records move to the separate frozen [`archived/`](archiving.md) tree described below.

<a id="classification"></a>

## Classification

Each Agent Note belongs to one path-encoded class from the closed set in [`agent-note-tree.ts`](../../../src/modules/notes/agent-note-tree.ts); the classification gate rejects other folders. Adding a class requires updating the canonical set and this section.

| Class | What it covers |
|---|---|
| `feature` | A new user- or model-facing capability. |
| `bug-fix` | Corrects a defect or closes a gap a postmortem surfaced. |
| `simplification` | Removes code, behavior, or surface area without adding a capability. |
| `architecture` | A structural decision about the **shipped source** — how packages relate, what the runtime vocabulary is. |
| `process` | Tooling, policy, or workflow **around** the code — gates, the package manager, vendoring — not runtime behavior. |
| `testing` | Test infrastructure and strategy. |

The `architecture` / `process` line: **architecture** is about the source we ship; **process** is the surrounding tooling and workflow. (`refactor` is deliberately absent — it overlaps `simplification`, whose discriminator, "does observable behavior change?", already covers it.)

## Archiving and deletion

Archive an implemented Agent Note when the shipped decision is complete and its rationale is unlikely to guide future work. Keep it active when its alternatives, ownership boundary, negative guarantee, durable or wire semantics, security rule, or reintroduction condition remains useful. Never archive a proposed note: reject an obsolete proposal. Keep a rejected note only while it prevents a plausible mistake; otherwise delete the primary record and all same-stem attachments together. Use the calibrated [`dsh-archive-agent-notes`](../../skills/dsh-archive-agent-notes/SKILL.md) workflow rather than word count, age, or a target quota.

The archive is path-encoded as `archived/{class}/yyyy-mm-dd-topic-title.md`; `implemented` is deliberately absent because only implemented notes can enter it. Move the primary record and all same-stem attachments together, retain `Status: implemented`, and insert `Archived: YYYY-MM-DD` immediately below that status in the primary. If i18n selects the original implemented-record path, use the same date in both documents and mechanically re-record the sidecar; the CLI validates the pair and related Note metadata before sealing. Destination archive ignores do not bypass this preparation. Repair or delete active inbound links. These are the only permitted content changes during archival; first complete any explicit language transition while the note is active.

Once sealed, every archived file is permanently frozen. Do not edit, translate, reformat, update, move, or delete it, and do not treat it as authority for current behavior. Documentation gates skip archived sources, including their outbound links; active prose may still link into an archived note when it intentionally cites history. [`verify-archived-agent-notes`](../../../src/modules/notes/verify-archived-agent-notes.ts) enforces the closed class tree, primary records with opaque attachments, primary archive metadata, and the append-only SHA-256 manifest against a trusted pre-change commit. Sealed records cannot gain attachments; existing frozen pairs are not revalidated by i18n. Frozen history preserves evidence without the factual, translation, and link maintenance cost of active guidance. Continuing ordinary checks or allowing factual refreshes would recreate that burden and blur historical truth; deleting every completed note would erase useful evidence. Search the archive explicitly when investigating history rather than treating it as the active decision inventory.

<a id="when-to-write-one"></a>

## When to write one

When the project entry enables Notes for new decisions, every non-trivial change MUST add or update at least one Agent Note in the same PR. A change is non-trivial when it alters behavior, architecture, a contract shared across files or packages, process or tooling, testing strategy, an on-disk, wire, or configuration format, or another decision a maintainer may reasonably revisit. A proposal for substantial future work starts in `proposed/`; a decision already made starts in `implemented/`. Pick the class folder that matches the decision (see [Classification](#classification)).

Every new Agent Note triggers a supersession check. Search active records covering the same decision or mechanism, classify full and partial supersessions with the [archive workflow](../../skills/dsh-archive-agent-notes/SKILL.md), archive qualifying implemented records in the same change and retain partial supersessions with cross-links.

Updating the Agent Note that already owns the decision satisfies the rule; do not create a duplicate. Only a purely mechanical or local edit with no change to behavior, contracts, structure, process, or rationale is exempt. An Agent Note is never edited into a *different decision*: record the new decision in the owner selected by the project entry, and cross-link it with the old note. While new Notes are enabled, that owner is a new Agent Note; consolidation follows the rule below. Editing an `implemented/` Agent Note to track where its existing decision lives remains required after new-note creation stops; see [implemented/AGENTS.md](implemented.md).

An implemented Agent Note that is fully superseded may be consolidated into the current owning Agent Note and deleted. Before deletion, the owner must preserve every unique rationale, alternative, consequence, required verification, and named coverage gap; repair every inbound link; and delete all same-stem attachments in the same change. Partial supersession does not qualify: keep both notes cross-linked and update every fact that remains current. Consolidation must not rewrite the old file into its opposite or rely on git history as the only copy of rationale. A different record format outside Notes does not qualify as a consolidation owner under this rule.

A feature-addition note may be consolidated into the later removal note only when the feature is absent from production code, configuration, schemas, durable or wire formats, migration, and compatibility behavior; no current documentation presents it as available; and no test exercises it as supported behavior. Removal rationale and tests that verify absence may remain. The removal owner preserves the original motivation, why it no longer justified the feature, alternatives to full removal, the capability given up, conditions for reintroduction, and verification of complete absence. Obsolete implementation inventories and tests that only verified the deleted behavior are not current verification evidence. Removing one transport, default, implementation, or presentation is partial supersession, as is any surviving durable data or compatibility handling.

<a id="stop-creating-notes"></a>

## Stop creating Notes

The project entry may explicitly stop new-note creation and name another owner for new decisions. Keep existing active Notes current: maintain implemented facts, follow the proposed/rejected lifecycle, preserve decision rationale, and maintain each affected primary record with its attachments, applying i18n only within the declared bilingual scope. New decisions that reverse or replace an old Note belong in the selected host record with valid references in both directions. Do not rewrite the old decision into its opposite or delete the Note because an external owner exists; even a new record carrying the conclusion does not discharge unique compatibility guarantees or verification gaps in the old Note.

Stopping creation is not an archival criterion. Keep partially superseded records and independently useful rationale active; archive only qualifying implemented Notes through the existing workflow. Proposed Notes cannot be archived, and rejected records retain their ordinary keep-or-delete criteria. A host with only frozen history must reach that state through these lifecycle rules, not by moving every record into the archive.

While any active record or frozen history remains, retain Notes and its public-document foundation. Retain i18n while project policy selects active bilingual maintenance; inactive attachments do not require it; frozen bilingual history alone does not require i18n. Frozen files keep their bytes, paths, manifest seals and trusted pre-change baseline; skip their active prose, translation and outbound-link scans, but retain valid inbound-link checks and actually run archive verification. Narrowing a manifest or removing a required aggregate check does not discharge these obligations.

Full Notes exit requires no active records, no current archived artifacts, no current or trusted-baseline seals, and no other retained consumer requiring Notes. A reference README or empty archive manifest alone does not prevent exit. Retain host content, decision ownership and notices; assess i18n separately against its remaining consumers. Exit itself does not authorize deleting records, clearing the manifest or discarding frozen history.

<a id="the-file-format"></a>

## The file format

Every active Agent Note follows one in-file format, enforced by `repo-seed lint` ([`verify-agent-note-format`](../../../src/modules/notes/verify-agent-note-format.ts), part of `test:docs`). Canonical headers and lifecycle sections prevent copied templates and lifecycle moves from leaving mixed formats; header-only normalization would leave body ambiguity, while a rigid complete template would erase necessary technical sections. Folder-checked status and the title prefix keep files self-describing outside the tree; filename dates and Git history carry chronology. A single README keeps the contract discoverable, and mechanical checks enforce what conventions alone can miss. Archived notes retain the format they had when sealed plus the archive-date line above.

### The header block

The first three lines of every Agent Note are exactly:

```markdown
# Agent Note: <title>

Status: <status>
```

followed by a blank line. The `Status:` value is one of three forms, and must agree with the lifecycle folder the file sits in — the gate cross-checks them:

- `Status: proposed`
- `Status: implemented`
- `Status: rejected — <why, in one line>`

The status carries no dates and no parentheticals: the filename holds the first-proposed date, git holds everything else, and an "accepted in amended form" note is body content (state the amendment where the decision is stated). The rejection reason is the one status with content, because a rejected Agent Note's verdict is the fact readers come for.

### The body skeleton

Every Agent Note opens its body with `## Problem` — the motivation, written to stand without the solution. What follows depends on the lifecycle; recurring sections use these canonical names and nothing else, while genuinely bespoke technical sections (package topology, wire contracts, schemas) remain free-form between the required ones.

#### `proposed/`

```markdown
## Problem
## Proposal
…bespoke sections…
## Alternatives considered
## Acceptance criteria
## Risks
```

`## Proposal` is the intended change and may legitimately speak in the future tense — plans, migration steps, and open questions belong here while the work is unbuilt. `## Acceptance criteria` says what observable state means done. `## Risks` covers both what could go wrong and what the change knowingly gives up.

#### `implemented/`

```markdown
## Problem
## Decision
…bespoke sections…
## Alternatives considered
## Consequences
```

`## Decision` describes shipped reality in the present tense, and the whole file is kept current with it per [implemented/AGENTS.md](implemented.md). `## Consequences` records what the trade-off cost **and** bought. Proposal-era headings are spec-speak here and the gate rejects them: `## Proposal`, `## Plan`, `## Migration plan`, and `## Acceptance criteria` may not appear in an implemented Agent Note (the [slop checklist](../documentation-standard.md) names why). A `## Testing`, `## Deferred`, or `## Related` section is fine where it states present-tense fact.

#### `rejected/`

A rejected Agent Note is the proposal, frozen: it keeps whatever proposal-time sections it had (including `## Acceptance criteria` or `## Plan`), and the verdict lives on the `Status:` line. Only the header block, the `## Problem` opener, a `## Proposal` section, and the Alternatives-considered mandate below apply.

### Alternatives considered — mandatory

Every Agent Note carries an `## Alternatives considered` section: each genuine alternative and why it lost, one bold-led paragraph per alternative or a `### Why not <X>?` subsection per contested one. A decision recorded without what it beat invites re-litigation — the failure Agent Notes exist to prevent.

Alternatives are recorded, never invented. Every active Note follows this format regardless of its filename date; a historical exemption comment cannot replace the required section. Existing project ADRs, RFCs, and other decisions may remain in their original homes and be linked from Notes. Do not bulk-convert them or fabricate alternatives to satisfy the gate. Deliberate import requires an explicit, truthful migration rule based on the actual source records; this format supplies no date-based exemption or automatic history converter.

### Moving between lifecycles

Moving a file between lifecycle folders means updating the `Status:` line and re-satisfying that folder's skeleton in the same change — the gate fails the move otherwise. Concretely, `proposed/` → `implemented/` rewrites `## Proposal` into a present-tense `## Decision`, folds `## Acceptance criteria` and `## Risks` into `## Consequences` (or a present-tense `## Testing`/`## Verification` section for what now pins the behavior), and drops plans in favor of what shipped — the rewrite [implemented/AGENTS.md](implemented.md) requires, made mechanical. `proposed/` → `rejected/` only adds the reason to the `Status:` line and freezes the file.

### Chinese counterparts

When selected by i18n, a `.zh.md` counterpart mirrors its English sibling’s structure section-for-section under the bilingual rules selected in the [project entry](../../../AGENTS.md); the machine-checked header tokens (`# Agent Note: ` and the `Status:` line) stay in English verbatim. The format gate checks the English file; the tree gate requires attachment ownership, and the selected i18n gate checks pair completeness and synchronization.
