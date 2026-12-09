---
type: Decision
title: "Pluggable capabilities and explicit dependencies"
decision_status: implemented
---

English | [中文](2026-09-17-pluggable-capabilities.zh.md)

## Problem

The [document-bundle retirement](../simplification/2026-11-11-optional-document-bundles-retirement.md) replaces this record's Reference, Guide, Testing and Postmortem delivery clauses. Those clauses describe the earlier composition; independent rule ownership, host-fact preservation, explicit adoption and safe-withdrawal rationale remains applicable to retained capabilities.

The [Notes/i18n decoupling decision](2026-09-22-notes-i18n-decoupling.md) partially supersedes this record’s mandatory bilingual Notes and i18n-retention requirements. Those clauses describe the original composition; current language forms and exit rules belong to that decision. The independent lifecycle, history, ownership and adoption rationale below remains active.

The [Markdown composition decision](2026-09-22-markdown-module-composition.md) partially supersedes this record’s module taxonomy, skill ownership and adoption entry. Its independent requirements and historical evidence remain valid within their recorded scope.

A module cannot be adopted independently when shared rules require optional capabilities or adoption fixtures rewrite its instructions to hide missing dependencies. File selection alone does not establish a complete, maintainable capability boundary. Exiting a module also leaves host content and historical obligations that file removal alone cannot resolve.

## Decision

