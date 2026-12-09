---
description: "Explain globally installed Repo Seed commands and repository-owned guidance that remains readable after a clone."
---

# Portable Repo Seed adoption

English | [中文](portable-adoption.zh.md)

## Summary

With a global installation, a maintainer runs `repo-seed init` in a Git repository and commits the resulting guidance. Contributors can read it after cloning. To run the checks, install Repo Seed on the second machine and run `repo-seed lint` in the clone.

## First adoption

The target flow assumes a repository with at least one trusted Git commit.

```sh
npm install -g @belveth/repo-seed
repo-seed init
repo-seed lint
```

Install once per machine. Run `init` in each project. For a new project on the standard distribution, plain `init` selects Docs and Notes so the user can record a decision and check the files immediately. Preserve existing module selections. Keep explicit selections available, including `--checks docs` for documentation-only use and the existing Codebase Wiki pack selection.

Use `init --dry-run` to preview. If Notes is selected without a usable Git baseline, `init` explains how to proceed before creating files. The material projection checks that packaged links point to planned files or documented project-owned files. Package acceptance checks anchors in the delivered files. `lint` reports broken links and other findings in the host's existing documents.

## Ownership and links

The repository owns `AGENTS.md`, adopted instructions, decisions, and their Git history. The installed package owns the executable and the source versions of those instructions. A project that needs a pinned tool version can still install Repo Seed as a development dependency and invoke it through its npm scripts or documented check.

Use the same projection for global and project-local callers. A link in adopted instructions points to a file delivered to the project or a documented project-owned file. Repo Seed's implementation stays in its source and package. Put operational steps, such as how to seal a Note, in the relevant delivered reference. Explain public rules directly when a source-code link merely identifies the checker that enforces them.

Keep adoption planning in [the existing CLI flow](../../cli/main.ts). The [material projection](../../modules/adoption/src/materials.ts) resolves each bundled link against the planned files and reports an unresolved operational link with its source path. Recompute bilingual records from the delivered bytes. [Host guidance](../../cli/builtins.ts) names the public `repo-seed` command for adopting projects. Update examples and verification to use that same contract.

Keep bilingual Git merge registration explicit. Deliver its instructions alongside the bilingual maintenance guide. Validate any revised registration separately with a real merge, including how an unavailable executable leaves the conflict for review.

## Existing projects

Use the existing adoption comparison to review new reference copies. Use the root instruction preview to review changes to the marked block in `AGENTS.md`. Keep project policy, custom edits, decisions, and sealed archives. If a project's current instructions still use the project-local package path, finish reviewing and applying the portable links before removing that dependency. Review and confirm both languages when updating customized paired guidance.

This revises the local-source-link assumption and the first-use default in the [adoption decision](../../.agents/notes/implemented/architecture/2026-11-13-user-journey.md). The [root integration decision](../../.agents/notes/implemented/architecture/2026-11-13-root-agent-entry.md) still governs the author's project text and the review of a differing marked block.

## Evidence and acceptance

Published 0.1.0 writes links to the adopting project's package installation. In a scratch repository with a global CLI and no project dependency, Docs and Notes initialization reported success and the next `lint` reported missing link targets.

A throwaway prototype moved operational guidance into the delivered references, used the public command in root instructions, and selected Docs and Notes by default. Both the default flow and the explicit full module combination passed `lint` in a new repository and in an ordinary clone. The clone used a second global installation at a different prefix and had no project `node_modules`. A second sketch copied the immediate package link targets into the repository. Its copied guide still linked to additional package files, which would extend the copied content.

The [package acceptance](../../tests/acceptance/package.ts) exercises default and explicit full adoption through the packed CLI. The [global adoption fixture](../../tests/acceptance/adoption/portable-global.ts) checks adopted links in a fresh clone, then runs `lint` from a second global prefix. It checks no-write failures for a missing Git baseline, repeat initialization, a reviewed upgrade from the published 0.1.0, and a Git merge after removing the old local dependency. [Bilingual merge tests](../../modules/i18n/tests/translation-pairing-merge.spec.ts) exercise conflict recovery when the executable fails.
