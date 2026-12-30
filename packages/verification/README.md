# Verification Packages

Change-scope computation, unified gate runner, pre-push verification selection, test reliability, snapshots, and benchmarks.

| Package | Role |
|---|---|
| [`gates/`](gates/src/index.ts) | Unique owner of `change-scope`, unified gate runner, `seed-pre-push-checks`, and `seed-ci-test-reliability` |
| [`snapshots/`](snapshots/src/index.ts) | Replay snapshot rules and `snapshot-guard` check |
| [`benchmarks/`](benchmarks/src/index.ts) | Performance benchmark methodology and `benchmarks-baseline` check |
