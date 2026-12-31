# docs/AGENTS.md — Documentation Standard

Follow One Home per Fact across all documentation in `belveth-repo-seed`, modeled after DeepSeek Harness `docs/AGENTS.md`.

## Tier Taxonomy (One Home per Fact)

| Tier | Owns | Does NOT belong here |
|---|---|---|
| Root [AGENTS.md](../AGENTS.md) | Standing orders an agent needs in every session (commands, invariants, links) | Tutorials, catalogs, changelogs, or rationale restated from linked docs |
| [docs/AGENTS.md](AGENTS.md) | Documentation tiers, writing rules, and doc-budget hygiene | Repo-wide engineering rules already in root `AGENTS.md` |
| [README.md](../README.md) / [README.zh.md](../README.zh.md) | Product overview, quick start, and top-level navigation | Exhaustive CLI flag matrices or contributor internals |
| [docs/architecture.md](architecture.md) | Dual-loop architecture, 3-zone adoption engine, gate runner, and hook/CI wiring | Step-by-step runbooks or per-package API details |
| [docs/cli-reference.md](cli-reference.md) | Authoritative CLI commands, flags, exit codes, `.agents/repo-seed.yml`, and built-in checks | Design rationale or contributor setup |
| [docs/development.md](development.md) | Contributor setup, adding packages, upstream DSH sync, and release pipelines | End-user adoption walkthroughs |
| [docs/testing.md](testing.md) | Unit/E2E verification, self-dogfooding, and Fresh-Agent `eval:ab` evaluation | General coding style guidelines |
| [docs/cookbook/](cookbook/README.md) | Step-by-step task guides with concrete verification steps | Architecture overviews or reference schemas |
| [docs/dsh-mapping.md](dsh-mapping.md) | 1:1 mapping from Repo Seed packages to DeepSeek Harness (`a27af8b272`) | Duplicated CLI usage docs |
| [packages/README.md](../packages/README.md) & `packages/<group>/README.md` | Workspace package group and sibling package indices | Implementation details owned by source files |

## Writing Rules

- **Document shipped reality**: verify every command, flag, exit code, and check ID against the current checkout before committing.
- **Keep links relative and valid**: use repository-relative Markdown links without hardcoded line numbers; verify with `repo-seed lint`.
- **Keep bilingual pairs synchronized**: every `*.zh.md` file must stay paired beside its English `*.md` counterpart.
- **Avoid status rot and session leakage**: state current behavior from the vantage of `HEAD`; omit chat-session narration and dead draft citations.
- **Respect doc budgets**: keep `AGENTS.md` files compact (target <= 1600, ceiling <= 2000 `tokens_approx`); relocate detail to its owning tier in `docs/`.
