---
type: Decision
title: "Remove unconsumed material"
decision_status: implemented
---

English | [中文](2026-09-22-remove-unconsumed-material.zh.md)

## Problem

Imported helpers can survive through their own tests or provenance entries after their operational callers disappear. Duplicate navigation and parsers add maintenance without advancing an AGENTS or skill task. Fixed review verdicts repeated in acceptance output obscure what a run actually establishes.

## Decision

Follow active AGENTS and skill references, command bindings, code imports, subprocesses, and fixture reads. A migration entry records origin, not current use. Tests retain value when they protect used behavior or support a real workflow.

Remove the unreferenced Guide recipe navigation, unused scanner and pairing APIs, unread result fields, and redundant exports. Pairing consumers use the shared GFM parser directly; briefs use the canonical pairing-record parser, including duplicate-key and unexpected-key rejection. The [audit record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fentropy-reduction%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/entropy-reduction/acceptance.md") lists the complete deletion scope.

Acceptance retains real commands and assertions. Fixed replacement-review verdicts remain in their [historical semantic review](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-lifecycle%2Fsemantic-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-lifecycle/semantic-review.md"), without being emitted as new observations on every run.

## Alternatives considered

**Keep APIs because they have tests or an upstream source:** preserves behavior without an operational task. Reintroduction requires a concrete consumer and a defined contract.

**Delete everything outside Markdown navigation or merge every duplicate:** would remove script-loaded fixtures and real test support, or couple independent modules. Notes retains archive-format hashing under the [Notes/i18n decision](../process/2026-09-22-notes-i18n-decoupling.md).

## Consequences

Removed internal APIs have no compatibility wrappers. Malformed pairing records fail before brief recovery. Existing commands, module selection, historical protection, and check scope remain available. The [module composition](../process/2026-09-22-markdown-module-composition.md), [maintenance ownership](../process/2026-09-21-capability-maintenance-ownership.md), and [independent methods](../process/2026-09-16-independent-adopted-methods.md) decisions retain separate rationale; no existing Note is superseded or archived.

## Verification

The [audit record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fentropy-reduction%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/entropy-reduction/acceptance.md") distinguishes reachability, executed checks, and untested environments. Consumer suites cover retained parsing and workflows; real brief requests exercise malformed-record rejection.
