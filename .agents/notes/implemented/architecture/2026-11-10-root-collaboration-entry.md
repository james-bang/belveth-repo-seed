---
type: Decision
title: "Root collaboration entry without a separate navigation README"
decision_status: implemented
---

English | [中文](2026-11-10-root-collaboration-entry.zh.md)

## Problem

A separate .agents README repeats task navigation already present in root instructions. Bilingual maintenance expands that page into three files, and every installation must deliver and check another entry without adding a distinct task. Removing it must preserve the useful task routes and existing host-owned guidance.

## Decision

[Root AGENTS.md](../../../../AGENTS.md) owns global instructions, task methods, factual owners and check commands. Root README links that entry for contributors. The .agents directory groups skills, notes and config; it has no separate navigation README in this repository or in delivered templates. Configuration lives in .agents/repo-seed-config.yml with independently validated sections and project-relative paths.

Seed does not create an .agents README. The [root integration decision](2026-11-13-root-agent-entry.md) permits first creation or bounded appending of selected methods and checks, preserving original root bytes; matching entries stay unchanged, differences require review, and --no-agent-entry retains manual integration through the [adoption procedure](../../../../docs/user/README.md#configuration-layout) and Pack snippet. Initialization preserves other existing host-owned files, including navigation READMEs, without automatic cleanup. Other confirmations, settings, licenses and frozen history remain protected.

This partially supersedes the separate navigation choice in [collaboration configuration](2026-11-10-agent-collaboration-config.md). That record stays active for root configuration ownership, independent section validation and history preservation. The domain-manifest decision retains its independent domain rationale. No Note is archived or deleted; the prior acceptance record remains an observation of its pinned source.

The [prerelease cleanup](../simplification/2026-11-12-prerelease-cleanup.md) removes old-version upgrade guidance; current entry ownership and file preservation remain applicable.

## Alternatives considered

**Keep the separate bilingual navigation:** gives people another landing page but duplicates the existing root entry and requires three maintained files.

**Keep only an English .agents README:** removes two files but retains the duplicated navigation and requires a language-policy exception without a distinct reader task.

**Delete host navigation automatically:** removes files that may contain project-specific guidance. Explicit host cleanup preserves ownership and requires valid guidance to be transferred first.

## Consequences

Contributors find task routes directly in root instructions. New installations omit the three navigation files; existing hosts retain their files until reviewed cleanup. Skills, Notes, configuration, Wiki-local contracts and capability selection keep their responsibilities. This does not make Agents automatically read instructions or establish content accuracy.

## PDCA

Plan: remove the redundant repository and template triplets, retain task routes in root instructions, update scanning and pairing scope, and prove that seed neither recreates the files nor deletes host-owned copies.

Do: synchronize seed, the Pack entrance, installation guidance, manifests and acceptance fixtures. Preserve preexisting uncommitted work through an isolated candidate and scoped staging. Preserve previous engineering evidence and sealed history byte-for-byte.

Check: the isolated candidate based on b12d443927adc80131e8e11d10400609539fbd5b passes build, type checks, documentation checks, tool regressions, real host and Wiki installation, independent workspace acceptance and four new/existing public/full adoption cases. Tool tests pass 119 Node and 270 Vitest cases; documentation checks pass 70 pairs and report 271 files checked; workspace acceptance matches all 116 expected exits. Tests verify absent generated navigation, preserved host-owned triplets and root-instruction link diagnostics.

The working-tree check for that batch passed build and type checks. Its documentation check reported two then-unconfirmed root/CLI README pairs. Ten pending work items were excluded from that batch's commit, with only the retired navigation lines removed where they overlapped. SHA-256 comparison preserves 49 license, prior engineering-record, design, runtime-example and frozen-history files. The full adoption matrix, remote CI, other systems and real Agent reading or content quality are not claimed.

Act: retain the configuration decision with an explicit partial-supersession link, and keep normal run logs in ignored artifacts rather than adding another engineering-record tree.