The [CLI resource source tree](../../../../modules/adoption/assets) owns reusable rules and templates; hosts declare adopted scope, facts, checks and retained history. The [unified CLI decision](../architecture/2026-11-09-unified-knowledge-cli.md) owns fixed delivery and finite check selection. [Resource verification and exit preflight](../../../../scripts/maintenance/README.md) own completeness and safe withdrawal; [adoption acceptance](../../../../CONTRIBUTING.md#acceptance-tests) owns real host exercises. The former module inventory remains migration evidence only, outside runtime and delivery.

Every optional module requires the public foundation. Ordinary content modules, base-docs and development methods have no other required capability; Notes requires i18n and preserves the bilingual triplet contract. Development methods bind real project facts and commands without requiring seed template locations. [Capability verification](../../../../scripts/maintenance/verify-capabilities.ts) checks unique ownership, declared dependency closure, supported TypeScript and Markdown references, and check delivery. Foundation cannot depend on upper modules, and adopted stable material cannot depend on migration records or undeclared seed maintenance material.

The [first-batch design](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_18-01-%E6%9C%80%E5%B0%8F%E8%83%BD%E5%8A%9B%E7%BB%84%E5%90%88%E6%8E%A5%E5%85%A5%E4%B8%8E%E9%AA%8C%E6%94%B6%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_18-01-最小能力组合接入与验收设计.md") and [minimal-combination decision](2026-09-18-minimal-capability-adoption.md) define public documentation alone, single-language Guide and Guide with i18n. The [rollout method](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_18-02-%E8%83%BD%E5%8A%9B%E6%8E%A8%E5%B9%BF%E5%AE%9E%E6%96%BD%E6%96%B9%E6%B3%95%E4%B8%8E%E9%AA%8C%E6%94%B6%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_18-02-能力推广实施方法与验收设计.md"), [second-batch plan](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_18-03-%E7%AC%AC%E4%BA%8C%E6%89%B9%E8%83%BD%E5%8A%9B%E6%8E%A8%E5%B9%BF%E5%AE%9E%E6%96%BD%E8%AE%A1%E5%88%92.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_18-03-第二批能力推广实施计划.md") and [rollout decision](2026-09-18-capability-rollout.md) extend unchanged delivery to the remaining modules and preserve new and existing hosts' facts, commands, records and archive seals. Their batch-specific evidence keeps its original coverage boundary.

The [third-batch design](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_20-01-%E7%AC%AC%E4%B8%89%E6%89%B9%E8%83%BD%E5%8A%9B%E9%80%80%E5%87%BA%E6%9B%BF%E6%8D%A2%E4%B8%8E%E6%95%B4%E4%BD%93%E9%AA%8C%E6%94%B6%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_20-01-第三批能力退出替换与整体验收设计.md") governs exit and replacement. The seed's [read-only exit preflight](../../../../scripts/maintenance/capability-exit.ts) receives an explicit host Git root, retained set and full trusted pre-change commit SHA. It rejects missing dependencies without adding them, discovers actual active Notes independently of host scan filters, and validates current archives against baseline seals. Active fragments or current or baseline frozen history require Notes, i18n and foundation. Reference instructions and empty manifests alone create no permanent retention duty.

The [exit procedure](../../../../scripts/maintenance/README.md#exit) inventories delivered files separately from host products, assigns continuing ownership, checks prerequisites, updates host routes and references, restores owned registrations, and removes only explicitly reviewed unused material. Ordinary content, actual engineering facts, business behavior, history and attribution survive exit. Failed adjustments restore only their own files and configuration and then validate the original combination. A retained set describes required materials and protection, not whether every retained workflow accepts new content.

[Stopping new Notes](../../../../modules/notes/assets/references/notes/README.md#stop-creating-notes) redirects new decisions to a named host owner while preserving existing factual, lifecycle and bilingual duties. An external decision does not authorize deleting an old triplet or rewriting its decision into its opposite. Ordinary future-value and supersession rules still apply; frozen history retains its bytes, paths, triplets, append-only seals, trusted baseline, inbound links and actually executed verification.

[i18n withdrawal](../../../../modules/i18n/assets/references/i18n/maintenance.md#leave-and-rejoin) separately manages active scope, inbound language targets and Git merge attributes. It preserves ordinary documents, translations, last-confirmed sidecars, history and recovery refs. Re-adoption first exposes changes against recorded baselines, then reviews, synchronizes and confirms the selected pairs. Local snapshot refs and Git registration are not assumed to transfer through an ordinary clone.

[Replacement](../../../../scripts/maintenance/README.md#replace) verifies consumers' tasks, inputs, outputs, failure behavior, maintenance and historical guarantees before withdrawing the old route. Host fact or command bindings can change without changing stable prose. A host-owned Guide method is a concrete content replacement only when retained guides satisfy its audience, prerequisites, operations, results, recovery and maintenance rules and their tasks work. A wrapper, matching name or successful empty checker does not establish compatibility.

## Alternatives considered

**Consolidate each module into one directory:** makes physical ownership visible but requires wider moves and adoption mapping; it does not by itself remove semantic dependencies. Explicit ownership and dependency contracts address the actual coupling while retaining useful domain directories.

**Treat every capability as independently optional:** would conceal the real bilingual-record dependency of Notes. Required dependencies must be declared and invalid combinations rejected.

**Remove files or narrow scans to establish exit:** can hide surviving content and historical obligations. Explicit retained sets, actual-record discovery, trusted-baseline verification and post-exit negative cases preserve those obligations without introducing an installer, uninstaller or background registry.

**Certify replacements through names or successful commands:** omits failure, maintenance and history guarantees. Consumer-specific tasks and semantic review establish the concrete replacement; they do not certify arbitrary third-party implementations.

## Related decisions

[Capability maintenance ownership](2026-09-21-capability-maintenance-ownership.md) owns the root inventory and adoption entry points and the capability-tool directory. It preserves this record's capability contracts and separates their ongoing maintenance from migration evidence.

The [adoption decision](2026-09-15-cross-language-adoption.md) and [independent methods](2026-09-16-independent-adopted-methods.md) retain their active ownership except where the minimal-combination decision supersedes mandatory bilingual composition. Source independence, host verification and attribution constraints remain relevant. The [minimal-combination decision](2026-09-18-minimal-capability-adoption.md) and [rollout decision](2026-09-18-capability-rollout.md) retain their stable-material, scope and fact-ownership rationale; their historical acceptance does not establish exit behavior.

The [module writing contracts](2026-09-16-module-writing-contracts.md), [Notes lifecycle](2026-09-15-notes-lifecycle.md) and [migration material ownership](2026-09-17-migration-material-organization.md) retain independent obligations. All seven related implemented records remain active; none qualifies for consolidation deletion or archival merely because the overall capability architecture is implemented.

## Consequences

Hosts can select and maintain a capability through its required dependency closure, then explicitly transfer ownership or stop a workflow while retaining applicable protection. Ordinary single-language content has no translation obligation. Source provenance, historical artifacts and the host's own business checks remain distinct from documentation checks. Adoption and exit cannot delete required instructions or turn missing links into plain text to manufacture success.

Full Notes and i18n materials remain while active Notes or frozen history survives. This limits automatic removal but avoids a separate archive-only delivery variant. Static checks cover identifiable ownership and reference relationships; semantic review still owns natural-language obligations, factual accuracy, ordinary-content ownership and replacement guarantees. An oversized shared foundation or a weakened aggregate can reintroduce coupling or remove protection, so both remain explicit review subjects.

The implementation provides no automatic installation or removal, capability runtime, arbitrary third-party certification, single-language Notes mode, language pruning or dependency-package pruning. Runtime-computed paths, arbitrary shell calls, remote CI, other operating systems, arbitrary host dependency conflicts and model translation quality remain outside the mechanical evidence.

## Verification

The [architecture tests](../../../../scripts/maintenance/verify-resources.ts) and [exit tests](../../../../tests/maintenance/capability-exit.spec.ts) exercise real CLI diagnostics, invalid dependencies and ownership, retained history and host non-mutation. The [adoption workflow](../../../../tests/acceptance/adoption/acceptance.ts) includes content replacement, i18n withdrawal/re-adoption and Notes continuing-protection branches, with actual tasks, negative controls, restoration and clean-clone checks.

The [lifecycle acceptance record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-lifecycle%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-lifecycle/acceptance.md") owns executed commands, final snapshot identities, focused and aggregate results, provenance replay and remaining verification gaps. The [semantic review](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-lifecycle%2Fsemantic-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-lifecycle/semantic-review.md") records content and replacement judgments and the seven retained decisions. Implemented status records the shipped source and rules; it does not turn design approval, test source or older batch results into proof that the final aggregate, remote CI, commit or push has completed.
