# Agent Note: Stable minimal capability adoption

Status: implemented

English | [中文](2026-09-18-minimal-capability-adoption.zh.md)

## Problem

The [document-bundle retirement](../simplification/2026-11-11-optional-document-bundles-retirement.md) replaces this record's Reference, Guide, Testing and Postmortem delivery clauses. Those clauses describe the earlier composition; independent rule ownership, host-fact preservation, explicit adoption and safe-withdrawal rationale remains applicable to retained capabilities.

The [Markdown composition decision](2026-09-22-markdown-module-composition.md) partially supersedes this record’s module taxonomy, skill ownership and adoption entry. Its independent requirements and historical evidence remain valid within their recorded scope.

Adoption cannot establish a reusable capability when a fixture deletes missing-module obligations or rewrites stable instructions for each host. Mandatory bilingual methods in shared documentation also prevent a single-language project from selecting Guide alone.

## Decision

The [CLI resource source tree](../../../../packages/repo-seed/assets) owns reusable rules and templates; hosts declare adopted scope, facts, checks and retained history. The [unified CLI decision](../architecture/2026-11-09-unified-knowledge-cli.md) owns fixed delivery and finite check selection. [Resource verification and exit preflight](../../../../scripts/maintenance/README.md) own completeness and safe withdrawal; [adoption acceptance](../../../../packages/repo-seed/tests/acceptance/adoption/README.md) owns real host exercises. The former module inventory remains migration evidence only, outside runtime and delivery.

Stable rules, skills, tools and their companion documents are copied unchanged. The host edits its entry points and explicit scope configuration, and writes new documents from templates. The Guide README describes its materials; the host README owns the project guide catalog. Supplied bilingual reference files are retained, without imposing translation obligations on a single-language host.

Markdown link and paragraph checks share one host manifest. Every i18n consumer uses the existing pairing manifest's explicit include and ignore scope. Ignored history may retain triplets and separate protections; never-paired exceptions still forbid a counterpart and sidecar. Generic file discovery does not own the Notes archive policy, while seed configuration and Notes lifecycle validation retain that protection.

The [host-local quick start](../../../../packages/repo-seed/README.md#adopt-modules) installs the CLI in the target project, selects checks: [docs], seeds shared methods, and connects documentation rules and actual checks through host AGENTS.md. Existing single-language documents need no Wiki, Notes, bilingual business content or Git baseline for this selection. Additional capabilities require deliberate configuration and their own prerequisites.

## Alternatives considered

**Rewrite missing links and instructions during adoption:** can hide missing capabilities and makes upgrades diverge per host. Byte comparisons of stable material expose such edits.

**Prune reference languages during adoption:** requires link rewriting and packaging rules unrelated to writing single-language project content. Retaining paired reference material keeps this batch small.

**One scope for every checker:** would force translation on every document checked for links, or leave single-language documents unchecked. Markdown and bilingual scope have different obligations.

## Consequences

The [first-batch design](../../../../docs/records/source-import/README.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_18-01-%E6%9C%80%E5%B0%8F%E8%83%BD%E5%8A%9B%E7%BB%84%E5%90%88%E6%8E%A5%E5%85%A5%E4%B8%8E%E9%AA%8C%E6%94%B6%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_18-01-最小能力组合接入与验收设计.md") covers public documentation alone, Guide alone and Guide with i18n in new and existing hosts. The [overall capability decision](2026-09-17-pluggable-capabilities.md) owns the implemented architecture and lifecycle; this batch's evidence does not establish other capability boundaries, replacement or exit. The [capability-rollout decision](2026-09-18-capability-rollout.md) extends unchanged delivery to the remaining modules; the [lifecycle record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-lifecycle%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-lifecycle/acceptance.md") separately owns exit, replacement and continuing-protection results.

The [adoption decision](2026-09-15-cross-language-adoption.md) is partially superseded only in mandatory bilingual composition. Its host verification and attribution constraints, the [independent-methods decision](2026-09-16-independent-adopted-methods.md), writing contracts and frozen-history decisions remain active. No older record is fully superseded or archived.

## Verification

The [adoption workflow](../../../../packages/repo-seed/tests/acceptance/adoption/acceptance.ts) includes the first-batch stable comparisons in six isolated hosts, runs the documented business task, preserves existing commands and history, and checks expected diagnostics for negative cases. Scope tests exercise all surviving pair artifacts and every consumer; the Notes lifecycle test supplies archive protection evidence. Mechanical checks cannot establish prose fidelity or prerequisite completeness; the [implementation record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fminimal-capabilities%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/minimal-capabilities/acceptance.md") separately records semantic review, actual commands and remaining limits.

The installed-package acceptance exercises the exact quick-start instruction block, dry-run, seed, first lint, a broken-link repair and repeat seed in a host without Git. It preserves the host README and root instructions; deterministic checks do not establish Agent use or factual quality.
