---
description: "Develop BelVeth Repo Seed to adopt repository collaboration rules and maintain project knowledge."
---

# BelVeth Repo Seed

English | [中文](README.zh.md)

## Summary

Use `repo-seed` to initialize a Wiki, check documents, and maintain Notes and bilingual pairs. Requires Node.js 24 or newer. Tools perform deterministic checks and mechanical writes; people or Agents own authoring, translation review and archival judgment.

## Table of Contents

- [Start with existing documents](#adopt-modules)
- [Configuration](#configure-checks)
- [Specialized operations](#specialized-operations)
- [Results and validation](#validation)
- [Develop the source checkout](#start)
- [Source and license](#source-and-limits)

<a id="adopt-modules"></a>

## Start with existing documents

Install the tool in the host project so the delivered Skills and source links resolve together. The following path adds documentation checks without requiring a Wiki, bilingual business documents or Git history. It is for a host that has not adopted Repo Seed; preserve and review any existing configuration instead of replacing it.

In this source workspace, after installing its dependencies, build the local package:

```sh
mkdir -p /tmp/belveth-package
pnpm pack --pack-destination /tmp/belveth-package
```

In the host project root, install that package and create the configuration directory:

```sh
npm install --save-dev /tmp/belveth-package/belveth-repo-seed-0.1.0.tgz
mkdir -p .agents
```

Create `.agents/repo-seed-config.yml` with this selection:

```yaml
checks: [docs]
docs:
  include: ["README*.md", "AGENTS.md", "docs/**/*.md", ".agents/skills/**/*.md", ".agents/references/**/*.md", ".agents/notes/**/*.md"]
  ignore: [".agents/notes/archived/**"]
  budgets:
    AGENTS.md: 1950
    .agents/references/documentation-standard.md: 1320
```

Preview and create the missing rules and shared Skills:

```sh
npx --no-install repo-seed init --dry-run
npx --no-install repo-seed init
```

Keep task methods, factual owners and actual check commands in root AGENTS.md.

Merge the following paragraphs into host AGENTS.md, creating it when absent and retaining existing instructions. This is the explicit connection between installed methods and the Agent's work:

```markdown
Follow [documentation rules](.agents/references/documentation-standard.md) when editing project documentation. Use the installed `dsh-doc` skill for document maintenance.

Run `npx --no-install repo-seed lint` after documentation changes.
```

Then run the first check:

```sh
npx --no-install repo-seed lint
```

A successful check reports `passed`; findings name the project-relative file and problem. Fix the reported content, then repeat the command. Existing Markdown may need link or paragraph corrections to meet the adopted rules. Ask the Agent to inspect the changed source and maintain affected documents using `dsh-doc`; CLI checks do not establish factual accuracy. Review the adopted files before committing them, and exclude `node_modules/` from the host's version control.

### Add Wiki, Notes and bilingual maintenance

For a new host adopting the complete combination, ensure a trusted Git commit exists before checking Notes. In a new Git repository, establish an initial baseline before adopting resources; an existing project can use its existing trusted history. `git init` alone does not create `HEAD`.

With no Repo Seed configuration, `npx --no-install repo-seed init --pack codebase-wiki` selects `docs`, `wiki`, `notes` and `i18n`. To extend an existing selection, review and merge the [configuration](#configure-checks), preview with `init --dry-run`, then init the missing resources. Existing files and configuration remain unchanged.

Follow the selected Pack's [entrance snippet](assets/wiki/.belveth/entrance-snippet.md), delivered at `<content.dir>/.belveth/entrance-snippet.md`, to merge the Wiki and other selected rules into root AGENTS.md. The CLI does not merge root instructions or generate Wiki content.

The default bilingual scope includes README files and `docs/`. Preserve the host's language policy: deliberately leave unadopted monolingual documents outside the new scope, or translate, review and confirm named pairs. Changing scope does not discard existing confirmation or frozen-history obligations. Run `npx --no-install repo-seed lint` and, when adopting translation prompts, `npx --no-install repo-seed i18n check-prompt` before committing the adopted resources.

### Installation and migration boundaries

Repo Seed is a BelVeth product, distributed as `@belveth/repo-seed` with the `repo-seed` executable. Existing `@belveth/cli` hosts must update their dependency and source links, replace `bv seed` with `repo-seed init`, and replace other `bv` invocations with `repo-seed`. Update a registered Git driver through the [merge-driver procedure](src/foundation/i18n/merge-setup.md). Review and merge adopted instructions and Skills while preserving host customizations; init preserves existing files and does not repair their links. After the new command, source links and host checks work, remove the old dependency. Existing configuration, pairing records, Notes seals and Git history remain in place. The old executable and subcommand have no forwarding aliases.

Shared documentation rules are delivered to .agents/references/documentation-standard.md. Shared i18n rules, terminology and the template are delivered from assets/references/i18n to the host’s .agents/references/i18n, alongside shared Skills, regardless of its selected bilingual scope. Existing configuration without checks stays Wiki-only; repeated init preserves existing files and does not merge scope, terms or custom prompts.

When upgrading from the docs/AGENTS triplet, preserve existing host instructions, translations and pairing history. Run `repo-seed init --dry-run`, then `repo-seed init` to install missing references. Review the new standard alongside your old copy. Keep project-specific rules in docs/AGENTS.md and point root AGENTS.md, adopted Skills, Notes and other editable links to the shared standard. Transfer the applicable docs.budgets entry and review the i18n scope for both retained and moved pairs. Run `repo-seed lint` and check the selected pairs before retiring any superseded copies.

The package omits Reference, Guide, Testing and Postmortem bundles. Before upgrading a host that uses them, preserve its documents and any required package-backed contracts as host-owned files. Keep a local contract while retained content depends on it, or establish a host-owned replacement under the shared documentation rules. Update the host entry and editable inbound links, then run its documentation and business checks, including rejection and recovery paths. init preserves existing files and does not migrate those bindings.

A separate tools-directory installation can execute the CLI with `--project`, but delivered source links address host `node_modules/@belveth/repo-seed`. That layout requires explicit link adaptation and a host link check; use host-local installation for the complete quick start. Installation, init and lint do not register Git drivers or delete existing Skills.

Old `bv-legacy verify-*` checks are covered by aggregate `repo-seed lint`; pairing writes become `repo-seed i18n confirm`, briefs become `repo-seed i18n brief`, and archive writes become `repo-seed notes seal --base <commit>`. Sidecars, recovery history and archive formats remain. Existing hosts move their manifests through the [configuration procedure](#configuration-layout). Hosts with a registered Git driver update and verify it through the [merge-driver procedure](src/foundation/i18n/merge-setup.md); changing a script path alone does not establish completed migration.

Agents and tools select terminology through i18n.terminology and the template through optional i18n.prompt in the unified configuration; omitted paths keep the delivered defaults. Explicit files replace defaults without fallback. See [i18n configuration](src/foundation/i18n/README.md#internals) before changing existing inputs.

<a id="i18n-materials"></a>

### Migrate shared i18n materials

Hosts upgrading from docs/i18n delivery must review the old package’s exact materials before changing paths. The default input paths are .agents/references/i18n/terminology.md and .agents/references/i18n/translation-prompt.md; Agent readers, brief and check-prompt use the same configured files.

1. Preserve host edits and unknown files. Move the old README triplet to maintenance, translation-rules with both companions, and the three single-file references to .agents/references/i18n. Review and merge existing destinations instead of overwriting them.
2. Keep customized terminology/templates in place with explicit i18n.terminology/i18n.prompt, or move them to chosen host paths and update those fields. Missing selected files fail; no old-path or package fallback is used.
3. Update adopted Skill and root-entry links to the shared references, preserve manual-only translation flags, and retain the host’s chosen content scope. Add .agents/references/**/*.md to docs.include so shared links are checked; keep i18n.include at the host’s chosen content scope. Shared materials do not add host translation duties.
4. Run the host documentation aggregate, named-pair checks, a brief for an edited active pair, and i18n check-prompt. Confirm only reviewed pairs. Compare custom input effects; these commands do not call a model or prove translation fidelity.
5. Remove only exact old delivery files with accounted-for consumers. Preserve other docs/i18n content, business documents, frozen Notes, Git registration and snapshot refs. If the migration is incomplete, restore only its own changes or retain the previous usable version.

<a id="notes-guidance-migration"></a>

### Update adopted Notes guidance

Existing hosts upgrading from .agents/notes/README.md must review the new shared guide at .agents/references/notes/README.md and its implemented.md and archiving.md companions. Install the shared files, update active entry and Skill links, remap moved docs/i18n paths while retaining the host content scope and single-language guidance exclusions, and merge project-specific instructions into the host entry before removing the old README triplet. Keep actual records, configuration choices, existing archived/AGENTS.md and all archive files and manifest bytes. Never repair outbound links in frozen history. Initialization preserves existing files and cannot perform this review for the host; an existing Notes tree with a missing manifest must restore its state before init. Run the host documentation, Notes and selected bilingual checks after migration.

### Maintain packaged resources

The [resource overview](assets/README.md) describes resource ownership by purpose, host destinations and maintenance checks.

The framework contract is maintained in [assets/references/okf.md](assets/references/okf.md). The built-in Pack is an ordinary tree at `assets/wiki/`, starting at its [.belveth/SCHEMA.md](assets/wiki/.belveth/SCHEMA.md). Edit its linked procedures and directory contracts, short descriptions under `.belveth/frontmatter.yml`, and starter templates under `.belveth/templates/`. Pack-relative paths map to `content.dir`; init copies exact bytes, including hidden resources, without a content registry or template engine. Repackage the CLI to distribute edits; existing project files remain unchanged when init runs again.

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

The project defaults to the invocation directory, without upward discovery. Other paths are project-relative. `content.dir` must resolve to a non-root subdirectory inside the project, outside tool resources. A value resolving to the project root, including `.` or `docs/..`, fails with exit 2. For an existing root configuration, move knowledge to a chosen subdirectory and update the configuration and links explicitly; init does not relocate it. Init requires `--pack codebase-wiki` for a new project; a conflicting Pack is an error. Lint requires configuration and accepts an optional project-relative file or directory. Only declared checks run; unknown checks, an empty selection or missing required configuration fail. Local pairing checks expand the whole pair; archive integrity remains global. Unselected Wiki checks require neither content nor pack.

The Wiki check applies OKF, matching project schemas and Markdown format rules. Project `.gitignore` files and root `.belvethignore` govern both scans and explicit targets. Hidden contracts, procedures, descriptions and templates are tool resources, excluded from knowledge lint. Hidden directories, `node_modules`, symlinks and Skill directories are excluded; explicit symlinks are rejected. MDX is reported as an OKF finding. Empty scope is execution failure.

The nearest native Markdownlint data file governs a document. JSON, JSONC, YAML and `.markdownlintrc` are supported, including project-local `extends`. JavaScript configs are rejected. The default format rules match upstream, with line length disabled; a native configuration can override them.

<a id="configuration-layout"></a>

### Shared runtime configuration

The single [.agents/repo-seed-config.yml template](assets/repo-seed-config.yml) owns defaults. `checks` selects aggregate execution; `docs.include` and `docs.ignore` select Markdown, `docs.budgets` sets word ceilings, and `i18n` owns pairing scope and optional terminology. Add only the sections used by selected capabilities; a selected consumer reports missing required settings. Existing complete configuration is preserved byte-for-byte by init. A fresh Wiki init composes the template with its Wiki settings once.

To migrate, combine `.agents/config/config.yml` root fields with the old Markdown scope's include/ignore and budget map under `docs`, and the old pairing manifest under `i18n`. Preserve every list, path, limit, exception, terminology setting and Schema mapping. Preview the YAML conversion, test it with the new CLI in an isolated host, then create the new file and remove the four old inputs together. Old YAML or JSON inputs cause an explicit migration error; there is no fallback or second authority. Preserve local Schema files. For an existing Wiki, compare `.agents/config/SCHEMA.md` with the previous package. Preview with `repo-seed init --dry-run`, then run `repo-seed init` and open the complete `.agents/references/okf.md`. Merge custom rules and update the adopted Pack contract, entrance snippet and host links. Verify those routes and run `repo-seed lint` before retiring the old copy. Remove old directories only when empty. Root `.belveth/` hosts move the same values into the new file and their shared contract into `.agents/references/okf.md`, reviewing destination conflicts first. Wiki-local `.belveth/` resources and root `.belvethignore` retain their paths.

The shared file belongs to foundation. Exiting or readopting i18n changes its section and check selection while preserving `docs` and all other host settings. Pairing sidecars, snapshot refs, actual Notes and sealing manifests remain separate data.

Update adopted documents, Skills and root instructions. Root AGENTS.md owns task methods, factual owners and actual check commands. Init preserves existing files and does not repair their old links or merge root instructions. It does not create a separate .agents/README. If a host previously adopted that navigation, first transfer valid custom guidance and repair inbound links, then remove its English, Chinese and pairing-record files together. Remove only their dedicated scan and pairing entries; retain other scope, confirmations and frozen history. The CLI interprets these settings; their location is not a universal Agent configuration standard.

Keep document sidecars, Git history, confirmation objects and frozen Notes. Moving configuration alone does not require reconfirming pairs. Review any edited bilingual documents before confirming them. Stage the configuration move with reviewed link updates; `repo-seed i18n check --cached <pair>` reads the new manifest from the index. Ordinary clones recover committed confirmation text through existing history. Git driver registration remains explicit; update adopted path references and verify the driver through the [merge-driver procedure](src/foundation/i18n/merge-setup.md).

Run `repo-seed lint` and, when i18n is selected, `repo-seed i18n check <pair>`. Review `repo-seed init --dry-run` before seeding. Init and lint reject a remaining root `.belveth/`, including mixed layouts and Wiki-only projects, before initialization writes. Readers use the new locations without old-path fallback. A Wiki-only host receives its configuration, the shared contract and Pack; it receives no Skills, Notes or shared documentation rules.

## Specialized operations

| Command | Scope and writes |
|---|---|
| `repo-seed i18n check [pairs...]` | Read-only; `--cached` requires paths and reads staged bytes; `--list` is full-corpus only and does not fail for drift |
| `repo-seed i18n confirm <pairs...>` or `--all` | After review, writes confirmation records and necessary Git snapshots; does not translate or establish meaning |
| `repo-seed i18n brief [pairs...]` | Reports bidirectional changes and recovered baselines; `--apply` only splices eligible code fences without confirming pairs |
| `repo-seed i18n merge` | Git four-argument protocol; `--probe` checks runtime, `--resolve` only resolves demonstrably safe index records |
| `repo-seed i18n check-prompt` | Checks host templates and packaged fixtures; `--snapshot` outputs a rendered request and recorded response without calling a model |
| `repo-seed notes seal --base <commit>` | Explicit trusted pre-change baseline; protects old seals and only appends prepared new records |
| `repo-seed docs budgets --list` | Read-only budget report without failing for excess |

Use `repo-seed lint` for daily checks; hosts adopting translation prompts additionally run `repo-seed i18n check-prompt`. Archive checks accept `repo-seed lint --base <commit>` or compatible `DSH_ARCHIVE_BASE_REF`, with the command line taking precedence; CI requires a trusted baseline. Git-dependent operations require `--project` to name the worktree root. Withdrawing checks still follows Notes/i18n exit rules and does not permit deleting history.

<a id="validation"></a>

## Results and validation

Deep source paths are internal: when upgrading, review adopted source links, update them to the installed tree, then run the host checks; init preserves existing files and cannot repair those links.

The package includes runtime source, CLI resources and source notices. Repository tests, their cleanup helper and golden snapshots stay in the development checkout and are excluded from the package. The [translation-prompt examples](src/foundation/i18n/examples/translation-prompt) are inputs to the installed prompt checker and remain included. Run the development commands below from the source workspace.

Exit `0` means completed without findings; `1` means document findings; `2` means configuration or execution failure. Init does not use `1`. Lint is read-only. `--json` emits one object with status, findings, failures and actual execution coverage; diagnostic line/column numbers start at one. A partial run cannot pass.

Run `pnpm run lint` for type checks and `pnpm run test:tools` for rule and CLI tests; test builds the current source first. `pnpm run test:acceptance:package` packs and installs a real tarball in a temporary directory, then checks installed resource bytes and Markdown links, default and nested content roots, file protection, init and lint without workspace dependency links. These checks do not establish Agent reading behavior or factual quality; those require observed reading and maintenance exercises. It requires npm registry access or a populated npm cache; install failures remain failures. `pnpm pack --pack-destination <dir>` creates a distributable package.

`pnpm run test:all` runs the repository entry for build, documentation, type checks, tool regressions, workspace recovery, package installation, Notes and adoption acceptance and writes logs plus JSON results under `.artifacts/`. Permission tests require non-root Linux; other environments explicitly skip those cases. The complete entry reports `passed`, `failed` or `uncovered` and exits 0, 1 or 2 respectively; a skipped permission case is not full acceptance.

<a id="start"></a>

## Develop the source checkout

Use Node.js 24 and the packageManager-pinned pnpm. Install and check from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm run build:cli
pnpm run test:docs
```

After building, invoke the source CLI with node dist/cli.js; installed hosts use repo-seed.

The source checkout owns project architecture and designs under docs/, actual decisions under .agents/notes/ and maintenance tools under scripts/maintenance/. These repository-only directories and root AGENTS.md are excluded from the published package. Root references and Skills are relative aliases into assets; edit shared material at its physical source. Actual host configuration and frozen Notes retain their own paths.

<a id="maintain-documents"></a>

### Maintain this repository

Use assets/references/documentation-standard.md and assets/references/i18n/maintenance.md for source documentation. The root .agents/repo-seed-config.yml selects this project's actual checks and source scope; assets/repo-seed-config.yml is the host default template. Review both languages before confirming changed pairs. Frozen archive content and outbound links remain untouched.

<a id="checks-and-scope"></a>

### Source checks and scope

Run pnpm run lint for all source, test and maintenance types, pnpm run test:tools for Node and domain regressions, and pnpm run test:docs for project documents and delivered resources. The acceptance commands test workspace recovery, actual package installation, Notes and adoption; pnpm run test:all runs the complete set. CI supplies the trusted pre-change DSH_ARCHIVE_BASE_REF; preserve archive ancestors and pairing snapshot refs. Repository-only exit checks remain under scripts/maintenance/.

Source developers replacing the nested packages/repo-seed checkout use root src/, assets/, tests/ and .artifacts/ and reinstall from the root lockfile. Package name, executable, installed node_modules source links and host destinations stay the same. An installed host keeps its own adopted configuration, resources and records; changing this repository's layout does not migrate or overwrite them.

<a id="source-and-limits"></a>

## Source and license

This package adapts Inkeep OpenKnowledge at `d167c0252601810781c408417c65b215ccee846f` under GPL-3.0-or-later. See [NOTICE](NOTICE) and [LICENSE](LICENSE). MIT-derived materials retain their original terms under licenses; consolidating the root does not relicense them. DSH-derived tools and resources retain [MIT attribution](licenses/DSH-NOTICE.txt) and [their license](licenses/DSH-MIT.txt). There is no generic plugin API. The old Node.js 22/MIT package remains reproducible from the recorded pre-integration source; this checkout maintains the Node.js 24 CLI. See the repository migration record for the actual local artifact and support boundary.
