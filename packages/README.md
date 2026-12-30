# Packages

BelVeth Repo Seed follows the two-level `packages/<group>/<pkg>/` convention from DeepSeek Harness. Each top-level directory under `packages/` is a pure container with only a `README.md` index; concrete packages live exactly one level below it.

## Structural groups

| Group | Role |
|---|---|
| `core/` | CLI orchestration and host adoption/upgrade engine (`cli`, `adoption`) |
| `util/` | Low-level utilities shared across groups (`git`, `markdown`) |
| `test-support/` | Heterogeneous host fixtures and Fresh-Agent evaluation runner (`evals`) |
| `bundle/` | Composable user-facing install layers (`default`, `monorepo`, `web`, `oss-release`) |

## Capability groups

| Group | Packages | Default in `bundle/default` |
|---|---|---|
| `instructions/` | `root` | `root` |
| `docs/` | `conventions`, `i18n`, `site` | `conventions` |
| `memory/` | `notes`, `postmortem` | `notes` |
| `engineering/` | `guidelines`, `review`, `agent-tools`, `persistence` | `guidelines`, `review` |
| `verification/` | `gates`, `snapshots`, `benchmarks` | `gates` |
| `monorepo/` | `workspace` | — |
| `ui/` | `client-ux` | — |
| `collaboration/` | `github` | — |
| `release/` | `packaging`, `vendor` | — |

Full 1:1 mapping against DeepSeek Harness (`a27af8b272`): [docs/dsh-mapping.md](../docs/dsh-mapping.md) and [scripts/dsh-watchlist.yaml](../scripts/dsh-watchlist.yaml).
