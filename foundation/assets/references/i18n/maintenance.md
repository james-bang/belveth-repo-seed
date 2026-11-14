# Bilingual documentation

English | [中文](maintenance.zh.md)

Every document in scope is maintained in English and Simplified Chinese for people and agents. This page defines the pairing contract, checks, scope, and exclusions; [translation-rules.md](translation-rules.md) defines how to translate; [terminology.md](terminology.md) is the terminology source of truth. The host enables this capability and declares its bilingual scope in the project entry; routine agent work follows the division of labor below; the extended [.agents/skills/seed-translate-docs](../../skills/seed-translate-docs/SKILL.md) workflow is available only through explicit user invocation.

<a id="the-pairing-contract"></a>

The tools provide pairing, confirmation, recovery, optional Git pairing merges, and prompt rendering/parsing. See [tool usage](../../../../README.md#i18n-tools). Generated product checks and website publishing use the host project’s own tools. Module reference files may be distributed in both languages without enrolling the host’s content in bilingual maintenance.

## The pairing contract

- **Both languages carry equal authority.** A document may be authored and reviewed in either language first — a Chinese-first Agent Note is as legitimate as an English-first one — and the counterpart is translated from it. Neither file outranks the other; what binds them is that they must say the same thing.
- **A pair is three sibling files.** The English `foo.md`, the Chinese `foo.zh.md`, and a consistency record `foo.i18n.yaml`, all in the same directory. No locale directories, no separate translation repo, no interleaved bilingual files. Pairs merge whole: a PR never lands one language without the other two files.
- **The consistency record.** `foo.i18n.yaml` holds the full git blob hash of each side as of the last time the two were confirmed to say the same thing:

  ```yaml
  foo.md: 3f786850e387550fdab836ed7e6dc881de23001b
  foo.zh.md: 89e6c98d92887913cadf06b2adb97f26cde4849b
  ```

  Blob hashes, not commit hashes, so the record is computable for files edited in the same PR (`git hash-object foo.md`) and consistency is a pure content comparison. `repo-seed i18n confirm` stores those snapshots in the local Git object database before recording them, including uncommitted working-tree contents, and pins every distinct stored blob under a content-addressed `refs/dsh/translation-pairing/snapshots/` ref so garbage collection cannot invalidate a recorded recovery pointer. The recorded hashes recover the exact last-confirmed text of either side, so an out-of-sync pair is updated by patching the counterpart minimally against the edited side's diff — never by re-translating whole files. Routine work makes that patch directly; when the user explicitly invokes the extended workflow, `repo-seed i18n brief <pair>` can instead assemble the update at the narrowest safely aligned granularity and `--apply` can splice a code-fence-only change after structural validation. After bringing the pair back in line, `repo-seed i18n confirm <pair>` re-records both hashes; that yaml diff is the reviewable act of confirming consistency, which is why `repo-seed i18n confirm` requires naming the pairs you confirmed (`repo-seed i18n confirm --all` is the explicit corpus-wide form).

  When two branches contain valid confirmations of the same pair, the installed `dsh-translation-pairing` Git merge driver composes a new record only if Git's default text merge succeeds for both recorded owner-blob triplets and the merged pair retains its required switchers and structural signature. The Chinese file must retain its English backlink; the English file must retain its Chinese link. Any structure the driver cannot verify remains an ordinary conflict; `repo-seed i18n merge --resolve` applies the same fail-closed operation to a merge that has already stopped, stages every safe pairing record, and exits unsuccessfully when other pairing conflicts remain. This reuses Git’s three-way text merge and composes confirmation only for a verifiable result; merging YAML lines alone could confirm the wrong document contents.
- **Language switcher.** The Chinese file links back immediately after its H1 heading with `[English](foo.md) | 中文`; the English file reciprocates with `English | [中文](foo.zh.md)`. Both use relative paths to their sibling counterpart. Complete repository URLs are not accepted as switchers. Generated pages follow the same contract; no filename grants an exemption. Ordinary external reference links remain allowed.
- **Structure mirrors the counterpart.** Heading depths and order, list kinds, ordered-list starts, list item counts, table row and column counts, semantic link targets with exact query/fragment suffixes, and verbatim code blocks match one to one across the pair. When a relative document link targets the active bilingual corpus, the English side uses its `.md` path and the Chinese side uses its `.zh.md` path. A missing counterpart in that corpus is a pair-completeness error rather than a fallback; targets outside the active corpus keep the authored path. See [translation-rules.md](translation-rules.md) for the full preservation rules. Existing Markdown gates apply to `.zh.md` files unchanged (`verify-md-wrap`, `verify-md-links`).

## The gate: verify-translation-pairing

`repo-seed i18n check` (registered in the host documentation aggregate, run locally for documentation changes and exhaustively in CI) enforces the contract mechanically:

1. Every document selected by the manifest has a complete pair. Discovery includes any surviving source, translation, or sidecar, so deleting only one artifact cannot remove the pair from checking.
2. Every pair artifact that exists at all is complete and consistent: all three files present, each side's current blob hash equals the recorded one (editing either side without re-confirming the pair goes red), both sides carry their language switchers, every ordinary relative document link uses its source side's target locale, and the structural signatures match in order — heading depths, verbatim code blocks (info string and content), table row and column counts, list kinds, ordered-list starts, item counts, and semantic link targets with exact query/fragment suffixes apart from the switcher.
3. Files listed as `excluded` have no `.zh.md` and no `.i18n.yaml` at all. Paths matching `ignore` leave active scanning without forbidding existing triplets. The host must retain any protection required by their owning capability; ignoring a path does not authorize editing frozen content.

`repo-seed i18n check --list` prints the current pairing state of every document in scope — missing, out-of-sync, or ok. It never fails; `missing` and `out-of-sync` rows identify violations that the normal check rejects.

`repo-seed i18n check <pair...>` checks just the named pairs — any of a pair's three files (or its bare stem) names it — so an update loop verifies its own pair in seconds instead of re-scanning the corpus. The no-argument corpus-wide form belongs in the host aggregate and CI; a scoped green never substitutes for it at PR level.

The practical rule this gate creates: **when a PR edits either side of a paired document, the same PR updates the counterpart directly in one terminology-guided pass and re-records the pair with `repo-seed i18n confirm <pair>`**. Run the host documentation aggregate after completing the update. A PR that leaves a pair out of sync goes red in CI.

The gate's limit, stated plainly: **a green gate means the pair was confirmed consistent at these exact contents, not that the confirmation was sound.** It checks hashes and Markdown structure; it cannot judge whether the two sides say the same thing, or whether the wording is accurate, well-termed, and natural — that is the reviewer's half of the contract, per [translation-rules.md](translation-rules.md). A re-recorded pair with a sloppy counterpart passes the gate; it must not pass review.

Resolve terminology from i18n.terminology and the template from i18n.prompt in the unified configuration, relative to the project root. When omitted, use .agents/references/i18n/terminology.md and .agents/references/i18n/translation-prompt.md. Agents, briefs and prompt checks use the same selected inputs; default links below are navigation only when an override exists. Explicit files replace defaults and may traverse symlinks only when their resolved files remain inside the project; missing, unreadable, external, dangling and cyclic inputs fail. Configuration loading and resource writes still reject symlinks. Briefs do not read template bodies. Input selection does not change seed destinations.

## Scope and exclusions

**Scope**: the `i18n` section of [repo-seed-config.yml](../../repo-seed-config.yml) declares `include` and `ignore` as repository-relative globs and `excluded` as documented exact-path or directory exceptions. `include` matches English anchor paths; translations and sidecars share that scope. For example, `docs/guide/**/*.md` requires pairs only in that tree while root README can remain single-language. To include every README regardless of basename case, use `**/[Rr][Ee][Aa][Dd][Mm][Ee].md`. Verification, confirmation, briefs, link locale resolution, and merging use the same active scope.

When the target project generates a paired document, edit its owning source and regenerate; check generated-content freshness separately from bilingual consistency. A changed generated side stays out of sync until its counterpart is reviewed and re-recorded. If the generator owns both sides, it must emit locale-correct document links and the required relative switchers. In a reviewed translation, self-referential generation or maintenance statements must describe how that translated file is actually maintained; technical content remains faithful to the source. The pairing tools do not supply a business-document generator or execute code examples.

**Excluded** (never paired, and the gate rejects a `.zh.md` or `.i18n.yaml` for them):

- A host may explicitly exclude its own single-language docs/AGENTS.md. The shared documentation standard has English and Chinese versions; the root instructions follow the host language.
- `.agents/references/i18n/terminology.md` and [style-samples.md](style-samples.md) — both are bilingual by construction.
- [translation-prompt.md](translation-prompt.md) — the automated pipeline's prompt template; its body is machine-consumed verbatim, so a paired translation would change pipeline behavior.
- Project-specific never-paired formats require an explicit reason. Retained historical triplets belong in `ignore`, not `excluded`; configure their required protection separately in the project entry.

**Universal requirement**: every current or future document in scope must merge as a complete bilingual pair. Configure scope before authoring and review changes to it as policy changes. An out-of-scope file has no translation obligation; adding an existing tree to scope requires completing every discovered pair.

<a id="leave-and-rejoin"></a>

## Leave and rejoin bilingual maintenance

Before changing scope, review both languages, resolve information present on only one side, and commit recoverable pairs to reachable Git history. Record the pre-change commit so a normal clone can recover them. The host explicitly changes language policy and scope, naming a maintainer and authoritative reading target for content leaving bilingual maintenance. Use `include` or `ignore` to narrow the active scope; retain documents, translations and sidecars. `excluded` forbids those retained companions and cannot express this exit. An inactive sidecar records only the last confirmation, not consistency after later edits.

Repair editable navigation so readers can distinguish current authority from inactive reading resources. Review links from pairs that remain active into documents leaving scope. Only active targets are interpreted as bilingual pairs: links to `reference.md#overview` and `reference.zh.md#overview` cease to be equivalent after that target leaves scope. Bind both source languages to the same host-owned authoritative target, or list both as explicit independent language resources on both sides. Preserve valid query strings and fragments; sibling files alone do not establish pairing. Keep retained content in the applicable public-document checks and preserve each consumer's independently owned format and history protections.

Match Git attributes to the new scope through [pairing merge setup](../../../src/i18n/merge-setup.md#section-5). An out-of-scope sidecar must follow the host's selected merge policy rather than an unconditional pairing-driver rule that rejects it. Exercise real merges inside and outside the retained scope, along with pairing checks and a translation brief for an edited active pair.

Before full exit, resolve all retained consumers' bilingual obligations; retain i18n for any consumers still selected for bilingual maintenance. Restore only this adoption's Git driver configuration and attributes, then remove the host route, dedicated checks and unused delivered material. Remove only the `i18n` section and its check selection from the shared configuration; retain the file, `docs` and every other setting. Preserve host content, Git history and snapshot refs. Follow [merge recovery and removal](../../../src/i18n/merge-setup.md#section-6) for configuration scopes, original values and interrupted work. After scope or capability exit, run the remaining documentation and consumer checks and actual maintenance tasks.

Before removing capability references, review adopted guidance against the retained selection and refresh its conditional sections. For a retained consumer that still needs withdrawn guidance, establish a reviewed host replacement or keep the required reference. Preserve host customizations and valid inbound links. Initialization preserves existing files rather than repairing adopted links.

To rejoin, restore unchanged delivered materials, declare the intended active scope and inspect retained pairs against their recorded baselines. Run the normal pairing check before confirmation so a one-sided edit is observed. Recover the last-confirmed text, review differences and meaning, and synchronize the counterpart. If companions were explicitly removed, create and review their counterparts from current content. Restore required language links, then confirm only the reviewed pairs; old sidecars and bulk hash updates do not establish synchronization. Both languages regain equal authority after confirmation. Re-register merges explicitly only if the host selects them, and run the active aggregate and actual maintenance tasks.

Keep Git history and `refs/dsh/translation-pairing/snapshots/` as recovery data. A fresh clone obtains recoverable baselines from committed, reachable content; ordinary clone does not transfer local snapshot refs or local driver configuration. Prove recovery from a fresh clone after committing the reviewed result, and restore missing historical objects from a repository that owns them rather than substituting current text.

If the change fails, preserve its diagnostics, restore only this operation's files, scope, routing and Git configuration values from the recorded state, retain unrelated work, and verify the original combination. Resolve configuration conflicts or unfinished merges before retrying.

<a id="freezing-pairs"></a>

### Freezing an active pair

When a host moves documents into frozen history, evaluate bilingual scope at the original active path.

<!-- repo-seed:if notes -->
For a selected Note, review both documents at that location and insert the same `Archived: YYYY-MM-DD` below `Status: implemented` in both, preserving their body text and machine markers. Run `repo-seed i18n confirm <active-primary>` there before moving both documents and their consistency record together. The seal command checks the group and dates against the original scope even if the destination is ignored. Retain out-of-scope attachments as they are. Frozen groups keep their sealed bytes and membership.
<!-- repo-seed:endif -->

## Division of labor

Routine counterparts are updated directly by the working agent in one pass after it loads [terminology.md](terminology.md); it does not invoke a translation skill, generate a briefing, run a separate translation-review pass, or delegate to a subagent. The extended [seed-translate-docs](../../skills/seed-translate-docs/SKILL.md) workflow retains those heavier mechanisms for explicit user invocation. The gate checks pair completeness, recorded hashes, both language switchers, and its documented structural signature. Review still owns translation quality, terminology, and structural requirements that the signature does not encode. The prompt contract has an executable implementation: [translation-prompt.ts](../../../src/i18n/translation-prompt.ts) renders the committed template (terminology injected; the template carries its own calibrated rules) into either direction and parses the three-section response, while `verify-translation-prompt` exercises both render directions and the checked-in example in the host aggregate; both are available, without a model-calling service.

## Routine update and review

Read the project entry, this contract, the translation rules, and terminology before editing an in-scope pair. Either language can lead. Compare against current source and tests as well as the last-confirmed blobs; an inaccurate baseline must be corrected, not copied. Update only the changed counterpart clauses in the same pass, preserve untouched reviewed wording, and reposition first-use terminology annotations after insertions or moves. Confirm only after checking both meaning and structure; re-record after every edit to either side.

Keep frontmatter keys and order, headings, blank lines, paragraphs, lists, tables, code fences, and total physical line count aligned one to one. Exact line alignment is a review obligation beyond the structural signature. When splitting a paragraph for readability, update the corresponding boundary on both sides. Check language-specific navigation and incoming links when moving either file; move or delete all three artifacts together. Website projections must preserve both language routes, switchers, query strings, and anchors, using the host’s publishing checks.

The sidecar owns content hashes and generated-region records. Do not duplicate hashes in README frontmatter: independent edits would conflict on the same header. For source-derived fences, correct the owning source first, regenerate where applicable, then copy the corrected code byte-for-byte into both documents, including comments. Run any host source-consistency check. Automatic pairing merges are configured separately; other capabilities own their historical seals.

For example, a shared fence containing `// 更新这里 before returning` must be corrected once to `// Update this before returning.` and copied byte-for-byte into both language files. Translating that comment differently in the Chinese fence violates the code-block contract even if each version reads fluently.
