---
description: Survey real source and generate a Wiki within the authorized profile, scope and page list.
---

# Generate a Codebase Wiki

## Starting conditions

Follow the [Pack contract](SCHEMA.md#public-contract-and-task-routes) to locate the project public contract and configured content root. This procedure creates an empty Wiki or performs a complete investigation when [refresh](refresh.md) cannot use an incremental comparison. Keep the existing `profile` and `source_commit` until all work succeeds.

Use native file tools for source and Wiki operations. Confirm the configured content root contains OVERVIEW, log, all five content directories, the Pack and directory contracts, descriptions and templates. If the Pack is missing, report the missing resources and have `repo-seed init --pack codebase-wiki` run from the project root within the task's authorization before restarting. Seed preserves existing files; verify the required resources after it runs. Do not scaffold substitute folders by hand or treat seed success as completed knowledge generation.

Files and the CLI must be available. Use Git for a source commit when available; if it is unavailable, investigate readable source fully, report the limitation and leave the freshness marker unadvanced. If no source can be read, report that there is nothing to document and stop. For any other missing tool/resource, preserve completed work and report what blocks the next step.

## Procedure

Work the phases in order. Respect scope and page-list confirmation or authorization already supplied in the task. When either is missing, present the concrete proposal and obtain confirmation before dependent writes. If the user stops the task, leave completed pages in place, report the actual state and do not mark partial work fresh.

### 0. Resolve profile and scope

Read the [audience and depth](SCHEMA.md#audience-and-depth) choices from the request, defaulting to `internal/standard`. Specify covered packages/directories and exclusions: vendored dependencies, generated code, build output and fixtures where applicable, including `node_modules/`, `dist/`, `build/`, `vendor/`, `third_party/`, `coverage/` and lockfiles. Present profile, coverage and exclusions; use existing task authorization or obtain the missing scope confirmation.

### 1. Survey without writes

1. Detect languages, build system, package manager, workspace/monorepo layout and entry points by finding and reading manifests such as `package.json`, `Cargo.toml`, `go.mod`, `pyproject.toml` or `*.csproj`.
2. Read existing project instructions and documents using the [source and reuse rules](SCHEMA.md#source-references-and-navigation). They provide the starting map; verify current claims against real source.
3. Map packages and top-level source directories to their purposes and entry points. Record the actual source repository and investigated commit when available, plus the scope of any uncommitted source changes.
4. Present the inventory and a proposed page list scaled to the chosen depth. Reuse page-list authorization already supplied; otherwise obtain confirmation before writing pages.

### 2. Write the overview hub

Edit [OVERVIEW](../OVERVIEW.md) in place, filling its project explanation, big-picture Mermaid diagram and navigation according to the [organization contract](SCHEMA.md#organization). Include links for the planned sections and pages as they are created. Retain the investigated profile and commit in working context; write their final frontmatter values only at completion.

### 3. Write architecture

Read the [architecture contract](../architecture/.belveth/SCHEMA.md) and its template for the areas in scope, then create their pages. At `tour`, include module responsibilities in these pages.

### 4. Write modules

Skip this phase at `tour`. Otherwise read the [module contract](../modules/.belveth/SCHEMA.md) and template, and create the package/module pages in the approved inventory; add sub-module coverage at `exhaustive`.

### 5. Write flows

Read the [flow contract](../flows/.belveth/SCHEMA.md) and template. Document the selected end-to-end sequences with diagrams and narrative; apply its depth conditions.

### 6. Write concepts and guides

At `standard` and `exhaustive`, read the [concept contract](../concepts/.belveth/SCHEMA.md) and template for glossary pages and link them from the architecture, modules and flows that use them. Read the [guide contract](../guides/.belveth/SCHEMA.md) and template for approved tasks; provide common-task guides at `standard` and richer coverage at `exhaustive`. Skip guide generation at `tour`.

### 7. Check and complete

Follow [completion and freshness](SCHEMA.md#completion-and-freshness) for navigation, source and diagram review, lint, source-change rechecks, final markers, the generation log and final-file checks. Report completed work and validation limits, including unavailable Git or rendering. A partial run does not receive a successful completion stamp or log entry.
