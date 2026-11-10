# BelVeth CLI

English | [中文](README.zh.md)

Use `bv` to initialize a Wiki, check documents, and maintain Notes and bilingual pairs. Requires Node.js 24 or newer. Tools perform deterministic checks and mechanical writes; people or Agents own authoring, translation review and archival judgment.
## Use

Install the local tarball with `npm install --prefix <tools-dir> <tarball>`, then use `<tools-dir>/node_modules/.bin/bv`. From the source workspace, run `pnpm --filter @belveth/cli build` and `node packages/cli/dist/cli.js`.

```sh
bv seed --project /path/to/project --pack codebase-wiki --dry-run
bv seed --project /path/to/project --pack codebase-wiki
bv lint --project /path/to/project --json
```

Seed installs the shared OKF contract at project `.agents/config/SCHEMA.md`, and the Pack tree under `content.dir`: OVERVIEW, log, contracts, procedures, directory descriptions and templates. Existing files are preserved. A failed write reports partial progress; repair the cause and rerun. Seed does not generate knowledge or update existing methods.

### Connect the knowledge entry

After seeding, keep task methods and actual check commands in root AGENTS.md. Follow the selected Pack's entrance snippet and manually merge its entry into the host root AGENTS.md. For codebase-wiki, use [entrance-snippet.md](assets/packs/codebase-wiki/.belveth/entrance-snippet.md), delivered at `<content.dir>/.belveth/entrance-snippet.md`. Follow the snippet's path-adjustment instructions and verify the merged links. Seed does not edit root AGENTS.md.

<a id="adopt-modules"></a>

### Adopt into an existing project

Install the tarball in the host with `npm install --save-dev <tarball>` and invoke it with `npx bv`. Review dry-run before seeding. New configuration enables `docs`, `wiki`, `notes` and `i18n`, delivering public documentation methods, shared Skills, Notes and i18n rules. Optional formats remain in the installed `assets/docs/` tree for deliberate adoption. Old configuration without `checks` stays Wiki-only. A public-documents host can use `checks: [docs]` without content or pack.

Explicitly merge selected rules and commands into host AGENTS.md; seed does not merge it. After adopting Notes, establish a trusted commit baseline at the host Git root before checking archives. Existing configuration and terminology are preserved; review whether new scope is needed. Repeated seed does not establish a completed merge. Tool source links address host `node_modules/@belveth/cli`; installation in a separate tools directory requires explicit link adjustment. Remove old Wiki/OKF Skills by an explicit inventory after migrating custom methods and valid references. Seed neither deletes them nor registers Git settings.

