---
name: seed-review-code
description: Use when reviewing a pull request in a repository adopting this seed — orients the reviewer to this codebase's standards (AGENTS.md conventions, defensive patterns, ADRs, quality gates) and the review-specific checks that code alone can't show
---

# Reviewing a Project Change

<!-- repo-seed:if i18n -->
Read the shared [maintenance contract](../../../../modules/i18n/assets/references/i18n/maintenance.md), [translation rules](../../../../modules/i18n/assets/references/i18n/translation-rules.md) and selected terminology for applicable bilingual changes. When the template or its consumer changes, inspect the selected template and executable rendering contract. Reviewing these materials does not invoke the manual translation Skill.
<!-- repo-seed:endif -->

## Project context

Read the [project entry](../../../../AGENTS.md), affected-directory instructions, and affected source or configuration. Follow the entry’s links to actual architecture, contributor setup, test commands and decision owners; no fixed fact-template paths are required. Resolve actual commands, default branch, installed hooks, coverage thresholds, and architecture from those owners. An unfilled template is missing evidence; report the gap instead of inventing a project fact.

Resolve applicable documentation maintenance, language scope, decision format and lifecycle from the project entry. Read and execute only the rules and checks selected there. Do not create a new decision system or require an unselected capability. Report missing architecture facts, check commands or decision ownership explicitly before relying on them. Preserve rationale, alternatives, compatibility obligations and verification gaps in the existing decision owner. Documentation checks and business checks provide separate evidence.

