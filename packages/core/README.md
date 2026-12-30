# Core Packages

Runtime orchestration and host lifecycle packages for BelVeth Repo Seed v2.

| Package | Role |
|---|---|
| [`adoption/`](adoption/src/index.ts) | Host probe, `.agents/repo-seed.yml` & lockfile schemas, three-zone `init`/`upgrade` planner, and `doctor` |
| [`cli/`](cli/src/index.ts) | Command-line entrypoint (`init`, `add`, `upgrade`, `lint`, `change-scope`, `doctor`) |
