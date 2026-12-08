---
description: Maintain a navigable, source-grounded codebase Wiki and find the rules needed for the current task.
---

# Codebase Wiki contract

## Summary

Describe the surrounding codebase with source-grounded Markdown, useful diagrams and navigation. Read the project's `.agents/repo-seed-config.yml` and resolve `content.dir` from the project root. Use that directory itself as the Wiki root, including when nested. Read maintenance references from `.agents/references/wiki/` at the project root. Use ordinary files, Git and the CLI. No project service, MCP server or installed Skill is required.

## Contents

- [Public contract and task routes](#public-contract-and-task-routes)
- [Root integration](#root-integration)
- [Organization](#organization)
- [Audience and depth](#audience-and-depth)
- [Source references and navigation](#source-references-and-navigation)
- [Page review](#page-review)
- [Completion and freshness](#completion-and-freshness)
- [Run log](#run-log)

## Public contract and task routes

For metadata, provenance, reading judgment and lint exit meanings, read the public contract at `<project-root>/.agents/references/okf.md`. Resolve `project-root` from the project whose `.agents/repo-seed-config.yml` selected this content directory. The public contract is relative to that project root, not this directory or a fixed number of `../` hops. This location also applies when `content.dir` is nested or uses a name other than `wiki`.

Read the references needed for the task.

| Task | Read next |
|---|---|
| Connect or repair the host knowledge entry | Follow [root integration](#root-integration) |
| Look up project knowledge | Start at `<content.dir>/OVERVIEW.md`, follow relevant knowledge pages and inspect source when needed; generation and refresh methods are unnecessary |
| Edit one kind of page | Read the public contract and its [directory contract](#organization); for a new page, also read the linked template |
| Generate the Wiki | Read [generate.md](generate.md), then the contracts and templates needed at each phase |
| Refresh the Wiki | Read [refresh.md](refresh.md), then affected pages and their directory contracts |

An empty `source_commit` or seeded OVERVIEW stub selects generation. An existing commit selects refresh; reuse its recorded profile unless the user changes it. These routes are manual reading instructions, not an automatic dispatcher or inheritance mechanism.

## Root integration

From the host root, run `repo-seed init --dry-run --no-agent-entry` to preview the instructions for the selected capabilities and the configured `content.dir`. Run `repo-seed init --no-agent-entry` to deliver missing resources and print the snippet for manual integration. Merge the snippet into root `AGENTS.md` and check that the Wiki overview and contract links open.

## Organization

`<content.dir>/OVERVIEW.md` explains the project and its users in one or two paragraphs, provides a big-picture Mermaid architecture diagram, and links each section and every knowledge page directly or through section navigation. Create a content subdirectory when the approved page list needs it. Its frontmatter holds `profile` and the `source_commit` completion marker. `<content.dir>/log.md` records completed generation and refresh runs.

| Directory contract | Responsibility |
|---|---|
| [Architecture](architecture/SCHEMA.md) | System boundaries, layers, subsystems and cross-cutting concerns |
| [Modules](modules/SCHEMA.md) | Package and module responsibilities, entry points and dependencies |
| [Flows](flows/SCHEMA.md) | Key end-to-end sequences and interactions |
| [Concepts](concepts/SCHEMA.md) | Atomic domain terms and core abstractions |
| [Guides](guides/SCHEMA.md) | Task-oriented how and where to change the code |

Each page type has a `frontmatter.yml` beside its reference contract that describes purpose and metadata. Directory contracts own additional content requirements and link their templates. To instantiate a template, copy it with native file tools, remove the entire `template:` identity block, retain document metadata and fill applicable sections. Empty template headings do not prove completeness.

## Audience and depth

Read profile choices from the user's request and record them as `profile: <audience>/<depth>` in OVERVIEW after successful completion. These choices guide writing; they are not engine configuration. Defaults are `internal/standard`.

| Audience | Prose and source references |
|---|---|
| `internal` | Dense technical prose; internal infrastructure may be described within the authorized scope. Use relative source links and symbol code spans |
| `public` | Polished prose; omit secrets, internal infrastructure and ticket/PR numbers. Use GitHub blob URLs when a suitable remote exists, otherwise relative links |

| Depth | Coverage |
|---|---|
| `tour` | OVERVIEW, 1–3 architecture pages and the top 1–3 flows; fold modules into architecture. Do not generate guides or per-flow failure-mode sections |
| `standard` | Add one page per package/module, a concepts glossary and useful common-task guides |
| `exhaustive` | Add sub-module pages, richer guides, denser diagrams and failure modes for every flow; keep separate module pages |

Only populate the chosen scope and depth. Follow the relevant directory contract for page content instead of repeating its requirements here.

## Source references and navigation

Read real source and existing `README`, `AGENTS.md`/`CLAUDE.md`, `ARCHITECTURE.md`, `CONTRIBUTING` and package READMEs before making claims. Summarize and link existing explanations; the Wiki adds navigation and synthesis without copying their facts into competing owners.

- Intra-wiki navigation uses standard relative Markdown links. Cross-link related pages and make every knowledge page reachable from OVERVIEW. The public OKF contract permits incomplete links; this Pack requires navigable authored pages.
- Internal code references pair a relative Markdown link with an inline symbol code span: for example, `[source file](relative/path/to/file.ts)` and `SymbolName`, replacing both with a verified path and symbol. Count relative hops from the page's directory and check the actual target. A local `#Lxx` suffix is not generally a navigable line anchor; the path and symbol identify the evidence.
- For public code references, inspect `git remote get-url origin` in the actual source repository and use a GitHub blob URL such as `https://github.com/<org>/<repo>/blob/<revision>/path/to/file.ts`. When no suitable remote exists, use relative links. Verify the remote and revision rather than inventing a GitHub URL.
- Every referenced source path and symbol must come from a file actually read. Inspect incoming and outgoing knowledge references with native search; there is no automatic backlink index, URL audit or write-time diagnostic service.

## Page review

Apply these checks to the pages in the current task, including an isolated page edit. Lint exit meanings and its knowledge/resource boundary are defined by the project public contract.

1. Check OVERVIEW reachability for every created or affected page, related-page links and module/concept cross-links. Add missing navigation from the hub or a relevant section. If a page is intentionally standalone, explain that choice while retaining an entry from OVERVIEW.
2. Verify source targets and factual claims against the files read. Validate Mermaid diagrams with an available renderer when possible; explicitly report when only source inspection was performed. Record the scope and limits of the link and source review.
3. Run `repo-seed lint --project <project>`, fix findings and rerun. A failed execution is unfinished validation. Ordinary page edits do not establish whole-Wiki freshness: do not advance its completion marker or add a generation/refresh completion log entry. Report the edited scope and checks in the current task instead.

## Completion and freshness

After a generation or refresh covers its authorized scope, complete these steps in order:

1. Perform the [page review](#page-review) for created or affected pages and their navigation.
2. Compare the actual source repository's current HEAD with the commit investigated and recheck any uncommitted source changes included in scope. If source changed during the run, inspect the additional changes and recheck affected pages before proceeding. `source_commit..HEAD` covers committed changes only; separately identify whether uncommitted changes were included and their limits.
3. Only after the work and checks succeed, set OVERVIEW's `profile` and `source_commit` to the profile used and actual source commit investigated; then prepend the [run log](#run-log). Never advance the marker for partial work or invent a commit when Git or a baseline is unavailable.
4. Lint the final files. If final checks fail, correct the work or restore the previous `profile` and `source_commit`, and remove only the new, unsuccessful completion log entry. Preserve all completed page work and previous log entries.
5. Review the Git diff, save according to host rules and provide a link to the actual OVERVIEW file with the validation limits. Do not claim a service preview URL.

## Run log

Prepend one truthful dated entry per completed generation or refresh to `<content.dir>/log.md`, newest first. The audit trail is append-only in the sense that every old entry remains verbatim. Link touched pages using actual paths relative to the log; record coverage and whether uncommitted source changes were included.

```markdown
## YYYY-MM-DD: <generate | refresh>

- Profile: <audience>/<depth>
- source_commit: <short-sha> (was <prev-sha> on refresh)
- Coverage: <sections / packages written or updated; uncommitted-change scope>
- Pages: <relative Markdown links to actual touched pages>
```
