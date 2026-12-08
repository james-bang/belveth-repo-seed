---
name: seed-find-simplifications
description: 'Use when working in a repository adopting this seed to find non-obvious simplification candidates, remove redundant comments or implementation-heavy documentation, write proposed Agent Notes or inline TODO/FIXME/XXX notes, audit or coalesce superseded Agent Notes, or fold worthwhile simplification ideas from another PR; especially for dead, duplicated, speculative, over-built, added-then-removed, or hand-rolled-where-a-dependency-exists surfaces.'
---

# Finding Project Simplifications

<!-- repo-seed:if i18n -->
For i18n materials or consumers in scope, follow the [maintenance contract](../../../../modules/i18n/assets/references/i18n/maintenance.md) to the selected inputs and inspect actual readers, commands, tests and Agent references. Read the template when its retention or behavior is under review; absence of a model-calling command alone does not establish nonuse.
<!-- repo-seed:endif -->

## Project context

Read root and affected-directory `AGENTS.md`. Follow the [project entry](../../../../AGENTS.md) to its actual architecture, contributor setup, test commands and decision owners; these may be existing project files at any location. Verify current consumers, supported platforms, compatibility promises, release status, and the project's recorded rationale before proposing removal. An unfilled template is missing evidence, not permission to assume a pre-release policy or discard compatibility.

Resolve applicable documentation maintenance, language scope, decision format and lifecycle from the project entry. Read and execute only the rules and checks selected there. Do not create a new decision system or require an unselected capability. Report missing architecture facts, check commands or decision ownership explicitly before relying on them. Preserve rationale, alternatives, compatibility obligations and verification gaps in the existing decision owner. Documentation checks and business checks provide separate evidence.

This skill turns a broad simplification request into evidence-backed proposals that remove or collapse maintained surface area. It is guidance, not a checklist: prefer a few proven candidates over many guesses. Tests and decision records explain behavior and rationale; neither makes an obsolete requirement immune to evidence-based reconsideration.

Identify intentional extension points and independent implementations before surveying. A provider absent from this checkout may still serve a supported external consumer. Do not collapse a documented architectural choice without evidence addressing its reason or explicit authorization to change the requirement. An unused method inside that boundary may still be removable without eliminating the extension contract.

## What Counts As A Strong Candidate

A strong simplification removes, folds, or demotes something real and has clear evidence that the current design costs more than it buys:

- A public method, event, config knob, registry notification, helper, package, durable event, or test artifact has no production consumer.
- Tests or docs are the only consumers, and the behavior they pin is not load-bearing.
- Two representations mirror the same fact, especially across persisted records and transient notifications.
- A seam has methods every implementation must support but no consumer uses.
- A separate package exists only for test/demo/support code and adds publish or dependency overhead.
- A feature implements speculative product generality: such as background job inventories, live invalidation, or pluggable presentation with no supported consumer.
- An invariant, rollback path, set of expected outputs, or special-case test exists only to protect an unused API.
- Hand-rolled code reimplements what a well-maintained external package or a standard-library feature at the supported runtime floor already provides, and the swap would delete the implementation plus its dedicated tests.
- The simplified behavior may differ slightly, but the new behavior is still reasonable and easier to explain.

Thin candidates are not enough for an Agent Note: deleting one typo, running `knip` once, removing an intentionally documented backend/adapter, or flagging "this looks complex" without call-site proof.

Three zero-call results can warrant different decisions. Propose removing a private alias after checking manifests, dynamic loading and exports. Keep a module named in a manifest when the startup loader imports that entry. Keep a public registration API documented for downstream plugins; removing that supported entry requires a compatibility decision even if this checkout has no caller.

### Audit runtime consistency checks

