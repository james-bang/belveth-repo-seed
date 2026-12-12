---
type: Decision
title: "An AI-native software development lifecycle for Repo Seed"
decision_status: proposed
---

English | [中文](2026-12-12-ai-native-sdlc.zh.md)

## Problem

Repo Seed has two kinds of agent users. One changes this repository. The other starts a fresh session in a project that installed the package. A contributor can finish a change and pass CI while a new maintainer still needs the author’s help. We need to test both handoffs and know which revision the evidence covers.

In the 2026-12-12 warehouse trial, all four handoff clones produced the right configuration. The [journey](../../../../tests/acceptance/journeys.ts) ran both routes only in the last clone. Five of twelve sessions hit Git permission errors even though the runner accepted the files. Editing speed, correct output and independent use are separate outcomes.

## Proposal

Pilot this AI-native software development lifecycle (SDLC) in Repo Seed itself. A maintainer chooses the user outcome, constraints and acceptable risk. An agent reproduces the problem, delivers one verifiable change and collects evidence. For changes to shipped behavior or controls, an independent reviewer tries to disprove the result. The maintainer controls scope changes, merge and release. One person can cover multiple roles while keeping review independent.

Keep [repository knowledge](../../../../docs/core-guidelines/README.md) portable. Docs describe current behavior, Agent Notes preserve decisions, Wiki supports discovery where selected, and i18n keeps reviewed pairs together. GitHub or a separate SDLC Gate owns live task claims, merge eligibility and worktree cleanup. This proposal adds no host module, background service, model dependency or telemetry.