Old `bv-legacy verify-*` checks are covered by aggregate `bv lint`; pairing writes become `bv i18n confirm`, briefs become `bv i18n brief`, and archive writes become `bv notes seal --base <commit>`. Sidecars, recovery history and archive formats remain. Existing hosts move their manifests through the [configuration procedure](#configuration-layout). Hosts with a registered Git driver update and verify it through the [merge-driver procedure](src/i18n/merge-setup.md); changing a script path alone does not establish completed migration.

Briefing terminology can be selected in the pairing manifest; see [i18n configuration](src/i18n/README.md#internals).

### Maintain packaged resources

The framework contract is maintained in [assets/common/SCHEMA.md](assets/common/SCHEMA.md). The built-in Pack is an ordinary tree at `assets/packs/codebase-wiki/`, starting at its [.belveth/SCHEMA.md](assets/packs/codebase-wiki/.belveth/SCHEMA.md). Edit its linked procedures and directory contracts, short descriptions under `.belveth/frontmatter.yml`, and starter templates under `.belveth/templates/`. Pack-relative paths map to `content.dir`; seed copies exact bytes, including hidden resources, without a content registry or template engine. Repackage the CLI to distribute edits; existing project files remain unchanged when seed runs again.

<a id="configure-checks"></a>

## Configuration

```yaml
checks: [docs, wiki, notes, i18n]
content:
  dir: wiki
pack: codebase-wiki
schemas:
  - appliesTo: "modules/**"
    file: ".agents/config/schemas/module.schema.json"
```

Save this as `.agents/config/config.yml`. Omit `schemas` when no domain constraint is needed. Patterns match content-relative paths without extensions; Schema files are project-relative. Multiple matching schemas apply together. Schema references within one file work; network and cross-file references are not loaded.

The project defaults to the invocation directory, without upward discovery. Other paths are project-relative. `content.dir` must resolve to a non-root subdirectory inside the project, outside tool resources. A value resolving to the project root, including `.` or `docs/..`, fails with exit 2. For an existing root configuration, move knowledge to a chosen subdirectory and update the configuration and links explicitly; seed does not relocate it. Seed requires `--pack codebase-wiki` for a new project; a conflicting Pack is an error. Lint requires configuration and accepts an optional project-relative file or directory. Only declared checks run; unknown checks, an empty selection or missing required configuration fail. Local pairing checks expand the whole pair; archive integrity remains global. Unselected Wiki checks require neither content nor pack.

The Wiki check applies OKF, matching project schemas and Markdown format rules. Project `.gitignore` files and root `.belvethignore` govern both scans and explicit targets. Hidden contracts, procedures, descriptions and templates are tool resources, excluded from knowledge lint. Hidden directories, `node_modules`, symlinks and Skill directories are excluded; explicit symlinks are rejected. MDX is reported as an OKF finding. Empty scope is execution failure.

The nearest native Markdownlint data file governs a document. JSON, JSONC, YAML and `.markdownlintrc` are supported, including project-local `extends`. JavaScript configs are rejected. The default format rules match upstream, with line length disabled; a native configuration can override them.

<a id="configuration-layout"></a>

### Host maintenance manifests

The selected domains read these project-relative files. Their content paths remain relative to the host root.

| File | Responsibility |
|---|---|
| [.agents/config/docs/markdown-scope.manifest.json](assets/.agents/config/docs/markdown-scope.manifest.json) | Markdown scan includes and exclusions |
| [.agents/config/docs/doc-budgets.manifest.json](assets/.agents/config/docs/doc-budgets.manifest.json) | Word ceilings for listed documents |
| [.agents/config/i18n/translation-pairing.manifest.json](assets/.agents/config/i18n/translation-pairing.manifest.json) | Bilingual scope, exceptions and optional brief terminology |

Move the existing root `.belveth/` configuration into `.agents/config/`: keep config.yml, the shared SCHEMA.md and any project schemas; place docs and i18n manifests at the locations above. Manifests still under `.belveth/legacy/` move directly to their corresponding domain. Preserve custom includes, ignores, exclusions, budgets, terminology and Schema mappings. Configuration values remain project-relative; update any mapping that names a moved Schema file. Review and merge each destination conflict before removing the old copy; templates must not overwrite host settings. Remove the old root only after its contents have been accounted for. Wiki-local `.belveth/` contracts and templates and root `.belvethignore` keep their paths.

Update adopted documents, Skills and root instructions. Root AGENTS.md owns task methods, factual owners and actual check commands. Seed preserves existing files and does not repair their old links or merge root instructions. It does not create a separate .agents/README. If a host previously adopted that navigation, first transfer valid custom guidance and repair inbound links, then remove its English, Chinese and pairing-record files together. Remove only their dedicated scan and pairing entries; retain other scope, confirmations and frozen history. The CLI interprets these settings; their location is not a universal Agent configuration standard.

Keep document sidecars, Git history, confirmation objects and frozen Notes. Moving configuration alone does not require reconfirming pairs. Review any edited bilingual documents before confirming them. Stage the configuration move with reviewed link updates; `bv i18n check --cached <pair>` reads the new manifest from the index. Ordinary clones recover committed confirmation text through existing history. Git driver registration remains explicit; update adopted path references and verify the driver through the [merge-driver procedure](src/i18n/merge-setup.md).

Run `bv lint` and, when i18n is selected, `bv i18n check <pair>`. Review `bv seed --dry-run` before seeding. Seed and lint reject a remaining root `.belveth/`, including mixed layouts and Wiki-only projects, before initialization writes. Readers use the new locations without old-path fallback. A Wiki-only host receives its configuration, the shared contract and Pack; it receives no Skills, Notes or shared documentation rules.

## Specialized operations

| Command | Scope and writes |
|---|---|
| `bv i18n check [pairs...]` | Read-only; `--cached` requires paths and reads staged bytes; `--list` is full-corpus only and does not fail for drift |
| `bv i18n confirm <pairs...>` or `--all` | After review, writes confirmation records and necessary Git snapshots; does not translate or establish meaning |
| `bv i18n brief [pairs...]` | Reports bidirectional changes and recovered baselines; `--apply` only splices eligible code fences without confirming pairs |
| `bv i18n merge` | Git four-argument protocol; `--probe` checks runtime, `--resolve` only resolves demonstrably safe index records |
| `bv i18n check-prompt` | Checks host templates and packaged fixtures; `--snapshot` outputs a rendered request and recorded response without calling a model |
| `bv notes seal --base <commit>` | Explicit trusted pre-change baseline; protects old seals and only appends prepared new records |
| `bv docs budgets --list` | Read-only budget report without failing for excess |

Use `bv lint` for daily checks; hosts adopting translation prompts additionally run `bv i18n check-prompt`. Archive checks accept `bv lint --base <commit>` or compatible `DSH_ARCHIVE_BASE_REF`, with the command line taking precedence; CI requires a trusted baseline. Git-dependent operations require `--project` to name the worktree root. Withdrawing checks still follows Notes/i18n exit rules and does not permit deleting history.

<a id="validation"></a>

## Results and validation

The package includes runtime source, CLI resources and source notices. Repository tests, their cleanup helper and golden snapshots stay in the development checkout and are excluded from the package. The [translation-prompt examples](src/i18n/fixtures/translation-prompt/) are inputs to the installed prompt checker and remain included. Run the development commands below from the source workspace.

Exit `0` means completed without findings; `1` means document findings; `2` means configuration or execution failure. Seed does not use `1`. Lint is read-only. `--json` emits one object with status, findings, failures and actual execution coverage; diagnostic line/column numbers start at one. A partial run cannot pass.

Run `pnpm --filter @belveth/cli lint` for type checks and `pnpm --filter @belveth/cli test` for rule and CLI tests; test builds the current source first. `pnpm --filter @belveth/cli test:acceptance:wiki-package` packs and installs a real tarball in a temporary directory, then checks installed resource bytes and Markdown links, default and nested content roots, file protection, seed and lint without workspace dependency links. These checks do not establish Agent reading behavior or factual quality; those require observed reading and maintenance exercises. It requires npm registry access or a populated npm cache; install failures remain failures. `pnpm --filter @belveth/cli pack --pack-destination <dir>` creates a distributable package.

`pnpm --filter @belveth/cli test:all` runs type checks, tool regressions and all package installation, Notes and adoption acceptance and writes logs plus JSON results under `packages/cli/.artifacts/`. Permission tests require non-root Linux; other environments explicitly skip those cases. The complete entry reports `passed`, `failed` or `uncovered` and exits 0, 1 or 2 respectively; a skipped permission case is not full acceptance.

## Source and license

This package adapts Inkeep OpenKnowledge at `d167c0252601810781c408417c65b215ccee846f` under GPL-3.0-or-later. See [NOTICE](NOTICE) and [LICENSE](LICENSE). Its license is separate from the root repository's existing MIT material. DSH-derived tools and resources retain [MIT attribution](licenses/DSH-NOTICE.txt) and [their license](licenses/DSH-MIT.txt). There is no generic plugin API. The old Node.js 22/MIT package remains reproducible from the recorded pre-integration source; this checkout maintains the Node.js 24 CLI. See the repository migration record for the actual local artifact and support boundary.
