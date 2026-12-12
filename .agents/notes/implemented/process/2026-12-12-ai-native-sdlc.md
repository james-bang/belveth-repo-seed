---
type: Decision
title: "The AI-native development workflow for Repo Seed"
decision_status: implemented
---

English | [中文](2026-12-12-ai-native-sdlc.zh.md)

## Problem

A contributor can pass CI while an agent in a new host still needs help. In the first warehouse trial, the runner accepted the files but five of twelve sessions saw Git permission errors. Only the last of four handoff clones executed both business commands. We need separate evidence for the contributor’s handoff, the user’s task and the released package.

## Decision

The [maintainer workflow](../../../../docs/cookbook/maintainer-workflow.md) applies AI-native development to this repository. Maintainers set user outcomes, authority and recovery limits. Agents work in verifiable units and leave a short checkpoint. GitHub and the repository owner control live merge, release and cleanup decisions. Repo Seed continues to deliver portable project knowledge without a hosted coordinator.

The [Git executor](../../../../modules/workspace/src/git.ts) avoids opening a pipe when the caller supplies no input. For byte input it passes a private file descriptor and removes the file after use. In the target sandbox a default pipe produced `EPERM` alongside a valid result, and writing input timed out. Preserving process errors protects history checks. Verifying the stored blob protects bilingual recovery.

The [test layers](../testing/2026-12-12-test-layers.md) keep model calls out of routine CI. The [journey](../../../../tests/acceptance/journeys.ts) checks every clone. The [package comparison](../../../../tests/acceptance/compare-agent.ts) separates the repaired bytes from evidence that the agent reproduced and verified the defect. A host snapshot catches edits hidden from a Git diff. [Local reports](../simplification/2026-11-12-local-validation-artifacts.md) remain private. The [CI report check](../../../../tests/acceptance/check-report.ts) binds selected results to their event and tested commit.

[Publishing](../../../../.github/workflows/publish.yml) checks the main run and tested package before a separate privileged job checks the registry. An uncertain response can follow a successful write. The exact version and its integrity decide whether a retry can publish. The moving `latest` tag has its own check. Host files need their own recovery.

## Alternatives considered

**Add a management module to the CLI.** Live repository permissions and task ownership change independently of a package installation. The host keeps control.

**Require all model trials on every PR.** This couples routine changes to quotas and service availability. Maintainers choose a live trial when the change affects agent behavior.

**Grade a single final score.** It can hide unauthorized writes, missing trials and a correct file produced without verification. Keep these outcomes separate.

## Consequences

The checks cost extra Git reads, temporary storage and explicit model runs. A report identifies the inputs observed at run time. It cannot establish the current state of a remote branch. A reviewer must recheck live permissions and the relevant revision. A local rehearsal gives no authority to merge or publish. Comparing a few tasks cannot establish a general productivity gain or human usability.

### Research behind the pilot

- [OpenAI’s harness engineering](https://openai.com/index/harness-engineering/) motivates a short entry and executable constraints. [Context file experiments](https://arxiv.org/abs/2602.11988) found no general success gain. [Stale instruction research](https://arxiv.org/abs/2611.09802) shows why failed attempts matter even when the final task succeeds. Test local changes to guidance.
- [Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/) separates dispatch from the repository. [Anthropic’s compiler project](https://www.anthropic.com/research/building-c-compiler) illustrates collisions on a shared failure. Borrow task isolation and keep one integration owner.
- [Anthropic’s evaluation guidance](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) separates outcomes from traces. The [Sierra case](https://openai.com/business/customer-stories/sierra-internal-ai-codex/) illustrates scenario verification after parallel work. [METR’s study update](https://metr.org/blog/2026-02-24-uplift-update/) highlights selection and timing bias. Compare similar work and report human effort separately.
