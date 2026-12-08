---
description: Read, author and review portable Open Knowledge Format documents, provenance and validation results.
---

# Open Knowledge Format contract

## Summary

Use Markdown files, YAML frontmatter and standard links to keep knowledge portable and inspectable. This project-level contract describes [OKF v0.2](https://github.com/GoogleCloudPlatform/open-knowledge-format/blob/ad30107c31c06aec8a7d5636e0d1058118604e6f/SPEC.md) and the judgment needed to maintain it. Read and write with native file tools; run the [checks](#checks) after edits. Wiki and Notes add domain requirements to the shared format. Notes use `type: Decision` and a separate `decision_status` field in their own authoring rules.

## Contents

- [Format and metadata](#format-and-metadata)
- [Provenance and authoring](#provenance-and-authoring)
- [Reading and maintenance](#reading-and-maintenance)
- [Checks](#checks)

## Format and metadata

- A bundle is a directory tree of `.md` files. Each non-reserved file describes one concept; its path without `.md` is its ID. OKF consumers read `.md`, not `.mdx`.
- Each concept requires parseable YAML frontmatter with a non-empty string `type`. No other field is always required. Types form an open vocabulary: consumers accept unfamiliar types and metadata.
- Use standard Markdown links for relationships. OKF permits broken links and a missing index; domain contracts may require more complete navigation.
- `index.md` and `log.md` are reserved at every level; use these lowercase filenames. An index normally has no frontmatter; only the bundle-root index may declare `okf_version: "0.2"`.
- Log entries are newest first. Their headings begin with an ISO date: `## YYYY-MM-DD: Summary` or, when no summary is needed, `## YYYY-MM-DD`.

## Provenance and authoring

Make each concept the smallest useful link or citation target. Choose a stable, descriptive type; `Document` is a generic fallback. Add `title`, `description`, `resource` and `tags` only when they convey real information. Do not invent facts, relationships, resources, sources, verification or history; leave missing knowledge explicit.

Record provenance in `sources`. Connect claim-level citations with matching `sources[].id` values and Markdown footnotes. `generated` identifies who produced content; `verified` identifies who confirmed it. These are separate actions, and missing verification means unverified content, not invalid content. Use exact lowercase `human:` and `process:` actor prefixes when applicable.

Every provenance timestamp is an ISO 8601 datetime with an explicit UTC offset, such as `stale_after: 2026-12-31T00:00:00Z`. This applies to `generated.at`, `verified[].at`, `stale_after`, `sources[].last_modified`, and both bounds of a shared or per-source `usage_window`. Never use bare dates or offsetless times for those fields. Log entry headings use the plain date form described above.

Treat `status: deprecated` and an expired `stale_after` as trust signals, not validation errors. For `type: Attested Computation`, follow the declared runtime and parameters; do not rewrite the sanctioned computation.

## Reading and maintenance

Start with the nearest `index.md` when present, or the bundle's declared navigation entry, inspect frontmatter and follow only links relevant to the task. Prefer current, verified sources while tolerating unknown types and incomplete links. If the bundle contradicts an assumption, use its evidence; if knowledge is missing or inconsistent, say so.

Write durable discoveries back to the relevant concept and authored enumerations. When the bundle uses a log, record durable changes truthfully according to that log's scope and dated-entry conventions. Read legacy `timestamp` and body citations, but prefer v0.2 `generated.at` and `sources` when updating a concept. Migrate only provenance supported by real evidence.

## Checks

Run `repo-seed lint --project <project>` after edits, replacing `<project>` with the project root. Built-in OKF rules are the baseline for managed knowledge; project JSON Schemas add domain field constraints through the project's `.agents/repo-seed-config.yml`. Built-in field definitions ship with the CLI; no service-generated schema directory is required.

| Exit | Meaning | Required response |
|---|---|---|
| `0` | Checks completed without findings | Review the semantic and navigation requirements separately |
| `1` | Document findings | Correct the findings and rerun |
| `2` | Configuration or execution failure | Resolve the failure; this is not a clean result |

The Wiki check covers metadata, reserved files, body structure, Markdown formatting and MDX portability. The finite `checks` selection can also enable public document links, Notes and bilingual pairing; each uses its declared host scope. Lint does not render diagrams, generate indexes or establish factual truth. Indexes and logs are authored files; their links, recorded actions and verification claims need review.

Wiki rules, procedures and templates live under the project's `.agents/references/wiki/`. Knowledge lint checks the configured content tree. Check reference links and delivery through the project's documentation and resource checks. This Markdown contract guides people and Agents. Executable checks use the built-in rules and configured JSON Schemas.
