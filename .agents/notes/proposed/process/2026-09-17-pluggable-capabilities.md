# Agent Note: Pluggable capabilities and explicit dependencies

Status: proposed

English | [中文](2026-09-17-pluggable-capabilities.zh.md)

## Problem

A module cannot be adopted independently when shared rules require optional capabilities or adoption fixtures rewrite its instructions to hide missing dependencies. File selection alone does not establish a complete, maintainable capability boundary.

## Proposal

Use the [capability architecture design](../../../../migration/designs/2026_09_17-02-能力可插拔架构与依赖治理设计.md) to define module ownership, explicit required dependencies, reference rules, project composition and isolated acceptance. Retain domain directories and move files only where ownership requires it. This overall proposal is partially implemented; replacement, exit and retained-protection acceptance stay pending.

Separate ordinary document capabilities from optional i18n. Keep Notes dependent on i18n because its archive contract seals bilingual triplets. Bind development methods to the project's actual facts and commands instead of requiring seed template paths. Preserve source provenance and frozen history when changing adoption or retiring a capability.

The accepted [first-batch design](../../../../migration/designs/2026_09_18-01-最小能力组合接入与验收设计.md) covers shared documentation alone, single-language Guide, and Guide with i18n. It distinguishes stable module rules from host-owned content and configuration, and requires isolated adoption without rewriting module instructions. The [minimal-combination decision](../../implemented/process/2026-09-18-minimal-capability-adoption.md) records that implementation. This note stays proposed because the full architecture and remaining acceptance are not complete.

The [capability rollout draft](../../../../migration/designs/2026_09_18-02-能力推广实施方法与验收设计.md) derives a repeatable implementation and acceptance process from the minimal combinations. It covers the remaining content modules, development methods and Notes, with explicit parallel work boundaries and shared integration ownership. The method preserves the required Notes-to-i18n dependency; the [rollout decision](../../implemented/process/2026-09-18-capability-rollout.md) records the resulting module boundaries.

The [second-batch implementation plan](../../../../migration/designs/2026_09_18-03-第二批能力推广实施计划.md) assigns file ownership, module tasks, host fixtures, capability checks and evidence delivery. It requires adoption in new and existing projects, including preservation of existing archive seals. Its implementation is recorded by the rollout decision; actual checks and remaining limits belong to the capability-rollout evidence. Capability exit and retained protection remain third-batch work.

The [third-batch design](../../../../migration/designs/2026_09_20-01-第三批能力退出替换与整体验收设计.md) specifies read-only exit preflight, retained content and Notes obligations, scoped i18n withdrawal, concrete replacement evidence and the remaining architecture checks. Stopping new Notes retains existing records and protection; an external decision owner does not automatically justify deleting an old triplet. The design awaits acceptance and implementation, with lifecycle results to be recorded separately.

## Alternatives considered

**Consolidate each module into one directory:** makes physical ownership visible but requires wider moves and adoption mapping; it does not by itself remove semantic dependencies. Explicit ownership and dependency contracts address the actual coupling while retaining useful domain directories.

**Treat every capability as independently optional:** would conceal the real bilingual-record dependency of Notes. Required dependencies must be declared and invalid combinations rejected.

## Related decisions

The [adoption decision](../../implemented/process/2026-09-15-cross-language-adoption.md) and [independent methods](../../implemented/process/2026-09-16-independent-adopted-methods.md) retain their active ownership except where the minimal-combination decision explicitly supersedes bilingual composition. Their source independence, host verification and attribution constraints remain relevant. This proposal changes capability composition rather than retroactively claiming that existing acceptance proves the new architecture.

The [module writing contracts](../../implemented/process/2026-09-16-module-writing-contracts.md), [Notes lifecycle](../../implemented/process/2026-09-15-notes-lifecycle.md) and [migration material ownership](../../implemented/process/2026-09-17-migration-material-organization.md) retain independent obligations. No implemented note is fully superseded or eligible for archival solely because this proposal exists.

## Acceptance criteria

Each module works with only its required dependency closure; ordinary single-language documents have no translation obligation. Tests cover representative compositions, invalid dependencies and exit with retained archive protection. Adoption may bind project facts and configure navigation and checks, but cannot delete required instructions or turn missing links into plain text to manufacture success.

Architecture checks verify supported ownership, dependency and reference relationships; semantic review evaluates hidden obligations and factual accuracy. Implementation records preserve original requirements, reasons, capability effects and verification evidence. Passing checks on this proposal's prose do not satisfy capability acceptance.

## Risks

An oversized shared foundation can reintroduce mandatory optional features. Static link analysis cannot reliably classify every natural-language obligation or dynamic invocation. Removing a capability can leave historical protection duties that still require tools. The design keeps these boundaries explicit rather than promising arbitrary combinations or automatic installation and removal.
