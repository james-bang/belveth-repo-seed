# Codebase Wiki — Generate + Refresh

Build a navigable, diagram-rich, source-grounded Markdown Wiki from real source code. Ordinary files and Git hold the result; native file tools read and write it.

Read project `.belveth/config.yml`. Its `content.dir` is the Wiki root, normally `wiki/`. All `wiki/` paths below mean that configured root; do not append a second `wiki/`.

**Tools.** Use native file tools for both code and Wiki Markdown. Read folder `.belveth/frontmatter.yml` and templates before writing, and run `bv lint --project <project>` after edits. Lint checks format and metadata; check navigation, link targets and source claims separately.

**Runtime.** No MCP or project server is required. If files, Git or the CLI are unavailable, report the actual missing prerequisite and preserve completed work.

**Prerequisite.** Run `bv seed --pack codebase-wiki` in the target project if needed. Confirm the configured content root contains the five folders, `.belveth/` descriptions/templates, OVERVIEW and log before generating.

---

## The two knobs

Read these from the user's natural-language request (e.g. "build the wiki, public and exhaustive"). They are NOT engine config — they tune what you produce. Record the chosen profile in `wiki/OVERVIEW.md` frontmatter (`profile: <audience>/<depth>`) so refreshes stay consistent.

| Knob | Values | Effect |
|---|---|---|
| `audience` | `internal` (default) or `public` | `internal`: dense; may cite internal infra; reference source via **relative links + symbol code-spans**. `public`: polished prose; **omit secrets, internal infra, ticket/PR numbers**; reference source via **GitHub blob URLs** (only if a remote exists — else fall back to relative). |
| `depth` | `tour`, `standard` (default), or `exhaustive` | `tour`: OVERVIEW + architecture + top flows only (fold modules into architecture). `standard`: + one page per package/module + concepts. `exhaustive`: + sub-module pages, `guides/`, per-flow failure modes, denser diagrams. |

Default when the user says nothing: `internal` / `standard`.

---

## Source-reference convention (how wiki pages point at code)

- **Intra-wiki navigation** → standard relative Markdown links, e.g. `[Auth flow](../flows/auth.md)`. Link related pages; inspect incoming and outgoing references with native search.
- **Code references, `internal`** → a relative Markdown link plus an inline symbol code-span. Count `../` hops from the page directory and verify the source target. A local `#Lxx` suffix is not generally a navigable line anchor; the symbol and source path identify the evidence.
- **Code references, `public`** → GitHub blob URLs (`https://github.com/<org>/<repo>/blob/<branch>/path/to/file.ts`) so a reader without the repo can follow them. Detect the remote with `git remote get-url origin`; if there is none, fall back to relative links.

Never invent paths — every source reference must point at a file you actually read.

---

## Mode detection — generate vs. refresh

Read `<content.dir>/OVERVIEW.md` with native tools and inspect its frontmatter:

- **`source_commit` is empty / OVERVIEW is the seeded stub** → **GENERATE** (Phases 0-7 below).
- **`source_commit` is stamped with a commit** → **REFRESH** (jump to the *Refresh mode* section). Reuse the recorded `profile` unless the user explicitly changes a knob.

---

## GENERATE — phased, STOP-gated

Work the phases in order and respect scope/page-list confirmations already supplied in the current task. When either is missing, stop and obtain it before dependent writes. Create pages from the installed templates using native files, removing the `template:` identity block and retaining document metadata.

### Phase 0 — Resolve profile + scope (STOP gate 0)

1. Resolve `audience` + `depth` from the request (default `internal/standard`).
2. Propose the **coverage set** (which packages/dirs the wiki will document) and **exclusions** (vendored deps, build output, generated code, fixtures — `node_modules/`, `dist/`, `build/`, `vendor/`, `third_party/`, `coverage/`, lockfiles).
3. Present profile + coverage + exclusions and wait for confirmation unless explicitly supplied or authorized for this task.

### Phase 1 — Survey (no writes) (STOP gate 1)

Read, don't write. Use native tools:

1. **Detect the stack** — languages, build system, package manager, workspace/monorepo layout, entry points. (`Glob` for manifests: `package.json`, `Cargo.toml`, `go.mod`, `pyproject.toml`, `*.csproj`; read them.)
2. **Bootstrap from existing docs** — READ `README`, `AGENTS.md`/`CLAUDE.md`, `ARCHITECTURE.md`, `CONTRIBUTING`, per-package READMEs. **Summarize and link to them; do NOT duplicate.** They are your highest-signal starting point.
3. **Map the modules** — list packages/top-level source dirs; note each one's rough purpose and entry points.
4. Produce an **inventory + a proposed page list scaled to `depth`**:
   - `tour` → OVERVIEW + 1-3 architecture pages + top 1-3 flows.
   - `standard` → + one module page per package + a concepts glossary.
   - `exhaustive` → + sub-module pages, `guides/`, per-flow failure modes.
5. Present the page list and wait for confirmation unless the task already supplies or authorizes it.

### Phase 2 — Overview hub

Author `wiki/OVERVIEW.md` (edit the seeded stub in place):

1. **What this is** — 1-2 paragraphs: what the project does, who it's for.
2. **Architecture at a glance** — a big-picture `mermaid` diagram. Example:
   ```mermaid
   flowchart TD
     CLI[bv seed and lint] --> Disk[(Markdown files)]
     Agent[Agent native tools] --> Disk
     Git[Git history] --> Disk
   ```
   Validate diagrams with an available renderer when possible; report when only source inspection was performed. Lint does not validate Mermaid syntax.
