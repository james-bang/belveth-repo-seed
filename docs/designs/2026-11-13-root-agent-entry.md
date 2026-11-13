---
description: "Propose automatic first integration of root agent instructions with byte preservation, repeatability and explicit recovery."
---

# Automatic root instruction integration

English | [中文](2026-11-13-root-agent-entry.zh.md)

## Summary

This proposal lets a host maintainer preview and append selected Repo Seed instructions during init, preserving existing root content. Matching entries remain unchanged; different or ambiguous entries require review. Status: implementation in progress. Entry planning and CLI integration are delivered; final installed-host recovery acceptance remains pending. The sections below define the required behavior. The [CLI guide](../../README.md) owns shipped behavior; the [decision proposal](../../.agents/notes/proposed/architecture/2026-11-13-root-agent-entry.md) owns alternatives and its relation to current decisions.

## Table of Contents

- [Scope and ownership](#scope)
- [Entry recognition and preservation](#entry)
- [User interaction](#interaction)
- [Write order and failure recovery](#recovery)
- [Implementation and compatibility](#implementation)
- [Acceptance](#acceptance)

<a id="scope"></a>

## Scope and ownership

The current baseline is b05e827. [Initialization](../../src/cli.ts) composes missing resources, [resource writes](../../src/foundation/adoption/write.ts) preserve existing files, and [handoff](../../src/foundation/adoption/guidance.ts) returns a snippet for manual root integration. The [user journey acceptance](../records/user-journey/acceptance.md) distinguishes resource delivery, actual Agent reading and content review. This design changes only first root integration, keeping those distinctions.

Proposed init defaults to root integration. The proposed --no-agent-entry flag retains resource-only adoption with manual handoff. Existing configuration still selects capabilities; defaults, target selection, shared copies, Notes history, Git settings and language policy keep their current owners. Only root AGENTS.md is an integration target. Notes policies, bilingual scope and actual client discovery still require host review; preserving prose does not establish that all instructions are semantically compatible.

First integration creates a missing file or appends one bounded block. This version does not replace any existing block, perform semantic merging, remove instructions, add adoption receipts or maintain a backup registry. Existing instruction files remain host-owned. Outside the new append, original bytes, BOM and mixed line endings remain unchanged; new text uses the first existing line-ending style, or LF when none exists. No existing paragraph is reflowed or reserialized.

```mermaid
flowchart TD
    A[Read selected configuration and root instructions] --> B[Classify root entry and validate resource plan]
    B --> C{Preview or apply}
    C -->|Preview| D[Show plan and root diff without writes]
    C -->|Apply| E[Take operation lock and recheck inputs]
    E --> F[Create missing resources]
    F --> G[Publish complete root instructions]
    G --> H[Report actual result and next task]
```

<a id="entry"></a>

## Entry recognition and preservation

The payload comes from the existing selected-capability snippet generator. A short wrapper establishes the host-policy context. Wiki links retain content.dir adaptation; Notes and i18n instructions retain their existing prerequisites and explicit translation invocation. The following docs-only example is proposed output; it preserves the host paragraph verbatim.

```markdown
# Project rules

Keep existing interfaces compatible.

<!-- repo-seed:entry:start -->
## Repo Seed

Apply these methods within the host's existing policies and selected checks.

Follow [documentation rules](.agents/references/documentation-standard.md) when editing project documentation. Use the installed `dsh-doc` skill for document maintenance.

Run `npx --no-install repo-seed lint` after documentation changes.
<!-- repo-seed:entry:end -->
```

Use Markdown parsing and source positions to recognize standalone root-level marker comments. Code fences, indented code and quoted examples are not live entries. An unclosed code or HTML construct that would swallow the appended entry blocks writing. Reserved entry-marker comments outside examples must form one ordered, non-nested pair; unsupported marker syntax, duplicates or unmatched markers require review. Validate that the complete proposed append parses as a live root entry before publishing it.

For matching only, normalize CRLF to LF; keep all other text and structure significant. A marked block matches only when its full wrapper and payload match the expected block. A legacy manual entry matches only when exactly one contiguous sequence of root-level paragraphs equals the complete currently generated unwrapped snippet. Additional adjacent host prose remains outside that match. Mere keywords, links inside examples or a partial paragraph cannot establish completion. Detect incomplete or differing legacy routes across all known Repo Seed capabilities, including capabilities absent from the current selection; those require review rather than another append. Do not claim discovery of every historical wording or a semantic conflict detector.

| State | Planned action | Writes to AGENTS.md |
|---|---|---|
| File missing | create | New file containing the bounded entry |
| File empty or contains only unrelated host instructions | append | Original bytes plus separator and bounded entry |
| One matching marked block, with no duplicate manual copy | preserve | None |
| One matching complete manual entry, with no marked block | preserve | None; report existing manual entry without taking ownership |
| Different block, partial legacy entry or ambiguous duplicate | review | None; show relevant difference and exit 2 |
| Malformed markers, invalid UTF-8, non-file, symlink or unsupported append context | review | None; name the path and correction, exit 2 |
| --no-agent-entry | skip | None; omit root-entry inspection and retain manual guidance |

The stable shared routes are documentation-standard.md, notes/README.md and i18n/maintenance.md under project .agents/references. For Wiki, recognize live links sharing any project-relative prefix for OVERVIEW.md and .belveth/SCHEMA.md; a lone .belveth/SCHEMA.md route also requires review. This detection does not depend on current content.dir. These are recognition rules beside the existing snippet owner, not a second capability registry or an instruction to install unselected materials. A moved Wiki-only manual entry or a docs-to-Wiki-only change must therefore stop for review, not append a second entry.

Changing capabilities, content.dir or a package snippet may make an existing entry differ. Preview then requires review; it cannot overwrite that difference. Users can review and manually update the entry, or explicitly use resource-only init while resolving it. Root AGENTS.md remains excluded from resources diff replacement comparison; init --dry-run owns the root-entry comparison. No automatic adoption-state hash is added.

If a write would change an actively paired AGENTS.md, stop for review. This applies when the selected i18n scope includes it or AGENTS.zh.md / AGENTS.i18n.yaml already exists, even when i18n is not selected. An existing matching entry needs no mutation and can be preserved. The root operation does not translate, confirm a pair, discard attachments or enable i18n. The host can opt out and maintain the complete pair under its existing policy.

<a id="interaction"></a>

## User interaction

The following proposed calls retain the current first-use command sequence. Root conflict detection applies to preview as well as apply; skip explicitly bypasses this phase, not resource validation.

```sh
npx --no-install repo-seed init --dry-run
npx --no-install repo-seed init
npx --no-install repo-seed init --no-agent-entry
```

Preview shows resource counts, the root action and the full root diff; it creates no resources, directories, locks or temporary files. Healthy previews exit 0. Root conflicts or invalid inputs exit 2 without writes. Applied success reports the actual root action and replaces the manual-merge next step with verifying client discovery and running lint. Resource-only success clearly says root integration was skipped. Healthy previews and recognized block changes show a full-file diff; ambiguous legacy routes show a labeled entry-excerpt comparison for manual review, not a whole-file patch. The output below is illustrative; resource counts depend on the installed package.

```text
Selected checks: docs
Resource delivery: 24 created, 0 preserved, 0 pending
Root instructions: appended to AGENTS.md; existing content preserved

Next steps:
1. Confirm that your Agent reads AGENTS.md.
2. Run npx --no-install repo-seed lint.
passed
```

Retain status, entries, dryRun, failures and guidance meanings. Add agentEntry with path, action (create, append, preserve, skip or review), written and an optional diff/reason. written is true only after successful publication, including when later cleanup fails. Resource entries and their counts continue to describe static resources, not root edits. On failure, failures identifies the actual failing path and the output does not claim completion. Existing guidance.rootInstructions remains available; nextSteps reflects the chosen action.

<a id="recovery"></a>

## Write order and failure recovery

Apply requires an exclusive editing window for the selected configuration and root file. A temporary project-local .repo-seed-agent-entry.lock serializes cooperating init processes that might write the root; it does not lock editors or other tools. Exclusive creation fails on an existing lock, before resource writes. After acquiring it, reread configuration and root bytes and require the planned input to match. Recheck the root again immediately before publication. Observed changes stop the operation; this is not a filesystem compare-and-swap guarantee against uncooperative writers.

Complete path and entry validation precedes host mutations. Create missing resources through the existing preservation-only writer. Publish the root only after resource delivery succeeds. Create a complete, uniquely named temporary file in the root directory and close it before publication; preserve existing file permissions and respect read-only targets. Publication must leave either the old complete root or the new complete root. When the root was absent, publication must be exclusive and must not replace a file that appeared later. When the root existed, replace it only under the editing precondition and input checks. If the platform cannot provide these guarantees, fail explicitly rather than truncating or deleting the target first. This is not a transaction spanning all resources or a power-loss durability guarantee.

The existing resource writer writes new resources directly to their final paths. A write error or interruption can leave a partial file even while its entry remains create; retry preserves any existing file and cannot establish its completeness. Keep that behavior explicit: report the failed resource as possibly incomplete, count only completed writes as created, and require review of its bytes before retry. After an interruption without a precise failure report, first check that the configuration loads. The configuration itself is a directly written resource and may be incomplete; repair only verified incomplete configuration while retaining the intended capability selection and host settings. Once configuration loads, use resources diff to inspect the selected static resources; differences still require human attribution. Repair or remove only output verified to be incomplete from the failed operation, preserving preexisting customization. The old/new atomic-publication guarantee applies to AGENTS.md, not every static resource, and successful preservation alone does not prove resource validity.

Clean up only the operation's own temporary file and lock. Report cleanup failure separately without concealing the primary failure or undoing a published root. A crash can leave a lock or temporary file; never infer that an arbitrary existing lock is stale or reuse a leftover temporary file as authority. Recovery asks the maintainer to confirm no init is running, inspect the root and partial resources, remove only identified abandoned operation artifacts, then preview and retry. No timeout-based unlocking, bulk cleanup or automatic rollback of host resources is proposed.

| Failure point | Observable state | Retry or recovery |
|---|---|---|
| Configuration, entry or resource preflight | No host changes | Correct the named input or choose explicit resource-only init |
| Lock exists or inputs changed after preview | No resource writes by this apply | Resolve ownership or finish editing, then preview again |
| Resource creation fails partway | Completed created entries retained; the failed path may be incomplete; root unchanged | Review the failed resource before retry; repair or remove only verified incomplete output from this operation |
| Temporary-file write or root publication fails | Resources may exist; root old or absent | Exit 2 with root written false; fix the cause and retry |
| Root published, then cleanup fails | New complete root exists; written true; exit 2 | Inspect and release abandoned lock; retry preserves matching root |
| Process interrupted before or after publication | Resources may be incomplete; no whole-operation rollback; root old, new or absent according to publication point | Compare the selected resources, resolve verified incomplete output and abandoned operation artifacts, then retry |

A different or partially written existing block is never replaced during recovery. It requires review like any other host content. Success requires the selected resource operation and root action to finish, or an explicit root opt-out. It does not prove that an Agent loaded the instructions, facts are accurate, or pending Notes and bilingual policy work is complete.

<a id="implementation"></a>

## Implementation and compatibility

CLI would own --no-agent-entry, orchestration and output. Foundation/adoption would own root classification, append planning and publication, reusing Markdown parsing and project-path restrictions. The existing snippet generator remains the single payload owner, including the Pack-derived Wiki snippet. The general resource writer keeps its preserve-existing-file behavior. No runtime implementation is included in this change.

This changes the default side effects of init, including on existing hosts. Implementation must update the CLI guide, Wiki entrance instructions, current root-handoff decision and preservation tests together, and document resource-only opt-out. Existing fully matching manual entries stay untouched; ambiguous entries get an actionable review path. Language scope and history protections remain in force. The [unified CLI](../../.agents/notes/implemented/architecture/2026-11-09-unified-knowledge-cli.md), [shared ownership](../../.agents/notes/implemented/architecture/2026-11-12-shared-assets-ownership.md) and [user journey](../../.agents/notes/implemented/architecture/2026-11-13-user-journey.md) decisions retain current authority until implementation is approved and validated.

<a id="acceptance"></a>

## Acceptance

The following are required future implementation checks, not completed runtime evidence. This design-only change is validated with bilingual documentation checks, source review and independent Fresh Review.

| Level | Required evidence |
|---|---|
| UT | Entry classification; root-level versus example markers; malformed and duplicate markers; exact manual matching; BOM, CRLF, mixed endings and missing trailing newline; byte-preserved prefix; active pairing and retained companions |
| ST | Missing and existing roots; selected capabilities only; nested Wiki links; repeated init preserves user-file bytes and permissions with no residual operation files; different blocks and partial manual routes stop before resource writes, including Wiki-only content-root moves and capability changes with no shared targets; opt-out avoids root inspection; invalid encoding, symlinks and permissions fail clearly |
| Failure recovery | Inject resource failure after actual partial-byte creation, interruption during resource writing including partial configuration and its prerequisite repair, temporary-write failure, publication failure and cleanup failure; verify root old/new completeness, exact actual entries and written value; simulate interrupted lock ownership and test safe retry; external-change detection and cooperating-process serialization |
| E2E | Real tarball in an existing monolingual repository without Git; preview, append while retaining a host policy, first bad-link finding, repair, passing lint and repeat with no changes; matching legacy manual entry; full selection and paired-root opt-out scenarios |
| Review limits | Check host-policy wording and actual Agent reading separately; do not claim general concurrent-editor safety, translation review, cross-client discovery or untested platform support |

Implementation should proceed as entry planning and UT, CLI integration and ST, then real installation and interruption/retry acceptance. Each batch follows PDCA, independent Fresh Review and a scoped commit; push remains separately authorized. This proposal adds no force-overwrite command or automatic semantic update path.
