# Contributing to BelVeth Repo Seed

English | [中文](CONTRIBUTING.zh.md)

## Summary

Build Repo Seed from source and choose the checks for your change. For installation, configuration and usage of the published CLI, see the [user guide](docs/user/README.md).

- **Report a bug.** Open an issue with the steps to reproduce it, what you expected, and what happened. Include the version or commit if you know it.
- **Set up your checkout.** Follow the [development guide](#start) to install dependencies and build the CLI.
- **Open a pull request.** Run the [checks for your change](#checks-and-scope). In the pull request, explain what changed and why, and list the checks you ran.

Follow the [code of conduct](CODE_OF_CONDUCT.md). Use the [security policy](SECURITY.md) for vulnerability reports and the [accessibility page](ACCESSIBILITY.md) to report barriers.

## Table of Contents

- [Develop the source checkout](#start)
- [Maintain source documentation](#maintain-documents)
- [Source checks and scope](#checks-and-scope)
- [Package validation](#package-validation)
- [Test ownership and reports](#test-ownership)
- [New project and fresh agent sessions](#fresh-agent)
- [Independent adoption acceptance](#acceptance-tests)

<a id="start"></a>

## Develop the source checkout

Use Node.js 24 and the packageManager-pinned pnpm. Install and check from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm run test:docs
```

After building, invoke the source CLI with node dist/cli.js; installed hosts use repo-seed.

The source checkout owns project explanations under docs/, design proposals and decisions under .agents/notes/ and maintenance tools under scripts/maintenance/. The published package excludes repository-only documentation, Notes, maintenance tools and root AGENTS.md. Root reference and Skill entries link to their owning assets; edit shared material at its physical source. Actual host configuration and frozen Notes retain their own paths.

<a id="maintain-documents"></a>

## Maintain source documentation

Use [the documentation standard](modules/writing/assets/references/documentation-standard.md) and [the bilingual maintenance rules](modules/i18n/assets/references/i18n/maintenance.md) for source documentation. The root .agents/repo-seed-config.yml selects this project's actual checks and source scope; modules/adoption/assets/repo-seed-config.yml is the host default template. Review both languages before confirming changed pairs. Frozen archive content and outbound links remain untouched.

To exercise the installed CLI, see [package validation](#package-validation).

<a id="checks-and-scope"></a>

## Source checks and scope

Choose a check by the behavior at risk. Run the commands in the source checkout.

| What you changed | Command | What it checks |
|---|---|---|
| Types, documents or delivered instructions | `pnpm run test:static` | Build, document lint, resource checks and TypeScript |
| A module rule or golden output | `pnpm run test:module` | Node and Vitest under `modules/*/tests/` |
| CLI behavior, module wiring or maintenance tools | `pnpm run test:integration` | Node and Vitest under `tests/`, including the runners |
| Installation, configuration or history | `pnpm run test:acceptance` | Package, workspace, module variants, adoption, Notes and the new project |
| A user journey across commands | `pnpm run test:journeys` | One new project with scripted edits and the installed CLI |
| What a new agent can do with the delivered guidance | `pnpm run test:agent` | The [same project tasks in fresh Codex sessions](#fresh-agent) |

`pnpm run test:tools` builds once and runs both source test groups. `pnpm run test:domains` runs Vitest alone across both trees. CI supplies the trusted pre-change `DSH_ARCHIVE_BASE_REF`. Preserve archive ancestors and pairing snapshot refs. Repository-only exit checks remain under `scripts/maintenance/`.

`pnpm run test:all` builds the CLI once and runs deterministic checks in parallel without calling a model. The installation, Notes, adoption and new project suites share the packaged CLI. The workspace and module-variant suites build their own copies to test recovery and changes to the set of installed modules. The runner writes per-check timing, logs and JSON results under `.artifacts/`. It reports `passed`, `failed` or `uncovered` and exits 0, 1 or 2 respectively. Skipped tests or partial adoption leave the full run uncovered. Permission tests require non-root Linux.

CI runs the documentation group for pull requests that change only eligible project documents and pairing records. Run `node tests/acceptance/all.ts --group docs` locally to build the CLI and run that group. Changes outside that scope and pushes to `main` run the full set of validation groups.

Package maintainers run `pnpm run test:acceptance:notes` for independent installation, lifecycle, forgery and clone checks.

<a id="package-validation"></a>

## Package validation

The package includes runtime source, CLI resources and source notices. Repository tests, their cleanup helper and golden snapshots stay in the development checkout and are excluded from the package. The [translation-prompt examples](modules/i18n/src/examples/translation-prompt) are inputs to the installed prompt checker and remain included.

`pnpm run test:acceptance:package` packs and installs a real tarball in a temporary directory, then checks installed resource bytes and Markdown links, default and nested content roots, file protection, init and lint without workspace dependency links. These checks do not establish Agent reading behavior or factual quality; those require observed reading and maintenance exercises. It requires npm registry access or a populated npm cache; install failures remain failures. `pnpm pack --pack-destination <dir>` creates a distributable package.

### Test an installation tarball manually

Maintainers can build an installation tarball with `pnpm pack --pack-destination /tmp/belveth-package` after installing workspace dependencies.

Install the tarball globally. Then run `repo-seed init` and `repo-seed lint` in a test repository with a Git baseline.

```sh
npm install -g /tmp/belveth-package/belveth-repo-seed-0.1.1.tgz
```

<a id="test-ownership"></a>

## Test ownership and reports

Tests, fixtures, permission helpers and golden output belong to the source checkout. Node discovers *.test.ts and Vitest discovers *.spec.ts under tests and modules/*/tests. TypeScript checks source, tests and maintenance tools together. Tests follow module ownership; cross-domain command tests live in tests/cli and acceptance in tests/acceptance. Dependency checks enforce import direction, including files without imports. The i18n cleanup helper serves its test consumers, unlinks aliases before removing fixtures and has no standalone command.

The prompt snapshot test compares complete CLI request/response output against repository-only golden JSON. The eight packaged prompt examples are separate runtime inputs read by the installed checker; preserve their paths and bytes. Packaging acceptance compares installed source/resources and rejects pure test material. Workspace acceptance covers an independent checkout and ordinary-clone recovery.

Reports record start time, source commit, dirty state and exercised scope. Each fixed filename under .artifacts atomically replaces its previous complete report. Suite-owned temporary trees contain packages, materials and hosts; success removes them, while failure preserves them and reports the location, including preparation failures. Permission skips and missing test summaries remain uncovered cases.

<a id="fresh-agent"></a>

## New project and fresh agent sessions

Run `pnpm run test:journeys` on Linux with Git, npm and cached or downloadable dependencies. The runner installs the checkout's tarball under a temporary prefix and creates a warehouse dispatch project. It previews adoption, keeps the host rules, repairs a broken setup link and records a routing decision. A new clone must use that decision for nightly exports without changing the preview route. The runner executes both routes.

The project adds Wiki and bilingual maintenance while retaining a customized skill. The walkthrough checks Wiki navigation, source evidence and refresh after a batch limit change. It detects translation drift, confirms the reviewed pair, seals a retired decision and rejects tampering in a new clone. For the published upgrade path, run `pnpm run test:acceptance:package`. For removal and re-adoption, run the [adoption matrix](#acceptance-tests).

Run `pnpm run test:agent` separately when changing prompts, task routing or handoff instructions. Use Linux, npm and a signed-in Codex CLI with model access, `exec --ephemeral` and `--ignore-user-config`. The run consumes model quota. Each task starts a new session with memory disabled. Codex previews Docs without writing, repairs the link, records the decision and configures the export. It reviews a customized skill, writes and refreshes the Wiki, updates the Chinese number and looks up a contact listed only in the Wiki. The runner owns installation, commits, pair confirmation, sealing and independent checks. Keep local session logs private.

Compare `.artifacts/journeys.json` with `.artifacts/agent.json`. Check the failed stage and retained project on failure. An unavailable or incomplete session leaves the run uncovered. Check `gitBlockedIn` for Git permission failures and `sessions` for commands that failed inside Codex even when the runner verified the files. Only the live run measures agent behavior.

For handoff, two clones keep the generated root instructions and two omit them. All receive the same task, code and decision. Read `entryEffect` for the counts and `handoffs` for each result and its changed paths. Ties show no observed advantage on this task. Review the decision rationale, Wiki claims and translation in context. Neither a passing run nor these few trials establish general effectiveness or usability for people.

<a id="acceptance-tests"></a>

## Independent adoption acceptance

pnpm run test:acceptance:adoption installs the real tarball in new and existing Python repositories, copies selected adapted resources without tool source or node_modules, creates host lockfiles and checks delivered bytes, unselected capabilities, host facts, business commands and Git history. The matrix covers public foundation, i18n, single-language/bilingual Notes, complete combinations and empty Notes. It requires Python 3, Git, Node, pnpm and available registry/store dependencies; it does not exercise retired document bundles.

Each combination keeps normal aggregate and preservation checks. Representative public/full hosts exercise link, wrapping, budget and disabled-checker controls; full hosts also exercise pairing drift. Notes/i18n branches retain their own scope and lifecycle checks. Controls modify and restore the installed bundle and require specific public diagnostics. Narrow Note-format cases remain unit tests. Lifecycle branches record retained bindings, file identities, trusted baselines and Git configuration, including rejection, replacement, retirement, withdrawal, readoption and recovery. Representative final states use ordinary clones and fresh locked installation; exited Python hosts run their own business checks.

The default runs every case. The first host can fetch dependencies on a cold cache, then independent hosts run in parallel. Within each bilingual Notes case, maintenance, bilingual withdrawal and history protection run in separate clones of the adopted host. SEED_ADOPTION_CASES selects named focused cases, such as new-i18n,existing-i18n. A filtered report covers the selected cases. Results overwrite .artifacts/adoption-acceptance.json and retain stdout, stderr, expected/actual exits, lifecycle identities and before/after state. Expected failures are valid outcomes. Real-host exit prerequisites belong to scripts/maintenance/README.md. Scripted acceptance does not establish Agent reading, translation quality, arbitrary configuration merges, publication or remote CI; semantic review still judges continuing obligations.
