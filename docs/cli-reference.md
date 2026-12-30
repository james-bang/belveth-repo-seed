# CLI & Configuration Reference

## Installation

### From npm (Node.js 24+)

```sh
npm install -g @belveth/repo-seed@next
```

### Standalone Native Binary (No Node.js required on target hosts)

Build from source on Linux, macOS, or Windows (requires Node.js 26+ on the build machine):

```sh
pnpm run build:binary
# Produces dist/repo-seed (or dist/repo-seed.exe on Windows)
```

## Global Options

Every command accepts:

- `--project <dir>` — target repository directory (default: current working directory)
- `--json` — emit machine-readable JSON output
- `-V, --version` — print CLI version (`0.2.0-alpha.0`)

## Exit Codes

| Code | Meaning |
|---|---|
| `0` | Command succeeded (or all checks passed) |
| `1` | Check findings, failed gate step, doctor error, or unresolved file conflict |
| `2` | Invalid arguments, unknown package/bundle/check ID, missing `.agents/repo-seed.yml`, or invalid Git ref |

## Commands

### `repo-seed init`

Probe the host repository (read-only) and install selected bundles or packages.

```sh
repo-seed init [--bundle <names>] [--packages <ids>] [--public-content] [--dry-run]
```

- `--bundle <names>`: comma-separated bundles (`default`, `monorepo`, `web`, `oss-release`; defaults to `default`).
- `--packages <ids>`: comma-separated capability package IDs (e.g. `instructions/root,docs/conventions`).
- `--public-content`: enable `seed-public-content-check` inside `docs/conventions`.
- `--dry-run`: preview planned operations without writing files.

### `repo-seed add <target>`

Add an overlay bundle (`bundle/monorepo`, `bundle/web`, `bundle/oss-release`) or individual package (`docs/i18n`, `memory/postmortem`, etc.) to an already initialized repository.

```sh
repo-seed add <target> [--dry-run]
```

### `repo-seed upgrade`

Upgrade managed Skills and slotted `AGENTS.md` blocks without overwriting `.agents/repo-seed.yml` or host-owned files.

```sh
repo-seed upgrade [--dry-run] [--advise]
```

- `--advise`: report upstream starter changes available for host-owned files without modifying them.

### `repo-seed lint [path]`

Run built-in repository harness checks registered by active packages.

```sh
repo-seed lint [path] [--base <commit>] [--cached] [--check <ids>]
```

- `path`: optional project-relative file or directory scope.
- `--base <commit>`: trusted pre-change Git commit for `archived-agent-notes`.
- `--cached`: inspect staged Git index entries (`git ls-files` / `git show`) for index-aware checks (`translation-pairing`, `rescope-vendor`).
- `--check <ids>`: comma-separated subset of active check IDs to execute.

### `repo-seed gates`

Run built-in harness checks together with configured host native commands (`lint`, `test_unit`, `verify_entry`).

```sh
repo-seed gates [--mode fast|ci|full] [--base <ref>] [--auto-base] [--path <path>] [--dry-run] [--fail-fast]
```

- `--mode fast` (default): runs built-in checks + host `lint` & `test_unit` (skips host commands when verified change scope is docs-only; skips `verify_entry`).
- `--mode ci`: runs built-in checks + all configured host commands (`lint`, `test_unit`, `verify_entry`).
- `--mode full`: runs everything unconditionally regardless of change scope.
- `--auto-base`: resolves outgoing push base in order: `PRE_COMMIT_FROM_REF` -> widest behind ref across `@{upstream}` and `refs/remotes/*/<current|default>` -> local `<default_branch>` (never truncates to `HEAD~1`).

### `repo-seed wire [target]`

Non-destructively wire Git hooks and GitHub Actions CI from active package contributions.

```sh
repo-seed wire [hooks|ci|all] [--hooks auto|lefthook|pre-commit|none] [--ci github|none] [--dry-run] [--force]
```

- `--hooks auto` selects existing `lefthook.yml` or `.pre-commit-config.yaml`; if none exists, chooses `pre-commit` for pure Python repos and `lefthook` otherwise.

### `repo-seed change-scope`

Report committed diff paths (`--no-renames`, preserving both old and new paths on `git mv`) plus `staged`, `unstaged`, and `untracked` layers as JSON.

```sh
repo-seed change-scope --base <ref> [--head <ref>]
```

### `repo-seed doctor`

Diagnose unconfigured host command slots, missing artifacts, managed-file drift, unknown package IDs, and broken client symlinks.

```sh
repo-seed doctor
```

## Configuration (`.agents/repo-seed.yml`)

```yaml
schema_version: 2
host:
  stack: [python]                  # typescript | python | rust | go | cpp | generic
  topology: single-package         # single-package | multi-module | monorepo
  app_kind: [cli]                  # cli | library | service | web-ui
  default_branch: main
  clients: [claude-code, codex]
  commands:
    install: { status: configured, cmd: "pip install -e ." }
    lint: { status: configured, cmd: "ruff check ." }
    test_unit: { status: configured, cmd: "pytest" }
    verify_entry: { status: unconfigured, reason: "Specify the real user-facing entry command" }
  existing_homes:
    docs: docs
    decisions: docs/adr            # auto-reused if present
    hooks: pre-commit
bundles: [default]
packages:
  - instructions/root
  - docs/conventions
  - memory/notes
  - engineering/guidelines
  - engineering/review
  - verification/gates
options:
  public_content: false
  notes_mode: existing-adr         # agents-notes | existing-adr
checks:
  docs_include: ["README*.md", "AGENTS.md", "docs/**/*.md", ".agents/**/*.md"]
  docs_ignore: [".agents/notes/archived/**", "**/node_modules/**"]
  budgets:
    - path: AGENTS.md
      target: 1600
      ceiling: 2000
      unit: tokens_approx          # tokens_approx | words | chars
```

## Built-in Checks (22 Total)

| Package | Check IDs |
|---|---|
| `instructions/root` | `doc-budgets` |
| `docs/conventions` | `markdown-links`, `doc-refs`, `doc-standard-tests` |
| `docs/i18n` | `translation-pairing` (supports `--cached`) |
| `docs/site` | `mermaid` |
| `memory/notes` | `agent-note-classification`, `agent-note-format`, `archived-agent-notes` |
| `memory/postmortem` | `postmortem-structure` |
| `engineering/persistence` | `persistence-changes` |
| `verification/snapshots` | `snapshot-guard` |
| `verification/benchmarks` | `benchmarks-baseline` |
| `monorepo/workspace` | `package-paths`, `doc-ownership`, `subsystem-pages`, `package-licenses` |
| `ui/client-ux` | `css-selectors` |
| `collaboration/github` | `pr-template` |
| `release/packaging` | `upgrade-guides`, `packed-manifest` |
| `release/vendor` | `rescope-vendor` (supports `--cached`) |
