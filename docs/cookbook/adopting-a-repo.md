# Cookbook: Adopting a Repository

This guide walks through adopting BelVeth Repo Seed into an existing software repository (Python, Rust, Go, TypeScript, or C++) without disrupting host conventions.

## Prerequisites

- Your target repository is a Git repository (`git status` works).
- `repo-seed` CLI is available on `PATH` (via `npm install -g @belveth/repo-seed@next`, requiring Node.js 24+).

## 1. Preview Before Writing

From your repository root:

```sh
repo-seed init --dry-run
```

Inspect the planned operations:
- `AGENTS.md` uses `[create]` or `[update-slot]` (host prose outside markers is untouched).
- Managed skills land under `.agents/skills/seed-*/`.
- Host-owned configuration lands in `.agents/repo-seed.yml` and `.agents/notes/README.md`; Repo Seed never creates parallel `.agents/local/` rule copies and instead links directly to your repository's existing `AGENTS.md` and `docs/`.
- Existing `docs/adr/` directories are automatically reused instead of creating `.agents/notes/`.

## 2. Initialize & Configure Real Entry Verification

```sh
repo-seed init
repo-seed doctor
```

`repo-seed doctor` highlights any unconfigured host command slots (typically `host.commands.verify_entry`). Open `.agents/repo-seed.yml` and fill in your real user-facing verification command:

```yaml
commands:
  verify_entry:
    status: configured
    cmd: "python -m myapp --help"
```

Re-run `repo-seed doctor` until it reports `doctor: ok (no issues found)`.

## 3. Add Overlay Bundles (Optional)

Layer domain bundles or standalone packages only when your repository needs them:

```sh
# Multi-package workspaces
repo-seed add bundle/monorepo

# Web frontend or desktop UI
repo-seed add bundle/web

# Public open-source library or CLI release
repo-seed add bundle/oss-release

# Standalone opt-in capability (example: bilingual docs)
repo-seed add docs/i18n
```

## 4. Verify Locally with `lint` and `gates`

```sh
repo-seed lint
repo-seed gates --mode fast
```

Fix any reported broken links, doc-budget overruns, or source doc-ref issues.

## 5. Wire Git Hooks and CI (Non-Destructive)

```sh
repo-seed wire --dry-run
repo-seed wire
```

- On pure Python repositories, `wire` defaults to `.pre-commit-config.yaml`; install hooks with `pre-commit install && pre-commit install -t pre-push`.
- On other repositories, `wire` defaults to `lefthook.yml` (or extends an existing `lefthook.yml` via `.agents/lefthook.repo-seed.yml`); install hooks with `lefthook install`.
- GitHub Actions CI is written to `.github/workflows/repo-seed.yml`.

## 6. Commit & Upgrade Later

Commit the generated files so every developer and coding agent starts with the same harness. When a newer `@belveth/repo-seed` release ships:

```sh
repo-seed upgrade --dry-run --advise
repo-seed upgrade
```

Managed skills and the `AGENTS.md` slot refresh automatically while your `.agents/repo-seed.yml`, `.agents/notes/`, `docs/`, and prose outside the `AGENTS.md` slot remain untouched.
