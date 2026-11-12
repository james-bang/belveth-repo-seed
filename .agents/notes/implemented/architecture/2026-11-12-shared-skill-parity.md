# Agent Note: Semantic alignment of nine shared Skills

Status: implemented

English | [中文](2026-11-12-shared-skill-parity.zh.md)

## Problem

Identically named Skills can give a host different results. A whole-file word budget missed an oversized package Summary. A three-dot diff could succeed after choosing one of two merge bases or suppress a submodule update. Translation and archive tools with similar instructions can use different evidence to decide whether to write.

## Decision

Compare the trigger, chosen documents, executable entry, selected inputs, exit status and observable writes. DSH revision `fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159` (MIT) supplies the comparison. The original seed baseline was `b1af963`. The host selects formats, owns existing files, binds commands to its actual consumers and supplies the review or release base. [Source notice](../../../../NOTICE) · [Independent adoption](../process/2026-09-16-independent-adopted-methods.md) · [i18n ownership](2026-11-11-i18n-resource-ownership.md)

| Skill | Shipped behavior and reason |
|---|---|
| dsh-doc | Host declarations select four package kinds independently of the page’s metadata and enroll upgrade guides at existing paths. Lint checks Markdown headings, 100 English Summary words and 500 English whole-guide words. Package groups keep their own navigation. A host binds model-experience, limitations, type-excerpt or site-projection checks to its actual consumer. |
| dsh-code-review | The shared change-scope command resolves the published base and head, rejects an ambiguous merge base and labels local checkout layers. The reviewer follows the affected consumer, including resource lifetime and partial failure. |
| dsh-pre-push-checks | For an ordinary push the local source OID includes unpublished commits. A published stack uses the refreshed remote head of each layer. Rewritten heads invalidate their previous evidence. The host owns tests, hooks, CI, review state and push authorization. |
| dsh-prose-standard | Permission text retains the actor, timing, denial and effect on existing data. A README quotes the UI owner; changes to visible labels and accessible names need their owning scenario. Localized products also check the dictionary. |
| dsh-trim-cot-leakage | Review search hits in context and retain evidence quoted by incident or decision records. Compare an ambiguous passage with its in-scope counterpart. Update excerpted source first and confirm both bilingual fences after review. |
| dsh-find-simplifications | A private alias with no consumers is removable. A manifest-loaded module and an API offered to downstream plugins have real consumers even with no local static calls. |
| agent-experience | The installed text matches DSH byte for byte. A docs-only installation can discover and read it; Wiki-only installation omits shared Skills. |
| dsh-translate-docs | Only i18n hosts receive the manual Skill and its invocation policy. Installation checks the policy file exists; the generic metadata check only scans existing policy files. The host keeps whole-file Git blobs and pinned snapshots. A one-sided fence edit can be previewed and explicitly applied before review and separate confirmation. |
| dsh-archive-agent-notes | Local UI history with no surviving constraint is archivable. Compatibility decisions and useful rejected alternatives can stay active. An implemented record can be consolidated only into another Note that absorbs its unique content and resolves inbound links. Trusted seals permit append-only new groups, including monolingual groups when the original path is outside i18n. |

