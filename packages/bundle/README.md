# Bundle Packages

Composable user-facing install layers mirroring DSH `packages/bundle/`.

| Package | Role |
|---|---|
| [`default/`](default/src/index.ts) | Default minimal repository harness bundle installed by `repo-seed init` (6 core capability packages) and package/bundle registry |
| [`monorepo/`](monorepo/src/index.ts) | Monorepo workspace overlay (`monorepo/workspace`) |
| [`web/`](web/src/index.ts) | Web & desktop client overlay (`ui/client-ux` + `verification/snapshots`) |
| [`oss-release/`](oss-release/src/index.ts) | Open-source collaboration & release overlay (`collaboration/github` + `release/packaging` + public-content check) |