Keep a checker when it compares independently produced observations that can diverge, such as distinct event producers, persisted history, or independently mutable data, even if inputs are also validated synchronously. Empty installers and checks that only inspect service presence, metadata, fixed examples, or the result of the same mutation they claim to verify do not establish such a relationship. Move useful load or unit checks to their appropriate tests. When removing a checker, remove unused exports, build entries, dependencies, and checker-only tests, and record the component-specific reason in its documentation.

## Survey Broadly

Use parallel subagents when the user asks for breadth or many candidates. Give each agent a domain and require evidence, not guesses. Useful domains:

- State and persistence: lifecycle transitions, cancellation, durable records, replay, and recovery.
- Protocol and UI: request settlement, teardown, rendering, and interaction state.
- Public APIs and configuration: consumers, defaults, registries, and extension points.
- Processes and task execution: foreground/background work, resource ownership, and retained output.
- Components, examples, scripts, and tests: packaging, generated inventories, expected outputs, and support code.

If subagents are unavailable, simulate the same breadth yourself. Do not let the first good candidate stop the survey.

Start with the largest production-code deltas. A broad simplification audit that stops after obvious unused symbols can miss the files where duplicated lifecycle or defensive machinery carries most of the cost.

## Simplify Prose With The Code

Treat comments and documentation as maintained surface area. Apply [seed-write-prose](../seed-write-prose/SKILL.md) when a survey includes prose.

- Delete comments that restate code or explain behavior owned elsewhere; keep required local contracts.
- Keep docs at their owning level; omit implementation details and rare cases unless they change a maintained contract.

## Audit Trust And Lifecycle Boundaries

For every defensive copy, freeze, validator, and callback capture, name where the value came from and who owns it next. Use the project's actual ownership and type guarantees: same-process calls that explicitly borrow readonly values do not need duplicate validation, while parsers, config loaders, queues, external JSON, durable files, workers, processes, and wire decoders may cross validation or ownership boundaries. Tests built around hostile getters, fake typed objects, callback replacement, or mutation after a same-process handoff are evidence of a potentially speculative contract, not automatic justification for keeping it.

For complex asynchronous code, draw the ownership graph and map each sentinel, readiness promise, cancellation path, disposer, and state flag to a distinct owner or transition. When several mechanisms mirror the same liveness or settlement fact, propose one transaction or lifecycle controller instead. Preserve separate machinery where it protects synchronous publication and rollback, callback containment, first-terminal-outcome arbitration, worker/process ownership, or dispose-to-quiescence.

## Hand-Rolled Code Versus A Dependency

A dependency can simplify code when permitted by the project's dependency policy. Check whether a maintained library or a standard-library facility at the supported runtime floor covers the actual parser, framing, retry, matching, or diff contract.

Prove the candidate, including these costs:

- Read the existing implementation and name the exact behavior covered; residual semantics and compatibility requirements count against the swap and remain explicit in the proposal.
- Check maintenance, adoption, licensing, security exposure, transitive footprint, and supported platforms from current evidence. Prefer an adequate builtin when available at the minimum supported runtime.
- Read current decision records first. A replacement must address the recorded architectural reason; availability of a package alone does not overturn it.
- Weigh net deletion: implementation, dedicated tests, and docs removed, minus glue and new maintenance obligations. A wrapper that relocates the same complexity is not a win.

## Prove Or Reject Each Candidate

For every symbol or behavior, classify consumers before writing:

- Production corpus: actual shipped source, configuration, runtime scripts, exported interfaces, and dynamic entry paths. Derive locations from this project's build and execution configuration.
- Non-production corpus: tests, README/docs, Agent Notes, snapshots, generated expected outputs, and comments.
- Ambiguous corpus: examples and scripts that may be product smoke paths. Inspect usage before classifying.

Use `rg` first. Good searches include the exact symbol, event name, package name, config key, method name with both `.name(` and `name(`, and any wire strings. Then read the call sites, public interfaces, dynamic event names, tests, docs, and configured dynamic-loading paths.

Reject or downgrade a candidate when:

