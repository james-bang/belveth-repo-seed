# Repo Seed guide

English | [中文](GUIDE.zh.md)

## Summary

Find setup details, configuration, commands and development instructions. Start with the [quick start](README.md#adopt-modules).

## Table of Contents

- [Installation details](#install-details)
- [Reproduce the example](#reproduce)
- [Adopt more capabilities](#capabilities)
- [Configuration](#configure-checks)
- [Specialized operations](#specialized-operations)
- [Results and validation](#validation)
- [Develop the source checkout](#start)
- [Source and license](#source-and-limits)

<a id="install-details"></a>

## Installation details

If your project already uses Repo Seed, review its [configuration](#configure-checks). You can start with the documents you have and [add Wiki, Notes or bilingual maintenance](#add-capabilities) later.

To start with an Agent, give it this instruction.

> Preview the changes Repo Seed would make. Show me the `AGENTS.md` diff and wait for my approval before applying it.

Keep task methods, factual owners and actual check commands in root AGENTS.md.

Init reports selected checks, resource counts and the root instruction action. Dry-run shows the root diff without writing. Init creates AGENTS.md or appends a bounded entry while preserving its original bytes. Matching entries remain unchanged; different or ambiguous entries require review. Confirm that your Agent actually reads the instructions.

The generated entry contains the following paragraphs. Review them within the host policies; use init --no-agent-entry when another process owns root integration and merge these paragraphs manually:

```markdown
Follow [documentation rules](.agents/references/documentation-standard.md) when editing project documentation. Use the installed `seed-maintain-docs` skill for document maintenance.

Run `npx --no-install repo-seed lint` after documentation changes.
```

A successful check reports `passed`; findings name the project-relative file and problem. Fix the reported content, then repeat the command. Existing Markdown may need link or paragraph corrections to meet the adopted rules. Ask the Agent to inspect the changed source and maintain affected documents using `seed-maintain-docs`; CLI checks do not establish factual accuracy. Review the adopted files before committing them, and exclude `node_modules/` from the host's version control.

<a id="reproduce"></a>

## Reproduce the example

In a new empty directory, run only the [package installation command](README.md#adopt-modules). Then use a POSIX shell to create the example files and preview the changes.

```sh
mkdir -p docs
printf '# Agent instructions\n\nKeep the project setup guide in docs/setup.md.\n' > AGENTS.md
printf '# Example project\n\nSee the [setup guide](docs/install.md).\n' > README.md
printf '# Setup guide\n\nRun the project from its root directory.\n' > docs/setup.md
npx --no repo-seed init --dry-run
```

Review the preview, then initialize the example and run lint. The link finding exits `1`.

```sh
npx --no repo-seed init
npx --no repo-seed lint
```

Change the link in `README.md` from `docs/install.md` to `docs/setup.md`. Run the check again. It reports `passed` and exits `0`.

```sh
npx --no repo-seed lint
```

```text
Root instructions: appended (AGENTS.md)
README.md:3:1 md-links/target: docs/install.md: target does not exist
passed: 25 files checked
```

<a id="capabilities"></a>

## Adopt more capabilities

### Choose document scope

The default docs scope is suitable for first adoption. To customize it, review and edit the generated configuration. A manual configuration can use the following selection; retain unrelated existing fields.

```yaml
checks: [docs]
docs:
  include: ["README*.md", "AGENTS.md", "docs/**/*.md", ".agents/skills/**/*.md", ".agents/references/**/*.md", ".agents/notes/**/*.md"]
  ignore: [".agents/notes/archived/**"]
  budgets:
    AGENTS.md: 1950
    .agents/references/documentation-standard.md: 1320
```

<a id="add-capabilities"></a>

### Add Wiki, Notes and bilingual maintenance

Run `repo-seed init --help` to see the capabilities in this installation. The Wiki and Notes commands and package locations below apply to releases that contain the corresponding module.

For a new host adopting the complete combination, ensure a trusted Git commit exists before checking Notes. In a new Git repository, establish an initial baseline before adopting resources; an existing project can use its existing trusted history. `git init` alone does not create `HEAD`.

With no Repo Seed configuration, `npx --no-install repo-seed init --pack codebase-wiki` selects docs and wiki. Select the full combination explicitly with `npx --no-install repo-seed init --checks docs,wiki,notes,i18n --pack codebase-wiki`. Use `--checks docs,notes` for monolingual Notes, `--checks docs,i18n` for bilingual maintenance, or `--checks wiki --pack codebase-wiki` for Wiki only. To extend an existing selection, review and merge the [configuration](#configure-checks), preview with `init --dry-run`, then init the missing resources. Existing files and configuration remain unchanged.

Init adapts the selected Wiki entrance to content.dir and adds selected capability instructions to root AGENTS.md. The entrance guide (`modules/wiki/assets/pack/.belveth/entrance-snippet.md`), delivered at `<content.dir>/.belveth/entrance-snippet.md`, supports review and manual opt-out. The CLI does not generate Wiki content.

The default bilingual scope includes README files and `docs/`; add active Notes paths explicitly when they need bilingual maintenance. Preserve the host's language policy: deliberately leave unadopted monolingual documents outside the new scope, or translate, review and confirm named pairs. Changing scope does not discard existing confirmation or frozen-history obligations. Run `npx --no-install repo-seed lint` and, when adopting translation prompts, `npx --no-install repo-seed i18n check-prompt` before committing the adopted resources.

### Installation behavior

Repo Seed is a BelVeth product, installed as `@belveth/repo-seed` and invoked with `repo-seed`. Initialization creates missing resources and preserves existing configuration, instructions, content and Git history. Init only appends first root instructions; it preserves existing blocks and requires review of differences. Use --no-agent-entry for resource-only delivery. Custom resource files and their links remain host-owned.

Shared documentation methods are delivered under .agents/references and .agents/skills. Notes references and its archive Skill are copied only when Notes is selected; i18n references and its manual Skill only when i18n is selected. New host materials contain capability-specific instructions and links only when that capability is selected. When selection changes, review and refresh adopted copies explicitly; init preserves existing files. Use resources diff below to review projected copies from the current package. Bilingual content scope is selected separately. Agents and tools use the exact terminology/template paths selected by i18n.terminology and i18n.prompt, or the delivered defaults when omitted. Explicit files replace defaults without fallback. See [i18n configuration](#i18n-tools).

A separate tools-directory installation can execute the CLI with `--project`, but delivered source links address host node_modules/@belveth/repo-seed. Adapt those links and check them explicitly, or use host-local installation for the quick start. Installation, init and lint do not register Git drivers; use the [merge-driver procedure](foundation/src/i18n/merge-setup.md) when needed.

Before upgrading a host installed from the former layout, commit its adopted copies and lockfile. Search active host files with `git grep -n -F node_modules/@belveth/repo-seed/` to locate references, skip frozen records, edit only active copies, and inspect `git config --show-origin --get merge.dsh-translation-pairing.driver`. In the same upgrade change, update those package paths from `repo-seed/src/foundation/` to `repo-seed/foundation/src/`, including an explicitly registered driver. Open the new targets after installation, review both languages of affected copies, confirm pairs selected by the host i18n scope. For out-of-scope package copies, use `resources diff` to review the projected content and its matching consistency record, and run the selected checks. Restore the recorded package and host edits together if validation fails.

Host Wiki contracts live under `<content.dir>/.belveth/`. For custom links into package sources, replace the former `assets/wiki/` or `foundation/assets/wiki/` prefix with `modules/wiki/assets/pack/`. Map `src/modules/wiki/module.ts` to `modules/wiki/module.ts` and other implementation files from that directory to `modules/wiki/src/`.

Host Notes retain their record tree, references and archive Skill. In active copies, map installed `src/modules/notes/module.ts` to `modules/notes/module.ts` and other files in that directory to `modules/notes/src/`. Move package links for Notes-specific references and its Skill from `assets/` or `foundation/assets/` to the same relative location under `modules/notes/assets/`.

### Upgrade adopted Skills

Both columns name directories under the host’s `.agents/skills/`. The right column gives the current invocation and discovery name.

| Previous | Current |
|---|---|
| `agent-experience` | `seed-design-agent-tools` |
| `dsh-doc` | `seed-maintain-docs` |
| `dsh-prose-standard` | `seed-write-prose` |
| `dsh-trim-cot-leakage` | `seed-trim-reasoning` |
| `dsh-code-review` | `seed-review-code` |
| `dsh-pre-push-checks` | `seed-verify-push` |
| `dsh-find-simplifications` | `seed-find-simplifications` |
| `dsh-translate-docs` | `seed-translate-docs` |
| `dsh-archive-agent-notes` | `seed-notes-archive` |

1. Before upgrading, commit or save the adopted directories, lockfile and root instructions. Record customizations with the old package’s `repo-seed resources diff`. Migrate the entries selected by the host.
2. Install the new package. Inspect existing destinations and reconcile any independent contents. Otherwise move each complete directory with `git mv .agents/skills/<previous> .agents/skills/<current>`. Inspect `repo-seed resources diff .agents/skills/<current>/SKILL.md` and merge the current name, rules and calls with host edits. To obtain projected bytes for comparison, run init in a temporary directory with the same configuration.
3. Search active host instructions, Skill calls, scripts and references for old names. Review the root snippet from `repo-seed init --dry-run` and update old instructions within the managed block, preserving host policy outside it. Preserve frozen records byte for byte. If a frozen entrance cites old names, route maintainers through the active parent Notes instructions to the current Skill and `repo-seed notes seal --base <commit>`.
4. Repeat initialization and comparison. Check one active directory per selected Skill and `allow_implicit_invocation: false` for the translation Skill. Run host checks and review remaining differences. Restore the prior package and the migrated files together if validation fails.

<a id="root-instructions"></a>

### Root instructions and retry

Init recognizes one exact marked entry or one complete matching manual snippet. Code examples do not count. Known routes from unselected capabilities and old Wiki locations require review, as do modified or duplicate entries. Root comparisons belong to init --dry-run; resources diff excludes root instructions. A root that is actively paired or retains AGENTS.zh.md / AGENTS.i18n.yaml cannot be changed automatically. Opt out explicitly and maintain the complete pair; init does not translate or confirm it.

Run apply in an exclusive editing window. A project-local .repo-seed-agent-entry.lock serializes cooperating init processes, with input rechecks before writes. It does not lock arbitrary editors. Root publication preserves original bytes and permissions and leaves a complete old or new file; this does not promise whole-operation rollback or power-loss durability.

On failure, exit 2 retains actual resource entries and agentEntry.written. Resources may already exist; an interrupted resource write may contain incomplete bytes. Inspect the named failure first. If configuration is incomplete, restore the intended selection and host settings before using resources diff. Review and repair only verified incomplete output from the failed operation, retaining customization. If operation files remain, confirm no init is running before removing identified abandoned locks or temporary files; preview and retry. Do not infer completion from the mere presence of a resource. --no-agent-entry skips root inspection and retains manual guidance; all resource validation still applies.

<a id="upgrade-copies"></a>

### Review and upgrade adopted copies

Install the intended package version through the host's package manager, then review the current projection:

```sh
npx --no-install repo-seed resources diff
npx --no-install repo-seed resources diff .agents/skills/seed-maintain-docs/SKILL.md
```

The summary lists missing and different resources; --json includes every status with source and target paths. A named static resource shows a unified host-to-package diff. The diff includes host customizations; select individual changes to preserve them. Comparison is read-only and exits 0 even when bytes differ; invalid paths, configuration or reads exit 2 and retain completed results.

For a missing resource, preview init and create the missing files. For a different resource, merge reviewed changes into the host copy while retaining customization. Review bilingual documents and their sidecars together, following the selected pairing rules. Run host checks and review Git changes before committing. Repeat resources diff to verify the result; intentional customization can remain different.

When extending capabilities, first review and edit checks and the required configuration sections, then compare resources before init. For example, enabling i18n changes the expected seed-maintain-docs guidance while adding missing bilingual references. Init creates missing resources and preserves the old seed-maintain-docs copy, so merge its reviewed differences explicitly.

The comparison covers selected shared methods and Wiki .belveth resources, including OKF. It excludes host configuration, root/Notes instructions, Wiki content, actual Notes, archives and Git data. Default terminology and prompt files remain comparable; alternative custom inputs are only identified by their configured paths. A difference can come from host edits, package changes or capability projection changes. The current package cannot identify old removed or renamed files or explain their ownership; use actual adoption history and inbound references for those decisions. This command does not merge, overwrite or delete files.

### Maintain packaged resources

The [resource overview](foundation/assets/README.md) describes resource ownership by purpose, host destinations and maintenance checks.

The framework contract is maintained in [foundation/assets/references/okf.md](foundation/assets/references/okf.md). The built-in Pack is an ordinary tree at `modules/wiki/assets/pack/`, starting at its `modules/wiki/assets/pack/.belveth/SCHEMA.md`. Edit its linked procedures and directory contracts, short descriptions under `.belveth/frontmatter.yml`, and starter templates under `.belveth/templates/`. Pack-relative paths map to `content.dir`; init copies exact bytes, including hidden resources, without a content registry or template engine. Repackage the CLI to distribute edits; existing project files remain unchanged when init runs again.

<a id="configure-checks"></a>

## Configuration

```yaml
checks: [wiki]
content:
  dir: wiki
pack: codebase-wiki
schemas:
  - appliesTo: "modules/**"
    file: ".agents/config/schemas/module.schema.json"
```

Save this as `.agents/repo-seed-config.yml`. Omit `schemas` when no domain constraint is needed. Patterns match content-relative paths without extensions; Schema files are project-relative. Multiple matching schemas apply together. Schema references within one file work; network and cross-file references are not loaded.

The default project is the invocation directory; ancestor configuration is used only for diagnostics. Other paths are project-relative. `content.dir` must resolve to a non-root subdirectory inside the project, outside tool resources. A value resolving to the project root, including `.` or `docs/..`, fails with exit 2. First init defaults to docs; `--checks` selects a comma-separated set of docs, wiki, notes and i18n. A new Wiki selection requires `--pack codebase-wiki`. Existing selections remain configuration-owned; conflicting flags fail before writes. Lint requires configuration and accepts an optional project-relative file or directory. Only declared checks run; unknown checks, an empty selection or missing required configuration fail. Local pairing checks expand the whole pair; archive integrity remains global. Unselected Wiki checks require neither content nor pack.

When the invocation directory has no configuration but an ancestor does, init and missing-config diagnostics identify the existing project. Use the shown --project command or return to that directory. An explicit --project target permits an intentional independent nested project.

The Wiki check applies OKF, matching project schemas and Markdown format rules. Project `.gitignore` files and root `.belvethignore` govern both scans and explicit targets. Hidden contracts, procedures, descriptions and templates are tool resources, excluded from knowledge lint. Hidden directories, `node_modules`, symlinks and Skill directories are excluded; explicit symlinks are rejected. MDX is reported as an OKF finding. Empty scope is execution failure.

The nearest native Markdownlint data file governs a document. JSON, JSONC, YAML and `.markdownlintrc` are supported, including project-local `extends`. JavaScript configs are rejected. The default format rules match upstream, with line length disabled; a native configuration can override them.

<a id="configuration-layout"></a>

### Shared runtime configuration

The single [.agents/repo-seed-config.yml template](foundation/assets/repo-seed-config.yml) owns defaults. `checks` selects aggregate execution; `docs.include` and `docs.ignore` select Markdown, `docs.budgets` sets word ceilings, and `i18n` owns pairing scope and optional terminology. Add only the sections used by selected capabilities; a selected consumer reports missing required settings. Omitting checks selects Wiki. Existing complete configuration is preserved byte-for-byte by init. A fresh Wiki init composes the template with its Wiki settings once.

The shared file belongs to foundation. Exiting or readopting i18n changes only its section and check selection, preserving docs and other host settings. Pairing sidecars, snapshot refs, actual Notes and archive manifests remain separate data.

Root AGENTS.md owns task methods, fact sources and actual check commands. Adopted documentation and Skills must point to the selected resources. Initialization preserves resource copies and appends only a first root instruction entry; existing entries require review when different. These settings are interpreted by Repo Seed, not a universal Agent configuration standard.

Run `repo-seed init --dry-run` to review resource writes, then run `repo-seed lint`. With i18n selected, check the named pairs using `repo-seed i18n check <pair>`. The staged form `repo-seed i18n check --cached <pair>` reads configuration and pairs from the index; ordinary clones recover committed confirmation text through Git history. Git driver registration is explicit and follows the [merge-driver procedure](foundation/src/i18n/merge-setup.md). Wiki-only initialization delivers its configuration, shared contract and Pack without Skills, Notes or shared documentation rules.

<a id="specialized-operations"></a>

## Specialized operations

| Command | Scope and writes |
|---|---|
| `repo-seed change-scope --base <ref> [--head <ref>]` | Read-only JSON of commit OIDs, the unique merge base and four path lists. Dirty layers belong to the selected checkout. Ambiguous refs, multiple merge bases and invalid UTF-8 paths fail. |
| `repo-seed i18n check [pairs...]` | Read-only; `--cached` requires paths and reads staged bytes; `--list` is full-corpus only and does not fail for drift |
| `repo-seed i18n confirm <pairs...>` or `--all` | After review, writes confirmation records and necessary Git snapshots; does not translate or establish meaning |
| `repo-seed i18n brief [pairs...]` | Reports bidirectional changes and recovered baselines; `--apply` only splices eligible code fences without confirming pairs |
| `repo-seed i18n merge` | Git four-argument protocol; `--probe` checks runtime, `--resolve` only resolves demonstrably safe index records |
| `repo-seed i18n check-prompt` | Checks host templates and packaged fixtures; `--snapshot` outputs a rendered request and recorded response without calling a model |
| `repo-seed notes seal --base <commit>` | Explicit trusted pre-change baseline; protects old seals and only appends prepared new records |
| `repo-seed docs budgets --list` | Read-only budget report without failing for excess |

Use `repo-seed lint` for daily checks; hosts adopting translation prompts additionally run `repo-seed i18n check-prompt`. Archive checks accept `repo-seed lint --base <commit>` or compatible `DSH_ARCHIVE_BASE_REF`, with the command line taking precedence; CI requires a trusted baseline. Git-dependent operations require `--project` to name the worktree root. Withdrawing checks still follows Notes/i18n exit rules and does not permit deleting history.

<a id="document-checks"></a>

### Document checks

Hosts can enroll existing migration pages with `docs.upgradeGuides`, a list of exact English Markdown paths in the docs scope. Each page declares only `kind: upgrade-guide` and a nonempty description. One title precedes Change and Migration H2 sections (变更 and 迁移 on an in-scope Chinese sibling). The entire English file, including metadata and headings, is limited to 500 whitespace-delimited words. Hosts choose the directory and the affected releases.

Hosts may set `docs.packageReadmes` to a mapping such as `{packages/parser/README.md: package-library}`. Use exact English README paths in the docs scope. Choose package-group, package-reference, package-library or package-bundle from the actual consumption model. Lint checks the declared kind and nonempty description in both in-scope languages. Each English page needs exactly one Summary of at most 100 whitespace-delimited words. Leaf packages also require Table of Contents and Dev Note; their Chinese headings are 概述, 目录 and 开发备注.

The docs check reads repository-relative globs from docs.include and docs.ignore; both lists are required and include must be nonempty. Ignored documents remain valid inbound-link targets, including their anchors. Relative targets and Markdown anchors must exist; external URLs are not fetched. Paragraph checks reject prose split across physical lines, preserving tables and code fences. docs.budgets checks only its listed files; missing files, invalid ceilings and exceeded budgets fail.

The same docs selection checks direct .agents/skills directories containing agents/openai.yaml against sibling SKILL.md frontmatter. disable-model-invocation and policy.allow_implicit_invocation must agree on manual-only behavior; a manual-only Skill cannot set user-invocable to false. Skills without agents/openai.yaml are outside this metadata check. It reports mismatches without rewriting files and does not establish Skill quality or actual invocation support. Skills is not a separate check name. Unselected capability guidance is omitted from newly delivered materials; retained Skill links receive no missing-target exemption.

<a id="i18n-tools"></a>

### Bilingual inputs and review

The [pairing rules](foundation/assets/references/i18n/maintenance.md) own review and recovery. i18n.include matches English anchor paths and selects all three pair artifacts. ignore permits existing triplets outside active maintenance; excluded forbids the translation and sidecar. Selected terminology and prompt paths are project-relative, defaulting to .agents/references/i18n/terminology.md and .agents/references/i18n/translation-prompt.md. Explicit files replace defaults without fallback. Read-only inputs may traverse symlinks only inside the project; missing, unreadable, external, dangling and cyclic inputs fail. Configuration loading and resource writes reject symlinks.

Either language may lead an edit. Check the pair, review and update its counterpart, then confirm both documents and their sidecar together. Confirmation stores exact reviewed text in Git objects and snapshot refs; missing historical objects are errors. An explicit brief requires an out-of-sync, complete, in-scope pair; discovery also rejects malformed or incomplete records. Briefing reads terminology and confirmed text without reading the prompt or translating prose. Its optional --apply writes only eligible code-fence-only changes; review and confirmation remain separate.

Prompt checks read both selected inputs and can validate defaults without configuration; supplied invalid configuration fails. They validate rendering, response sections and packaged examples without calling a model. [Merge setup](foundation/src/i18n/merge-setup.md) owns explicit Git registration, recovery and undo. Pairing diagnostics identify the affected source, translation or sidecar; locale-link findings retain the original line, and pair-wide comparisons use line 1. List mode emits no findings; cached mode preserves files and the index. Structural checks do not establish faithful translation.

<a id="notes-archives"></a>

### Notes and archive baselines

The `modules/notes/assets/references/notes/README.md` own lifecycle and semantic review. Notes checks validate lifecycle/class paths, primary records with opaque same-stem attachments, and primary headers/sections; i18n independently validates selected pairs. Findings identify project-relative files and original physical lines, excluding fenced examples from section checks. Archives preserve a primary record and all its attachments as one sealed group. Missing classes need no placeholder directories; checks validate files in every present class and never repair records. Follow the `modules/notes/assets/skills/seed-notes-archive/SKILL.md` before sealing.

Archive verification selects --base before DSH_ARCHIVE_BASE_REF and defaults to committed HEAD only for local read-only checks. CI and sealing require an explicit trusted pre-change commit. Empty, zero and unreadable baselines fail; a valid commit without a manifest is the empty initial baseline. To detect content and manifest tampering already committed into HEAD, use an earlier trusted baseline. Adoption preserves existing archive and manifest bytes; only a new host starts with an empty manifest. Sealing validates every existing seal before appending new hashes and never overwrites a changed seal.

Frozen paths use historical ignore, retaining inbound-link and seal checks while excluding outgoing links, formatting and translation maintenance. Ordinary pairing confirmation excludes archives. Before sealing a new group, the CLI selects i18n using the original implemented-record path, validates the selected pair and related Note metadata, then writes seals; destination ignores do not bypass preparation. Existing frozen pairs are never revalidated, and sealed groups cannot gain attachments. Withdrawing i18n may retain inactive attachments without a synchronization promise; reentry checks drift before review and confirmation. Package maintainers run pnpm run test:acceptance:notes for independent installation, lifecycle, forgery and clone checks; hosts use their bound checks. Successful checks do not establish semantic quality or untested platform behavior.

<a id="validation"></a>

## Results and validation

Deep source paths are internal implementation details.

The package includes runtime source, CLI resources and source notices. Repository tests, their cleanup helper and golden snapshots stay in the development checkout and are excluded from the package. The [translation-prompt examples](foundation/src/i18n/examples/translation-prompt) are inputs to the installed prompt checker and remain included. Run the development commands below from the source workspace.

Exit `0` means completed without findings; `1` means document findings; `2` means configuration or execution failure. Init does not use `1`. Lint is read-only. `--json` emits one object with status, findings, failures and actual execution coverage; diagnostic line/column numbers start at one. A partial run cannot pass.

Run `pnpm run lint` for type checks and `pnpm run test:tools` for rule and CLI tests; test builds the current source first. `pnpm run test:acceptance:package` packs and installs a real tarball in a temporary directory, then checks installed resource bytes and Markdown links, default and nested content roots, file protection, init and lint without workspace dependency links. These checks do not establish Agent reading behavior or factual quality; those require observed reading and maintenance exercises. It requires npm registry access or a populated npm cache; install failures remain failures. `pnpm pack --pack-destination <dir>` creates a distributable package.

`pnpm run test:all` runs the repository entry for build, documentation, type checks, tool regressions, workspace recovery, package installation, Notes, adoption and module-variant acceptance and writes logs plus JSON results under `.artifacts/`. Permission tests require non-root Linux; other environments explicitly skip those cases. The complete entry reports `passed`, `failed` or `uncovered` and exits 0, 1 or 2 respectively; a skipped permission case is not full acceptance.

<a id="start"></a>

## Develop the source checkout

Use Node.js 24 and the packageManager-pinned pnpm. Install and check from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm run test:docs
```

After building, invoke the source CLI with node dist/cli.js; installed hosts use repo-seed.

The source checkout owns current project architecture under docs/, actual decisions under .agents/notes/ and maintenance tools under scripts/maintenance/. These repository-only directories and root AGENTS.md are excluded from the published package. Root reference and Skill entries link to their owning assets; edit shared material at its physical source. Actual host configuration and frozen Notes retain their own paths.

<a id="maintain-documents"></a>

Maintainers can build an installation tarball with `pnpm pack --pack-destination /tmp/belveth-package` after installing workspace dependencies.

To test the tarball, install it from the root of a test host project:

```sh
npm install --save-dev /tmp/belveth-package/belveth-repo-seed-0.1.0.tgz
```

### Maintain this repository

Use foundation/assets/references/documentation-standard.md and foundation/assets/references/i18n/maintenance.md for source documentation. The root .agents/repo-seed-config.yml selects this project's actual checks and source scope; foundation/assets/repo-seed-config.yml is the host default template. Review both languages before confirming changed pairs. Frozen archive content and outbound links remain untouched.

<a id="checks-and-scope"></a>

### Source checks and scope

Run pnpm run lint for all source, test and maintenance types, pnpm run test:tools for Node and domain regressions, and pnpm run test:docs for project documents and delivered resources. The acceptance commands test workspace recovery, actual package installation, Notes and adoption; pnpm run test:all runs the complete set. CI supplies the trusted pre-change DSH_ARCHIVE_BASE_REF; preserve archive ancestors and pairing snapshot refs. Repository-only exit checks remain under scripts/maintenance/.

<a id="test-ownership"></a>

### Test ownership and reports

Tests, fixtures, permission helpers and golden output belong to the source checkout. Node discovers *.test.ts and Vitest discovers *.spec.ts under tests, foundation/tests and modules/*/tests. TypeScript checks source, tests and maintenance tools together. Tests follow foundation/module ownership; cross-domain command tests live in tests/cli and acceptance in tests/acceptance. Dependency checks enforce import direction, including files without imports. The i18n cleanup helper serves its test consumers, unlinks aliases before removing fixtures and has no standalone command.

The prompt snapshot test compares complete CLI request/response output against repository-only golden JSON. The eight packaged prompt examples are separate runtime inputs read by the installed checker; preserve their paths and bytes. Packaging acceptance compares installed source/resources and rejects pure test material. Workspace acceptance covers an independent checkout and ordinary-clone recovery.

Reports record start time, source commit, dirty state and exercised scope. Each fixed filename under .artifacts atomically replaces its previous complete report. Suite-owned temporary trees contain packages, materials and hosts; success removes them, while failure preserves them and reports the location, including preparation failures. Permission skips and missing test summaries remain uncovered cases.

<a id="acceptance-tests"></a>

### Independent adoption acceptance

pnpm run test:acceptance:adoption installs the real tarball in new and existing Python repositories, copies selected adapted resources without tool source or node_modules, creates host lockfiles and checks delivered bytes, unselected capabilities, host facts, business commands and Git history. The matrix covers public foundation, i18n, single-language/bilingual Notes, complete combinations and empty Notes. It requires Python 3, Git, Node, pnpm and available registry/store dependencies; it does not exercise retired document bundles.

Each combination keeps normal aggregate and preservation checks. Representative public/full hosts exercise link, wrapping, budget and disabled-checker controls; full hosts also exercise pairing drift. Notes/i18n branches retain their own scope and lifecycle checks. Controls modify and restore the installed bundle and require specific public diagnostics. Narrow Note-format cases remain unit tests. Lifecycle branches record retained bindings, file identities, trusted baselines and Git configuration, including rejection, replacement, retirement, withdrawal, readoption and recovery. Representative final states use ordinary clones and fresh locked installation; exited Python hosts run their own business checks.

The default runs every case. SEED_ADOPTION_CASES selects named focused cases, such as new-i18n,existing-i18n; a filtered report does not establish the full matrix. Results overwrite .artifacts/adoption-acceptance.json and retain stdout, stderr, expected/actual exits, lifecycle identities and before/after state. Expected failures are valid outcomes. Real-host exit prerequisites belong to scripts/maintenance/README.md. Scripted acceptance does not establish Agent reading, translation quality, arbitrary configuration merges, publication or remote CI; semantic review still judges continuing obligations.

<a id="source-and-limits"></a>

## Source and license

This package adapts Inkeep OpenKnowledge at `d167c0252601810781c408417c65b215ccee846f` under GPL-3.0-or-later. See [NOTICE](NOTICE) and [LICENSE](LICENSE). MIT-derived materials retain their original terms; consolidating the root does not relicense them. DSH-derived tools and resources retain their [complete original MIT licenses and attribution](NOTICE). There is no generic plugin API. The supported toolchain is Node.js 24 or later.