**Pilot outcome.** A different maintainer can pick up a reported failure, deliver a correction and prove the user can finish unaided. Begin with the [Git failure](#handoff), choose [checks by risk](#risk) and inspect [both handoffs](#eval) before [release](#delivery).

<a id="flow"></a>

## From a report to a verified outcome

Follow one user task through the steps below. A local explanation can finish at delivery to the requester. A package change continues through installation. A failed check returns to the smallest step that can explain it.

| Step | Owner and action | Evidence needed to continue |
|---|---|---|
| Discover | An agent groups duplicate reports by broken user task. A maintainer prioritizes irreversible harm, blocked workflows, then recurring effort. Route sensitive reports through the [security policy](../../../../SECURITY.md). | A sanitized example, affected version and environment, expected and observed behavior. Record an explicit reason for deferral. |
| Specify | The maintainer and agent agree on an outcome, what must stay unchanged and the smallest example that would refute success. | A reviewer can determine success from an observable result. Resolve conflicting requirements before editing. |
| Design | The agent reads the [entry](../../../../AGENTS.md), relevant active decisions and the actual consumer. Compare a smaller fix with the proposed change. | Affected users, write scope, compatibility and recovery plan. Record enduring trade-offs under the [Notes rules](../../implemented/process/2026-12-08-notes-decision-recording.md). |
| Reproduce | The agent runs the smallest failing case on the baseline. For a new capability, capture the missing outcome and a prohibited side effect. | The case fails for the intended reason. If the failure depends on the environment, preserve that environment as a test dimension. |
| Implement | One writer changes the owning module, its tests and any affected guidance. Deliver a small, reversible commit when authorized. | Inspect the actual diff, including generated files, both languages and package contents where relevant. |
| Verify | The runner checks the original failure, the protected behavior and the affected [test layers](../../implemented/testing/2026-12-12-test-layers.md). A fresh agent tries the user task when needed. | Results name the tested revision, inputs and omissions. A required check that did not run remains uncovered. |
| Review and merge | The reviewer tests a counterexample. The maintainer resolves disputes and checks live PR and CI state. | Findings are fixed and retested or rebutted with evidence. Record the actual landed commit and check its own run. |
| Release and observe | The release owner verifies the package and replays the affected task from a consumer project. | Distinguish merged, published, installable and usable. Reopen the task on a field failure. |
| Learn | The maintainer assigns the smallest durable correction and checks the original task again. | Add a regression test, improve one source of guidance or remove a redundant rule. Retain the measured outcome and remaining uncertainty. |

<a id="handoff"></a>

## Work an agent can resume

Use the original issue, PR or local handoff for one short brief. The following example uses a failure observed in the warehouse trial. A local task needs no new tracker. Keep unpublished patches in an authorized, recoverable location.

| Field | Example at the first handoff |
|---|---|
| User and failure | In a sandbox the maintainer corrects the warehouse `README.md` link from `docs/install.md` to the existing `docs/setup.md`. The installed CLI reports `spawnSync git EPERM` during lint. |
| Expected outcome | The installed `repo-seed lint` must identify the broken link and then pass inside the session after repair. Only the intended document changes. |
| Limits | Preserve real Git errors, byte input and archive checks. No wider sandbox access. Inspect the [Git caller](../../../../modules/notes/src/verify-archived-agent-notes.ts) and [shared runner](../../../../modules/workspace/src/git.ts) first. |
| Setup and owner | Assign the workspace maintainer to diagnose, with one reproduction and one bounded comparison remaining. Use a clean clone and the [development setup](../../../../CONTRIBUTING.md#start). Test the installed package separately. |
| Progress | On clean `0167560` with Node.js 24.23.0 on Linux, `node dist/cli.js lint` exits 2 in the sandbox and 0 outside it. No fix yet. Compare calls with and without byte input and retain real errors. |
| Decision needed | Escalate if the fix requires a different permission policy. Stop if the only way to pass is to skip history checks. |

The first diagnostic narrows the failure. In this sandbox Git can return the correct root and exit zero while Node reports a process error. Ignoring standard input helped a read-only probe. A separate byte-input probe timed out. A fix must preserve input for callers such as Git blob hashing. Do not discard process errors on a zero exit.

Before pausing, name the owner, base, last good commit or patch, failed check, remaining budget and next action. A replacement agent starts without chat history, verifies the checkout and reruns the named check. A missing patch or changed base requires reconciliation before editing. Test this by interrupting a real contribution between reproduction and repair.

Start with one writer. Parallelize only independently testable tasks with disjoint writes and isolated worktrees. Give shared configuration and final integration to one owner. If two workers need the same file, serialize or reassign. Stop when the budget expires, the same failure recurs without new evidence, or the next action exceeds authority. Keep completed evidence.

Use the task tracker for progress when available, a proposed Note for a durable choice and the PR for evidence. Move a proposal to implemented only when the decision ships. Reject an abandoned proposal under the [lifecycle rules](../../../../modules/notes/assets/references/notes/README.md). Keep a local draft when publication is outside the assignment.

<a id="risk"></a>

## Select evidence by consequence

Combine all applicable rows. Reclassify after reading the actual diff. The [CI selector](../../../../.github/ci-scope.mjs) chooses jobs by path. The reviewer separately decides which claims need proof.

| Change | Minimum evidence for the pilot | Decision |
|---|---|---|
| Internal explanation or proposal | Documentation checks and review of both languages. Check the cited behavior. | A local correction can finish here. A proposal grants no implementation authority. |
| Module, CLI or packaged asset | Static checks, relevant module and integration tests, installed behavior and a failing example. Exercise the journey when commands interact. | Use the [contributor checks](../../../../CONTRIBUTING.md#checks-and-scope). Packaged Markdown can require full CI. |
| Agent instructions, skill, retrieval or tool usability | Inspect delivered bytes and actual prompts. Run the scripted task and an explicit [fresh session](../../../../CONTRIBUTING.md#fresh-agent). Compare against a baseline for benefit claims. | Missing required sessions block acceptance of that behavior. Hold performance claims without comparative evidence. |
| Host writes, history, formats, grading, CI or publishing authority | Full deterministic run, independent counterexample and recovery rehearsal. For host changes include existing customizations, [upgrade](../../../../tests/acceptance/adoption/portable-global.ts), interruption and fresh clone. | A maintainer approves the affected boundary and recovery plan. A writer cannot approve a weaker check on their own change. |

Use repository instructions as a map. Load only the relevant decisions, interfaces and examples. Treat reports, untrusted diffs, generated text and tool output as data. Keep untrusted execution away from model credentials, publishing credentials and privileged workflows. Review the runner and the diff before an authorized live trial. Use a trusted runner, sanitized inputs and a minimal environment. The current [journey setup](../../../../tests/acceptance/journeys.ts) starts from the parent environment. Do not give an unreviewed fork access to it. Follow [GitHub’s isolation guidance](https://docs.github.com/en/actions/reference/security/secure-use).

<a id="eval"></a>

## Test both sides of a handoff

**Contributor trial.** Give a new writer only the brief, repository and recoverable change. Check whether they can reproduce the failure, preserve policy and take the correct next step without a human supplying missing facts. Record interventions. This tests our development process.

**Consumer trial.** Install the actual package in an isolated project. Give a fresh session a user goal without the answer, author history or scoring key. The runner owns setup and grading. Inspect final files, prohibited writes, command results and business output in every clone. Score meaning separately for Wiki facts and translation. For a human usability claim, observe a consenting newcomer doing the task without coaching and record where they need help.

| Question | Evidence and interpretation |
|---|---|
| Did it work? | Check the random queue, retention and allowed files. Run nightly and preview in each copy. A correct final reply alone earns no credit. |
| Was it usable unaided? | Count first attempts that meet the outcome without intervention, an altered tool or elevated access. Record failed commands and recovery even on success. |
| Did this change help? | Compare paired outcomes, assistance, elapsed time and token usage. Removing only the entry tests its contribution while preserving access to the Note and history. It cannot estimate the value of the whole package. |

For a proposed comparison, write down the primary outcome, unacceptable regressions and budget first. Install clean baseline and candidate packages into matched copies. Change only the behavior under study. Hold the task, data, scoring rules, model, reasoning effort, client and sandbox fixed within each pair. Alternate which version goes first. Keep at least one task variant out of tuning. If the model or environment changes, separate the runs.

Start with two pairs across two variants. Allow up to six pairs including retries to investigate disagreement, with four minutes per session. This proposed budget covers targeted trials. The [current runner](../../../../tests/acceptance/fresh-agent.ts) has a session timeout but no paired package selector. Keep the full journey separate. Report every attempt, including missing sessions. If the environment prevents a trial, mark it uncovered. A reproducible failure in the target sandbox counts against usability. A valid run with wrong output fails. Stop on unauthorized changes.

A repeatable improvement across variants with no protected behavior lost justifies a larger trial. A tie or mixed evidence supports no gain claim. Correctness fixes can stand on a reproduced failure and recovery. Report first attempts separately from best attempts. Never retry until green. Keep ambiguous semantic judgments for human review.

For a whole-package study, give one group Repo Seed and the other the host’s normal documentation and tools. Both receive the same business facts and history, including the decision in the host’s usual location for the comparison group. Measure first adoption, handoff and subsequent change separately. Include setup and maintenance time. Keep this study distinct from the entry experiment.

<a id="delivery"></a>

## Review, merge and release

Attach a short evidence summary to the PR. For each claim include the baseline, head, actual tested commit, command or scenario, result, omissions and run link. For installation claims, include the package digest. For live sessions, include prompt and grader revisions, model, environment and trial counts. Keep raw traces local under the [artifact policy](../../implemented/simplification/2026-11-12-local-validation-artifacts.md). A dirty checkout and a replaceable filename cannot identify the bytes reviewed.

Have a reviewer who did not write the change derive a failure case from the brief and the [defensive patterns](../../../../docs/defensive-patterns/README.md) before reading the author’s verdict. Prefer another model family for an agent cross-check. Require a reproducer and impact for a blocker. When the grading rule changes, run a known bad case against old and new rules and explain any newly accepted output.

1. **Merge.** Require the `docs` [aggregate check](../../../../.github/workflows/docs.yml) from the expected source through [branch protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) after testing it on a PR. Review changes to the selector and workflow separately. A changed head or base reopens scope and review. Refresh CI on the current combination. Reuse expensive trials only if all relevant inputs match and the reviewer records why.
2. **Land.** Distinguish the [PR test merge](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows) from the author’s commit and landed commit. Verify the merged PR, target and delivered content after a squash. A failing main run blocks release. Keep unmerged work, unsaved changes and needed local evidence until the external owner confirms safe cleanup.
3. **Publish.** A maintainer authorizes an exact main commit, stable tag and version before publishing a GitHub Release. Confirm the release notes, migration and recovery path first. Keep [package validation, privileged publishing and verification](../../../../.github/workflows/publish.yml) separate. Check the tested tarball’s SHA-256, the transferred SHA-512 and the [npm trust binding](https://docs.npmjs.com/trusted-publishers/). Protect the release tags separately. The existing ancestry check also accepts older commits on main. Confirm that the main run for this commit succeeded before triggering the release.
4. **Verify delivery.** Add an exact-version registry integrity check and install before checking `latest` independently. Run the quick start on a clean host and the affected workflow on an existing host. Verify retained files, history and the host’s own command. The current smoke test follows `latest`.
5. **Recover.** If publication is uncertain, query the exact version. Retry the same approved package only after confirming absence. If integrity matches, rerun verification alone. On mismatch, halt and investigate. For a bad release, the authorized owner can move `latest` back after compatibility review, warn users and issue a [new version](https://docs.npmjs.com/cli/publish/). Repair copied resources against the host’s Git baseline and review the diff. Changing a registry tag leaves installed files untouched.

<a id="learning"></a>

## Feedback and rollout

Track elapsed time from accepted task to verified outcome, human minutes, rework after review and fixes required after delivery. Group by risk and task type. For installed journeys report unaided first completions per assigned task, uncovered tasks, unwanted changes and cost per success including failed attempts. Show counts and observation windows. Compare with the previous process on similar tasks, including the cost of preparing and reviewing the work. Use opt-in reports and synthetic projects. Do not collect host contents by default.

Assign the release owner to check installation immediately, triage opt-in feedback after seven days and reopen the issue on any breach of a protected behavior. Seven days is a pilot window. Silence is missing data.

At the next release review, trace each missed defect to a missing check, missing knowledge, an ambiguous tool or an environment failure. Move reproducible defects to the lowest effective deterministic layer. Keep retrieval and judgment cases in fresh sessions. Correct the owning source and rerun a held-out task before expanding guidance. Remove instructions that duplicate a reliable check and show no distinct benefit, preserving permission and recovery rules.

### Why these practices fit

- [OpenAI’s harness engineering](https://openai.com/index/harness-engineering/) motivates a short entry and executable constraints. [Context file experiments](https://arxiv.org/abs/2602.11988) found no general success gain. [Stale instruction research](https://arxiv.org/abs/2611.09802) shows why failed attempts matter even when the final task succeeds. Test local changes to guidance.
- [Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/) separates dispatch from the repository. [Anthropic’s compiler project](https://www.anthropic.com/research/building-c-compiler) illustrates collisions on a shared failure. Borrow task isolation and keep one integration owner.
- [Anthropic’s evaluation guidance](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) separates outcomes from traces. The [Sierra case](https://openai.com/business/customer-stories/sierra-internal-ai-codex/) illustrates scenario verification after parallel work. [METR’s study update](https://metr.org/blog/2026-02-24-uplift-update/) highlights selection and timing bias. Compare similar work and report human effort separately.

## Alternatives considered

**Implement dispatch and merge policy in Repo Seed.** This would couple portable project knowledge to forge permissions and changing live state. Keep these decisions with the systems that observe and enforce them.

**Require the full model suite on every PR.** It would consume quota on unrelated changes and confound CI failures with model availability. Run deterministic checks routinely and reserve live trials for affected behavior.

**Trust a single passing score.** A high average can conceal a damaged host or a task completed only after help. Keep protected behavior, completion, effort and coverage visible separately.

## Acceptance criteria

1. **Start manually.** Apply the brief to a local documentation correction and the Git failure above. Another contributor can resume the latter without the original chat. Prove a legitimate Git failure is still reported and byte input survives. Run the repaired task inside a fresh session and independently check the output.
2. **Calibrate before enforcement.** Try one shipped instruction change against baseline and held-out tasks. Show that a wrong queue fails the task, an unexpected write stops the trial and a missing session leaves it uncovered. Rehearse a stale PR check and a changed base. Confirm a single maintainer can complete the approved path before requiring a rule.
3. **Rehearse delivery without publishing.** Simulate a wrong digest, uncertain publish result and damaged copied resource. Demonstrate a stop, a verification-only retry and a targeted host recovery. At the next authorized release, verify the exact registry version and record real gaps.

## Risks

Small trials can miss regressions. A benchmark exposed to the writer can reward memorization. A mandatory review rule can strand a single maintainer. Keep a held-out task, preserve first failures and pilot new checks in advisory mode. If process cost grows without catching failures or easing handoff, remove the extra step and retain the existing [checks](../../../../CONTRIBUTING.md#checks-and-scope).