- A production caller exists and the simplification would be a feature decision rather than a cleanup.
- The API is explicitly justified by a current decision record or a demonstrated failure-prevention pattern, and the new evidence does not beat that reason.
- The removal would force unrelated churn without actually reducing the public API or required behavior.
- The idea is correct but tiny. Add a targeted TODO/FIXME/XXX instead, using the urgency semantics declared by the project’s contributor instructions.

## Consolidate decision records

Apply this section when the user requests consolidation or a simplification makes an owning record obsolete. Do not expand every code survey into a repository-wide record audit. Locate the current owner from shipped code, configuration, interfaces, tests, newer decisions and inbound links; dates and titles are discovery aids, not proof.

Classify full and partial supersession. Any surviving behavior, durable or wire format, compatibility promise, ownership boundary or independently useful rejected alternative must remain maintained. For full supersession, transfer every unique rationale, alternative, consequence, verification result and named coverage gap to the current owner before applying the project’s retention policy. Repair inbound links and search exact filenames, symbols and wire values; keep partial supersessions cross-linked.

For an added-then-removed feature, prove absence across production code, configuration, schemas, durable formats, migration and supported tests. Preserve the original motivation, why it no longer justifies the feature, alternatives to removal, capability given up and conditions for reintroduction. Removing one transport, default or implementation is partial supersession when compatibility handling survives. Never treat an implementation inventory as surviving rationale or erase an independently useful negative decision.

The project’s decision owner supplies classification, required format, state transitions, retention and protected-history rules. Follow those rules before moving or deleting records; this skill grants no authority to rewrite protected history.

## Record the proposal

Use the project’s existing decision format and location. Include the problem and concrete consumer evidence; the exact removal or relocation across code, tests, docs and generated output; alternatives and the strongest argument for keeping the behavior; observable acceptance criteria; compatibility costs, risks and verification gaps. Distinguish implemented facts from proposed behavior.

When the same decision already has an owner, update or cross-link it according to its lifecycle instead of creating a duplicate. Preserve one physical line per prose paragraph and use relative Markdown links. Small local cleanups can use an inline note when the host permits it; do not invent a decision-system directory or template.

## Inline TODO Notes

Use inline TODO/FIXME/XXX only for small, local cleanups that are clearly useful but not durable design decisions. Keep them short and actionable:

- Name the smell with a stable tag, e.g. `TODO(double-default)` or `XXX(unused-default)`.
- Explain why it is safe to revisit and what action would simplify it.
- Do not add TODOs for speculative complaints or for behavior that needs an Agent Note-level decision.

## When Folding Another PR Or Branch

Verify and fetch the sibling branch's actual PR base or documented branch point, then inspect its merge-base diff against that reference. Do not assume the default branch or compare against an unrelated current PR; a stacked branch must be compared with its actual parent to isolate its contribution. For each item:

- Port non-overlapping Agent Notes or TODOs that meet the quality bar.
- Consolidate overlapping material into the existing Agent Note that owns the topic.
- Do not port duplicate or lower-confidence proposals just to preserve the count.
- Update the PR body so reviewers see the true candidate count and scope.
- Close a duplicate PR only within the user-authorized scope.

## Validation And PR Hygiene

Run the project's required documentation checks, applicable lint and skill validators, and `git diff --check`. Select additional evidence from the actual outgoing diff using [pre-push checks](../seed-verify-push/SKILL.md). Confirm installed hook behavior before crediting it with any validation; business checks remain separate from documentation checks.

When opening or updating a PR, summarize:

- How many Agent Notes and inline notes were added, consolidated, retained as partial supersessions, or deleted.
- The main areas surveyed.
- What was intentionally excluded.
- Which checks passed.

For each consolidation group, name the old and current owners, state the evidence for full supersession, and explain why deletion is safe. If an added-then-removed scan finds no qualifying note, report that result and the representative partial cases retained.

Use a draft PR while the survey is still expanding; mark ready only when the candidate set, review responses, and validation are settled.
