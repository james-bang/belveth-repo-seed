# Agent Note: Single root package

Status: proposed

English | [中文](2026-11-12-single-root-package.zh.md)

## Problem

A one-product repository maintains two package manifests, a workspace self-dependency and forwarding commands. The directory boundary adds path and documentation ownership work while the installed package already has an explicit delivery allowlist.

## Proposal

Follow the [approved root-package design](../../../../docs/designs/2026-11-12-single-root-package.md). Move the product to root, keep one manifest and type-check project, preserve check names without workspace recursion, and bind only shared references/Skills through root aliases. Host configuration, actual Notes and frozen history stay real. Root project instructions and private material do not ship.

This partially refines the [package decision](../../implemented/architecture/2026-09-23-legacy-package.md) and [shared-source decision](../../implemented/architecture/2026-11-12-shared-assets-ownership.md). Their independent installation, host ownership, shared-source identity, write restrictions, lifecycle and recovery rationale remain active. Neither is fully superseded or archived by changing the checkout layout.

## Alternatives considered

**Keep a single-package workspace:** retains duplicate manifests and path forwarding without a second product. **Move code but keep separate runtime manifests:** preserves the ownership ambiguity. **Copy root host instructions into the package:** distributes this project's data references to unrelated hosts. One root product manifest and an explicit publication allowlist preserve the actual boundary.

## Acceptance criteria

Execute batches 0–2 with independent review and scoped commits. Verify root install/build, all relevant tool and documentation checks, installed regular resources, ordinary clone recovery, unchanged scenario identities, original snapshot refs and frozen/notice bytes through mapped license locations.

## Verification

Batch 1 moved runtime source without changing its bytes and preserved all 61 shared/Wiki delivery paths and bytes. Root pnpm 11.7.0 frozen install, build, types, 161 Node tests, 274 domain tests and real package acceptance passed with no skips. The installed README links resolve and repository-owned material is excluded. Recursive package discovery reports only the root product. Review restored raw historical cleanup evidence and updated stale active responsibility facts.

## Risks

Root and package README, AGENTS and license files have different responsibilities despite matching filenames. Root test:all can recurse if child delegation survives. Installation policy must remain effective without package registration; ignored reports must survive moving their directory. Executed platform evidence does not establish real Agent behavior or untested platform support.