**This skill is guidance, not a complete checklist.** Verify the PR’s live base and exact head and follow the [shared change-scope procedure](../seed-verify-push/SKILL.md#inspect-the-outgoing-change) before reading the diff and surrounding code. Repeat it after a retarget or merge. Prioritize correctness, lifecycle, security, and broken required behavior over style; a short review with one substantiated blocker is better than a list of nits.

## Sources of truth

- Root and affected-directory `AGENTS.md` files own repository and component conventions.
- Current source, interfaces, configuration, and tests establish implemented behavior. Read the project's architecture and decision records for rationale; disagreement with a record calls for a design discussion, not an automatic veto.
- [Documentation rules](../../references/documentation-standard.md) and [seed-write-prose](../seed-write-prose/SKILL.md) own placement, required coverage, and editorial judgment.
- The project-bound testing instructions, actual CI workflows, and installed hooks establish required checks. Confirm what each executes and for which revision; do not assume a hook or CI covers a missing local check.
- For content within the project’s declared bilingual scope, use its bound translation and terminology rules. Compare meaning and structure; recorded hashes do not establish semantic fidelity. An optional extended translation skill requires explicit user invocation.

## Blocking requirements

1. **New prose receives semantic review.** Use [seed-write-prose](../seed-write-prose/SKILL.md) to critically review every added or changed Markdown passage, JSDoc, comment, prompt, description, diagnostic, and visible string. Verify required coverage, accuracy, placement, and editorial quality against the owning code or behavior; automated checks do not establish those properties.
2. **Docs match the code.** Config, defaults, errors, wire fields, events, and public behavior update the owning reference or component README and API documentation in the same diff. Comments state non-obvious contracts; flag implementation narration, test walkthroughs, review history, and duplicated rationale for deletion or a link to their one home.
3. **Public declarations and references match.** Changes to shared interfaces update their owning reference pages and any configured declaration-equivalence or generated-reference checks. Do not require a catalog entry for an internal type without a consumer contract.
4. **Registrations clean up.** Follow each new registration, callback, subscription, worker, or process from acquisition to release. Require evidence for the cleanup contract, including partial setup, repeated teardown where supported, and shutdown while work is active.
5. **Runtime consistency checks observe independent facts.** A useful check compares independently produced observations that can diverge at a point where its owner can observe them. Service presence, metadata, fixed pure examples, and calling the same operation being checked belong in load, behavior, or unit tests. Do not require an empty checker for every component; if removing a checker, remove its unused wiring and retain any meaningful relationship checks.
6. **Required evidence exists.** Verify relevant local checks cover the diff, inspect the actual CI matrix, and identify gaps neither detects. A required check without results remains unverified.
7. **UI copy follows the project's localization owner.** In a localized product, inspect text, accessibility labels, tooltips, placeholders, helper returns, and primitive defaults. Require the project's locale mechanism and affected-locale behavior evidence; preserve user-supplied data, wire values, and code tokens verbatim. Do not impose a particular UI framework or dictionary implementation.

## Manual checks

- **Intent and interface contracts:** trace both sides of every changed interface. Confirm the implementation matches the PR and its decision record, including errors, cancellation, ownership, and disposal. Treat a decision record as rationale to verify against shipped code.
- **Lifecycle and concurrency:** for async setup, callbacks, processes, or teardown, check races before publication, cancellation during awaits, independent error reporting, callback containment, ownership before reentry, complete detach cleanup, and quiescent disposal.
- **Capability and consumer fit:** trace every current consumer, then flag consumer-specific behavior leaking into the interface against its documented responsibility. Flag the inverse too: a new public method on a shared service whose only caller is one internal consumer needs evidence for that public scope; prefer a private capability passed to that consumer when that satisfies the actual contract; retain a public API when supported consumers require it.
- **Scope, ownership, and necessity:** map each abstraction, state machine, option, defensive copy, and compatibility path to its current contract, production consumer, and owning component. Challenge unrelated features and speculative generality, then test the PR against [the root rules](../../../../AGENTS.md).
- **Module responsibilities and dependencies.** When a change moves a responsibility or adds or removes a dependency between modules, identify the owner and the direction of each changed dependency. Check the imports and package declarations against the documented module boundaries. Ask why each added dependency is needed.
- **Configuration and public choices:** ask what current-consumer evidence or prior art supports each default, public operation set, format, or imported external concept. Require an explicit choice or deferral when that evidence is absent.
- **Model perspective:** inspect the exact prompts, tool schemas, results, and diagnostics the model receives across affected modes. Flag concepts outside the model's task, then verify stable text verbatim and dynamic behavior through snapshots or end-to-end coverage.
- **Enforcement:** follow every denial path to the operation that executes it; exercise direct and alternate callers that can bypass schemas, prompts, facades, wrappers, or listener ordering.
- **Borrowed and derived state:** determine whether each retained value is borrowed or owned under the package contract, then trace notifications and every cache, prompt, UI echo, replay, and query view to the documented success point and authoritative source.
- **Bounds cover the final operation:** locate the owner of the complete emitted or retained result, including wrappers and metadata. Probe tiny and exact limits, oversized single chunks, and multibyte text for byte limits.
- **Real entry path:** tests exercise the shipped CLI, dynamic loader, worker, protocol adapter, or subprocess where relevant. Direct construction cannot prove that configuration discovery, exported entry points, packaging, or runtime loading works; execute the configured entry path and validate its actual export contract.
- **Test strength:** assertions fail on the intended regression and verify external state, logs, events, or disposal rather than restating the implementation or trusting an agent's report. Coverage is necessary but not evidence that the scenario is correct.
- **Test reliability:** for a resource-owning, asynchronous, platform-sensitive, or flaky test, inspect the real worker/job topology. Allocate isolated files, ports, and process resources; restore shared state on failure as well as success; synchronize on observable readiness instead of arbitrary sleeps; justify timeouts against the real work; and await teardown until owned work stops. Run concurrent-process or platform evidence when those are the failure surfaces. A retry or skip does not establish that the regression is fixed.
- **Invariant lifecycle and negative controls:** verify candidate observations are rejected before publication where possible, checks over persisted state reconstruct history after late attachment or supported reload, and a deliberately invalid case fails through the real runner for the intended rule.
- **Decision records match shipped reality:** when a proposal is implemented, update the existing record according to the project's lifecycle and verify paths, names, and mechanisms against the implementation. Update status, location and present-tense realization in the same diff when the selected lifecycle requires them; preserve the decision rationale and remaining obligations.
- **Transcript changes:** editor-visible or model-visible changes update snapshots or explain why no snapshot applies. Review expected-output diffs as behavior changes, not formatting noise.
- **Bilingual changes:** compare meaning and terminology on both sides; a green pairing hash does not prove translation quality.

## Lifecycle and test reliability

Apply these checks where the changed code owns the corresponding risk. They do not require defensive machinery around trusted internal calls.

### Ownership, outcomes, and teardown

- Report independent process outcomes independently: a child can exceed a deadline and still exit zero after handling a signal. Check timeout and signal termination before interpreting exit status as success.
- Normalize alternate representations of the same outcome at the public boundary. For example, an adapter may report a remote failure by exception or terminal event; its public contract must distinguish that failure from an error in consumer code. Exercise every accepted source form through the real consumer.
- A shared idle notification is not necessarily completion of one request. Define the observed interval and correlation explicitly when requests overlap or queued work can be cancelled; do not attribute interval-wide output to one request. Handle the case where no awaited transition can occur.
- Publish ownership before a callback can reenter. Stop new callbacks and detach notifications before terminating owned work; await child exit, server close, or worker termination. Prove late completions cannot mutate released state or the next test.
- If an external subscriber is allowed to throw, contain and report its exception at the dispatcher boundary so later subscribers and core lifecycle still run. Do not silently swallow it or blanket-catch internal defects.
- Untrusted subprocesses must receive only the environment their task is authorized to use. Keep credentials out of output and spill files; use private temporary directories, unpredictable names, exclusive creation, and owner-only access where the platform supports it.
- When deleting a path that can be a symbolic link or junction, inspect the link itself and unlink it without traversing the target. Reserve recursive deletion for a verified real directory.

### Isolation and platform behavior

Model overlap within a test file, across workers, between independent test commands, and across jobs sharing a machine. Process isolation does not isolate host ports, filesystem paths, databases, sockets, external services, or inherited children. For each acquired resource identify its owner, atomic allocation, readiness signal, registered cleanup, and stopped-state signal. Register cleanup immediately after acquisition so later setup or assertion failures also release the resource.

Use an allocator's atomic operation: bind an ephemeral port and wait for listening before reading its address, create a private temporary directory, and give shared services unique test namespaces. Never probe a free port and claim it later. Stable recorded identifiers may map to ephemeral addresses inside a fixture; literal URLs used only as parser inputs do not need resource allocation. Narrow an exclusive scope before serializing an entire suite; a sequential block cannot isolate resources from other processes.

Treat environment variables, working directory, clocks, locale, mocks, registries, and global interceptors as shared mutable state. Prefer injected or instance-local dependencies. If mutation is required, capture exact presence and value, register restoration immediately, restore in the smallest `try/finally`, and provide teardown fallback where setup can fail before that scope is entered. Intercept only the request or call the fixture owns.

Read platform-owned values back before using them as expected values: timestamp precision and environment-key case rules differ across operating systems. A value written and remembered need not round-trip exactly. File handles can release asynchronously; a bounded retry is appropriate only for identified, measured contention. Use explicit reasoned platform skips for unsupported permissions or signal semantics, not assertions weakened for every platform.

### Timing and regression evidence

Use explicit readiness events, handshakes, state transitions, or owned promises. Use barriers to place races at deterministic overlap points; repeated execution alone cannot prove the race occurred. A timeout bounds a wait, but must not be what makes its assertion true. Assert scheduler order only when it is the supported behavior; use an injected or fake clock when time is the subject and restore it afterward.

Check the runner's timeout precedence against the actual CI lane. Give setup and teardown the budget their work needs; increasing only a test timeout can move a failure into teardown. Keep an outer wait substantially longer than the deadline under test so the harness does not win the race it is observing. Any tighter local timeout needs a reason.

Observe the regression fail before the fix when practical. Temporarily introduce an invalid input for a new static guard and verify the intended failure through the real entry. For cross-process resource fixes, run independent test processes concurrently. Inspect external files, events, logs, and process outcomes instead of trusting a component's self-report. Stress supplements deterministic evidence.

Do not hide deterministic failures with unexplained timeouts, retries, suite serialization, swallowed errors, weaker assertions, normalization, or sleeps. Documented transient external-service retries and restoring an established lane budget are separate cases: state the awaited operation and observed constraint. Report skips, retries, missing environments, and pending CI separately from passing checks.

## Reporting findings

State the defect, location, impact, and evidence. Place a localized defect inline on the tightest relevant diff range; use a PR-level comment for cross-cutting architecture, scope, or review-wide synthesis. Separate blockers from suggestions and omit issues already enforced by a green gate. Use the existing GitHub review thread for replies. When receiving review, verify each claim and fix or rebut it on technical grounds without performative agreement.