3. **Navigation** — a map that links **every section and every page you will create**, as standard relative Markdown links. OVERVIEW is the hub; everything must be reachable from it.
4. Record the chosen profile and the actual source commit under investigation. Keep `source_commit` as a completion marker: write it only after Phase 7 succeeds, not while pages remain incomplete.

### Phase 3 — Architecture pages

One page per architectural area (boundaries, layers, subsystems, cross-cutting concerns). Each: a system-context or component `mermaid` diagram, the key components (with source references per the convention), and the design decisions behind them. Cross-link the modules and flows each area touches. (At `depth: tour`, modules fold into these pages.)

### Phase 4 — Module pages

One page per package/module (skip at `tour`; scale sub-module depth by knob). Use the `module-page` template: purpose, responsibilities, public API / entry points, **key files** (linked per the convention), dependencies, and the flows it participates in. Cross-link concepts and flows.

### Phase 5 — Flows

Key end-to-end sequences (request lifecycle, build/deploy, a core interaction) as `mermaid` sequence or flow diagrams + narrative. At `exhaustive`, add a **Failure modes** section per flow. Link every module and concept the flow crosses.

### Phase 6 — Concepts / glossary

Atomic pages for domain terms and core abstractions (one term each): definition, why it matters, where it lives in the code. Keep them small and densely cross-linked so each concept becomes a hub for everywhere it appears. Link concepts from the architecture/module/flow pages that use them.

### Phase 7 — Navigation, lint and completion

1. Confirm OVERVIEW links every created page. Inspect page references with native search; link unreferenced pages from the hub or a relevant section, or justify an intentionally standalone page.
2. Verify source-file targets and source claims from files actually read. Check module/concept cross-links. There is no service backlink index or automatic URL audit; report the scope and limits of this review.
3. Run `bv lint --project <project>`, fix findings and rerun. Exit code 2 means execution did not complete, even if some pages have no diagnostics.
4. After these checks succeed, stamp the investigated source commit and profile, prepend the generation log entry, and lint the final files. If final checks fail, correct the work or restore the previous completion marker.
5. Review Git diff, save according to host rules, and link the actual OVERVIEW file. Do not claim a service preview URL.

---

## REFRESH mode (after code changes)

Incremental by default — don't re-read the whole repo.

1. Read `source_commit` + `profile` from `wiki/OVERVIEW.md` frontmatter. Reuse the profile unless the user changed a knob.
2. In the actual source repository, run `git diff --stat <source_commit>..HEAD` and inspect changed paths. This excludes uncommitted changes: explicitly record whether they are in scope. If Git or the baseline is unavailable, use a full investigation and record why; never invent a commit.
3. **Map changed code → affected pages.** For each changed package/area, update its module/architecture/flow pages (read the changed source first). Update OVERVIEW only if the structure changed (new package, removed subsystem, new top-level flow).
4. **Full-regen fallback.** If the diff is large or structural (many packages, a restructure), or git is unavailable / `source_commit` is missing, fall back to a full GENERATE pass rather than a partial patch.
5. Run the Phase 7 checks on the changed pages and navigation. Only after success, set `source_commit` to the investigated source HEAD; recheck if it changed during the run.
6. Prepend a truthful refresh entry and rerun lint on the final files.

---

## Log discipline

`wiki/log.md` is append-only: prepend one dated entry per completed generation or refresh, newest first, and preserve old entries verbatim. Link touched pages. Entry shape:

```markdown
## YYYY-MM-DD: <generate | refresh>

- Profile: <audience>/<depth>
- source_commit: <short-sha> (was <prev-sha> on refresh)
- Coverage: <which sections/packages were written or updated>
- Pages: [Overview](./OVERVIEW.md), [Server](./modules/server.md), ...
```

---

## STOP rules / anti-patterns (load-bearing)

- **Use native file tools and explicit lint.** Read directory descriptions and templates; do not assume write-time diagnostics, service history or a link index.
- **Summarize existing docs, don't duplicate them** — link to `README`/`ARCHITECTURE.md`; the wiki adds navigation and synthesis, not a copy.
- **Every source reference points at a file you actually read** — no invented paths or symbols.
- **Respect the profile** — at `audience: public`, never write secrets, internal infra, or ticket/PR numbers; reference code via GitHub URLs (or relative if no remote).
- **OVERVIEW is the hub** — every page must be reachable from it. Don't leave orphans (Phase 7 catches them).
- **Don't scaffold folders by hand** — the `codebase-wiki` pack already created `wiki/` with templates; if it's missing, seed first.
- **Scale to `depth`** — don't write `guides/` or per-flow failure modes at `tour`; don't fold modules into architecture at `exhaustive`.
- **Refresh is incremental** — diff `source_commit..HEAD` and touch only affected pages; full-regen only on large/structural diffs or when git is unavailable.

---

## Exit conditions

- **Pack not seeded** — `wiki/` layout missing → tell the user to run `bv seed --pack codebase-wiki`, then start over. Exit.
- **Files or required tools unavailable** → report the missing prerequisite, preserve completed pages and do not advance the freshness anchor.
- **User aborts at a STOP gate** → exit cleanly, leaving any already-written pages in place.
- **Empty / unreadable repo** (no source detected in Phase 1) → tell the user there's nothing to document yet. Exit.
