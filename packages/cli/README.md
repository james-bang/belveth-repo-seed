# BelVeth CLI

English | [中文](README.zh.md)

Initialize a codebase Wiki and check OKF knowledge with native files and Git. Requires Node.js 24 or newer. No project service is needed. The CLI does not generate prose, validate link targets or establish factual truth.

## Use

Install the local tarball with `npm install --prefix <tools-dir> <tarball>`, then use `<tools-dir>/node_modules/.bin/bv`. From the source workspace, run `pnpm --filter @belveth/cli build` and `node packages/cli/dist/cli.js`.

```sh
bv seed --project /path/to/project --pack codebase-wiki --dry-run
bv seed --project /path/to/project --pack codebase-wiki
bv lint --project /path/to/project --json
```

Seed installs descriptions, templates, OVERVIEW, log and Wiki/OKF Skills. Read `.agents/skills/codebase-wiki/SKILL.md` to generate or refresh knowledge. Existing files and same-name Skill directories are preserved; seed does not upgrade them. `--skills-dir` selects a project-local location. A failed write reports partial progress; repair the cause and rerun.

The built-in Pack is an ordinary file tree at `assets/packs/codebase-wiki/`. Edit OVERVIEW or log directly, folder descriptions under `.belveth/frontmatter.yml`, and page templates under `.belveth/templates/`. Relative paths map to `content.dir`; seed copies exact bytes, including hidden resources, without a content registry or template engine. Add files to that tree to extend the scaffold. Repackage the CLI to distribute edits; existing project files remain unchanged when seed runs again.

## Configuration

```yaml
content:
  dir: wiki
pack: codebase-wiki
schemas:
  - appliesTo: "modules/**"
    file: ".belveth/schemas/module.schema.json"
```

Save this as `.belveth/config.yml`. Omit `schemas` when no domain constraint is needed. Patterns match content-relative paths without extensions; Schema files are project-relative. Multiple matching schemas apply together. Schema references within one file work; network and cross-file references are not loaded.

The project defaults to the invocation directory, without upward discovery. Other paths are project-relative. Seed requires `--pack codebase-wiki` for a new project; a conflicting Pack is an error. Lint requires configuration and accepts an optional file/directory inside the content root.

Lint applies OKF, matching project schemas and Markdown format rules. Project `.gitignore` files and root `.belvethignore` govern both scans and explicit targets. Hidden directories, `node_modules`, symlinks and Skill directories are excluded; explicit symlinks are rejected. MDX is reported as an OKF finding. Empty scope is execution failure.

The nearest native Markdownlint data file governs a document. JSON, JSONC, YAML and `.markdownlintrc` are supported, including project-local `extends`. JavaScript configs are rejected. The default format rules match upstream, with line length disabled; a native configuration can override them.

## Results and validation

Exit `0` means completed without findings; `1` means document findings; `2` means configuration or execution failure. Seed does not use `1`. Lint is read-only. `--json` emits one object with status, findings, failures and actual execution coverage; diagnostic line/column numbers start at one. A partial run cannot pass.

Run `pnpm --filter @belveth/cli lint` for type checks and `pnpm --filter @belveth/cli test` for rule and CLI tests; test builds the current source first. `pnpm --filter @belveth/cli test:acceptance:package` packs and installs a real tarball in a temporary directory, then checks assets, seed and lint without workspace dependency links. It requires npm registry access or a populated npm cache; install failures remain failures. `pnpm --filter @belveth/cli pack --pack-destination <dir>` creates a distributable package.

`pnpm --filter @belveth/cli test:all` runs both test layers and writes logs plus JSON results under `packages/cli/.artifacts/`. Permission tests require non-root Linux; other environments explicitly skip those cases. The complete entry reports `passed`, `failed` or `uncovered` and exits 0, 1 or 2 respectively; a skipped permission case is not full acceptance.

## Source and license

This package adapts Inkeep OpenKnowledge at `d167c0252601810781c408417c65b215ccee846f` under GPL-3.0-or-later. See [NOTICE](NOTICE) and [LICENSE](LICENSE). Its license is separate from the root repository's existing MIT material. This first stage does not integrate the repository's older documentation tools or expose a generic plugin API.
