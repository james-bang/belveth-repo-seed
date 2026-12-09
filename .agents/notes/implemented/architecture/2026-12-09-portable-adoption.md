---
type: Decision
title: "Portable Repo Seed adoption"
decision_status: implemented
---

English | [中文](2026-12-09-portable-adoption.zh.md)

## Problem

Contributors need to read adopted guidance in a fresh clone regardless of where Repo Seed is installed. Published 0.1.0 wrote links to the adopting project's package installation. In a scratch repository with only a global CLI, Docs and Notes initialization reported success, then `lint` reported missing link targets.

## Decision

The repository owns `AGENTS.md`, adopted guidance, decisions, and their Git history. The package owns the executable and the source files for that guidance. The same projection handles global and project-local installations. It adapts packaged links to planned project files or documented project-owned files and reports the source path if a required link cannot resolve. Repo Seed's implementation stays in its source and package. Delivered references carry procedures such as sealing a Note and state public rules directly when a source link would only identify the checker. See the [material projection](../../../../modules/adoption/src/materials.ts) and the [Notes archive reference](../../../../modules/notes/assets/references/notes/archiving.md).

The [CLI initialization flow](../../../../cli/main.ts) preserves existing module selections. On a fresh project with the standard distribution, plain `init` selects Docs and Notes so the maintainer can record a decision and run checks immediately. The CLI keeps explicit selections, including `--checks docs` for documentation checks alone and `--pack codebase-wiki` for the Codebase Wiki Pack. With Notes selected, a missing Git worktree or usable baseline causes `init` to explain the next step before writing files. `init --dry-run` previews adoption. `lint` reports broken links and other findings in the host's existing documents.

Projection recomputes bilingual pairing records from the delivered bytes. [Host guidance](../../../../cli/builtins.ts), quick-start examples, and portable acceptance use the public `repo-seed` command in adopting projects. The bilingual maintenance materials include explicit Git merge-driver registration. Changes to registration require separate verification with a real Git merge, including whether an unavailable executable leaves the conflict for review. See the [registration procedure](../../../../modules/i18n/assets/references/i18n/merge-setup.md).

## Alternatives considered

**Copy the files directly referenced by package links.** A sketch copied the immediate targets into the repository. The copied guide still linked to other package files, so the set of copied files would keep growing.

## Consequences

Maintainers can install Repo Seed globally once per machine, initialize each project, and commit the resulting guidance. Contributors can read it after cloning and install Repo Seed on their machine to run `repo-seed lint`. A project can still pin its tool version with a development dependency and run it through an npm script or its documented check. See the [quick start](../../../../README.md) and [installation guide](../../../../docs/user/README.md#install-details).

Upgrades use the existing resource comparison for static copies and the root instruction preview for the marked `AGENTS.md` block. Maintainers review changes and retain project policy, custom edits, decisions, and sealed archives. Before removing an old project-local dependency, maintainers review and apply portable links and update any old merge-driver registration. Updates to customized bilingual guidance require reviewing and confirming both languages. The [installation guide](../../../../docs/user/README.md#upgrade-from-0-1-0) gives the upgrade steps.

This decision supersedes the package-local link assumption and first-use defaults in the [task-oriented adoption decision](2026-11-13-user-journey.md). The [root integration decision](2026-11-13-root-agent-entry.md) still governs preservation of host text and review of a differing marked block.

## Verification

A throwaway prototype moved operational guidance into delivered references, used the public command in root instructions, and selected Docs and Notes by default. Both the default and explicit full selections passed `lint` in a new repository and in an ordinary clone. The clone used a second global installation at a different prefix and had no project `node_modules`.

The [package acceptance](../../../../tests/acceptance/package.ts) exercises default adoption and the explicit full selection through the packed CLI. The [global adoption fixture](../../../../tests/acceptance/adoption/portable-global.ts) checks delivered links and anchors in a fresh clone and runs `lint` from a second global prefix. It covers failure without writes when the Git baseline is missing, repeat initialization, a reviewed upgrade from the published 0.1.0, and a Git merge after removal of the old local dependency. The [bilingual merge tests](../../../../modules/i18n/tests/translation-pairing-merge.spec.ts) cover conflict recovery when the executable fails or is unavailable.
