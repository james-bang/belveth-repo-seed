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

### Installation behavior

Repo Seed is a BelVeth product, installed as `@belveth/repo-seed` and invoked with `repo-seed`. Initialization creates missing resources and preserves existing configuration, instructions, content and Git history. Review and merge host instructions explicitly; init does not overwrite custom files or repair their links.

Shared documentation rules, i18n references and Skills are delivered under .agents/references and .agents/skills. Bilingual content scope is selected separately. Agents and tools use the exact terminology/template paths selected by i18n.terminology and i18n.prompt, or the delivered defaults when omitted. Explicit files replace defaults without fallback. See [i18n configuration](src/foundation/i18n/README.md#internals).

A separate tools-directory installation can execute the CLI with `--project`, but delivered source links address host node_modules/@belveth/repo-seed. Adapt those links and check them explicitly, or use host-local installation for the quick start. Installation, init and lint do not register Git drivers; use the [merge-driver procedure](src/foundation/i18n/merge-setup.md) when needed.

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

The project defaults to the invocation directory, without upward discovery. Other paths are project-relative. `content.dir` must resolve to a non-root subdirectory inside the project, outside tool resources. A value resolving to the project root, including `.` or `docs/..`, fails with exit 2. Init requires `--pack codebase-wiki` for a new project; a conflicting Pack is an error. Lint requires configuration and accepts an optional project-relative file or directory. Only declared checks run; unknown checks, an empty selection or missing required configuration fail. Local pairing checks expand the whole pair; archive integrity remains global. Unselected Wiki checks require neither content nor pack.

The Wiki check applies OKF, matching project schemas and Markdown format rules. Project `.gitignore` files and root `.belvethignore` govern both scans and explicit targets. Hidden contracts, procedures, descriptions and templates are tool resources, excluded from knowledge lint. Hidden directories, `node_modules`, symlinks and Skill directories are excluded; explicit symlinks are rejected. MDX is reported as an OKF finding. Empty scope is execution failure.

The nearest native Markdownlint data file governs a document. JSON, JSONC, YAML and `.markdownlintrc` are supported, including project-local `extends`. JavaScript configs are rejected. The default format rules match upstream, with line length disabled; a native configuration can override them.

<a id="configuration-layout"></a>

### Shared runtime configuration

The single [.agents/repo-seed-config.yml template](assets/repo-seed-config.yml) owns defaults. `checks` selects aggregate execution; `docs.include` and `docs.ignore` select Markdown, `docs.budgets` sets word ceilings, and `i18n` owns pairing scope and optional terminology. Add only the sections used by selected capabilities; a selected consumer reports missing required settings. Omitting checks selects Wiki. Existing complete configuration is preserved byte-for-byte by init. A fresh Wiki init composes the template with its Wiki settings once.

The shared file belongs to foundation. Exiting or readopting i18n changes only its section and check selection, preserving docs and other host settings. Pairing sidecars, snapshot refs, actual Notes and archive manifests remain separate data.

Root AGENTS.md owns task methods, fact sources and actual check commands. Adopted documentation and Skills must point to the selected resources. Initialization preserves existing files and does not merge root instructions or repair links. These settings are interpreted by Repo Seed, not a universal Agent configuration standard.

Run `repo-seed init --dry-run` to review resource writes, then run `repo-seed lint`. With i18n selected, check the named pairs using `repo-seed i18n check <pair>`. The staged form `repo-seed i18n check --cached <pair>` reads configuration and pairs from the index; ordinary clones recover committed confirmation text through Git history. Git driver registration is explicit and follows the [merge-driver procedure](src/foundation/i18n/merge-setup.md). Wiki-only initialization delivers its configuration, shared contract and Pack without Skills, Notes or shared documentation rules.

<a id="specialized-operations"></a>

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

Deep source paths are internal implementation details.

The package includes runtime source, CLI resources and source notices. Repository tests, their cleanup helper and golden snapshots stay in the development checkout and are excluded from the package. The [translation-prompt examples](src/foundation/i18n/examples/translation-prompt) are inputs to the installed prompt checker and remain included. Run the development commands below from the source workspace.

Exit `0` means completed without findings; `1` means document findings; `2` means configuration or execution failure. Init does not use `1`. Lint is read-only. `--json` emits one object with status, findings, failures and actual execution coverage; diagnostic line/column numbers start at one. A partial run cannot pass.

Run `pnpm run lint` for type checks and `pnpm run test:tools` for rule and CLI tests; test builds the current source first. `pnpm run test:acceptance:package` packs and installs a real tarball in a temporary directory, then checks installed resource bytes and Markdown links, default and nested content roots, file protection, init and lint without workspace dependency links. These checks do not establish Agent reading behavior or factual quality; those require observed reading and maintenance exercises. It requires npm registry access or a populated npm cache; install failures remain failures. `pnpm pack --pack-destination <dir>` creates a distributable package.

`pnpm run test:all` runs the repository entry for build, documentation, type checks, tool regressions, workspace recovery, package installation, Notes and adoption acceptance and writes logs plus JSON results under `.artifacts/`. Permission tests require non-root Linux; other environments explicitly skip those cases. The complete entry reports `passed`, `failed` or `uncovered` and exits 0, 1 or 2 respectively; a skipped permission case is not full acceptance.

<a id="start"></a>

## Develop the source checkout

Use Node.js 24 and the packageManager-pinned pnpm. Install and check from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm run test:docs
```

After building, invoke the source CLI with node dist/cli.js; installed hosts use repo-seed.

The source checkout owns current project architecture under docs/, actual decisions under .agents/notes/ and maintenance tools under scripts/maintenance/. These repository-only directories and root AGENTS.md are excluded from the published package. Root references and Skills are relative aliases into assets; edit shared material at its physical source. Actual host configuration and frozen Notes retain their own paths.

<a id="maintain-documents"></a>

### Maintain this repository

Use assets/references/documentation-standard.md and assets/references/i18n/maintenance.md for source documentation. The root .agents/repo-seed-config.yml selects this project's actual checks and source scope; assets/repo-seed-config.yml is the host default template. Review both languages before confirming changed pairs. Frozen archive content and outbound links remain untouched.

<a id="checks-and-scope"></a>

### Source checks and scope

Run pnpm run lint for all source, test and maintenance types, pnpm run test:tools for Node and domain regressions, and pnpm run test:docs for project documents and delivered resources. The acceptance commands test workspace recovery, actual package installation, Notes and adoption; pnpm run test:all runs the complete set. CI supplies the trusted pre-change DSH_ARCHIVE_BASE_REF; preserve archive ancestors and pairing snapshot refs. Repository-only exit checks remain under scripts/maintenance/.

<a id="source-and-limits"></a>

## Source and license

This package adapts Inkeep OpenKnowledge at `d167c0252601810781c408417c65b215ccee846f` under GPL-3.0-or-later. See [NOTICE](NOTICE) and [LICENSE](LICENSE). MIT-derived materials retain their original terms; consolidating the root does not relicense them. DSH-derived tools and resources retain their [complete original MIT licenses and attribution](NOTICE). There is no generic plugin API. The supported toolchain is Node.js 24 or later.
