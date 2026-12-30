# Util Packages

Low-level utilities shared across Repo Seed groups.

| Package | Role |
|---|---|
| [`git/`](git/src/index.ts) | Sandbox-safe Git subprocess runner shared by `core/adoption`, `verification/gates`, and `scripts/sync-dsh.ts` |
| [`markdown/`](markdown/src/index.ts) | Single `mdast` Markdown link extractor, frontmatter parser, and CJK/English budget counter |