The [package and migration checks](../../../../src/foundation/checks/docs/run.ts) run in the ordinary lint aggregate only for adopted formats. Hosts can keep an existing directory and opt in one page at a time. Repeated init preserves local edits; use a fresh installation with the same capability selection as the source for a reviewed merge. [Configuration and upgrade procedure](../../../../README.md#document-checks)

DSH maintains three distinct products for persisted data. A change record links a compatibility decision to its predecessor and snapshot. A release comparison needs a tag chain and reconstructible schema deltas. A historical format reference needs versioned roots and every reachable type. Repo Seed has no DSH Session reader, release catalog or website projection. Each adopting host binds its own generator, versions and consumer, including a real read of supported old data before claiming compatibility. The website owner validates source selection, both locales, built routes, images, anchors and unpublished content. [Review criteria](../../../../assets/skills/dsh-doc/references/review.md#persisted-format-changes) · [Site publication](../../../../assets/skills/dsh-doc/references/website-sync.md)

## Alternatives considered

Copying all DSH scripts would impose its package registry, website routes, Session schema and release layout on unrelated hosts. Text-only guidance left known false negatives. The shared implementation adds checks where both sides have an observable contract and keeps host-specific behavior attached to its owner. Changing translation hashes, deleting implemented records on aesthetic grounds or replacing a frozen seal would require a separate compatibility decision and recovery evidence.

## Verification

| Evidence | Observation |
|---|---|
| Package docs | All 848 pages from 424 DSH package pairs passed the seed checker after separating groups from leaves. A real installed CLI accepted a 100-word Summary and rejected 101. The upstream Summary check and doc-quick both passed a fenced-only Summary and an apparent next H2 inside a fence that hid excess words; seed rejects both. Ordinary project homepages remain opt-in. |
| Review scope | Both reporters stopped at multiple merge bases. Tests and a temporary bare remote covered renames, layered changes, submodule pointers hidden by Git configuration, retargeting, dirty paths at a different head and a two-layer rewrite. A stale lease failed with both remote refs intact. Injecting another repository’s Git directory, worktree and index left the seed report bound to the selected host. |
| Editorial calibration | Two independent agents used DSH and the initialized seed host on the same seven prompts. Both preserved permission guarantees and incident evidence, distinguished private, dynamic and downstream consumers, deferred out-of-scope UI changes and identified early stream release and duplicate append on retry. Both selected agent-experience for bounded log retrieval. The eleven identical search expressions found a README change story and an incident quotation; only the first needed rewriting. |
| Upgrade and persistence | DSH and seed accepted a 500-word guide, rejected 501 and rejected a missing Migration section. In a disposable DSH checkout, removing one required schema from each of the three record types made its official checker exit 1 and identify that artifact. DSH doc-quick passed all 21 checks and doc-sync all 43, including the site build and projection. Its focused persistence, legacy codec, translation and archive suites passed. |
| Translation and sealing | On a confirmed pair with a one-sided code-fence edit, DSH brief and explicit apply both exited 2 with the counterpart and record untouched. Seed preview is read-only; explicit apply patches the counterpart, check reports drift until confirmation, and the new sidecar matches both Git blobs. With one eligible pair and one incomplete pair, preview exited 2 without writing; explicit apply exited 2 after updating only the eligible counterpart and left both records unchanged. The archive validator in DSH expects two whole-file hashes even though active records use section hashes; its three-file historical exception is specific to that repository. Seed preserves existing seals and supports single-language groups. |
| Recovery and merge | Both checks distinguished staged bytes from worktree drift and rejected a wrong switcher, missing counterpart and source-only rename. DSH accepted a listed generated English page without a switcher; seed check exited 1. With a committed baseline both tools could brief prose edits. A newly confirmed but uncommitted baseline worked in seed; DSH brief exited 2 until the confirmed contents were committed. Native Git merged DSH sidecars from disjoint sections to the exact expected record and conflicted on overlapping edits. Seed uses its explicitly installed three-way pairing driver and keeps unverifiable merges unresolved. |
| Host installation | Real tarball acceptance covers docs-only, full and Wiki-only installations, the explicit invocation policy, and review-based refresh with a local customization. The adoption matrix also exercises fresh and existing Python hosts; its prepared materials and scripted verdicts exercise different paths from real init and the independent blind trial. |

[Installed-package acceptance](../../../../tests/acceptance/package.ts) · [Workspace and recovery](../../../../tests/acceptance/workspace.ts) · [Notes lifecycle](../../../../tests/acceptance/adoption/notes-acceptance.ts) · [Python hosts](../../../../tests/acceptance/adoption/acceptance.ts)

## Consequences

Full lint or lint targeting a parent directory reports a missing or out-of-scope enrolled English page. Selecting a Chinese file alone limits the format check to that file; an independently enabled pairing check still covers the pair. Hosts without format declarations keep their existing behavior, including configuration exit 2 for invalid word budgets. Freeze, retention and confirmation formats remain readable by existing hosts. The scope reporter is read-only; a report of local paths is specific to that checkout.

The blind comparison covered one panel of prompts. Cross-runtime automatic selection, first-turn token counts, online GitHub review/CI, Windows execution and a consuming host’s production deployment remain unverified. A passing format check establishes neither translation fidelity nor a successful migration for a particular downstream application.
