# Agent Note: Independently installable legacy tools

Status: implemented

English | [中文](2026-09-23-legacy-package.zh.md)

## Problem

Independently installed documentation tools need to locate host configuration, files and Git without treating the installation directory as the project. Reusable rules also need a delivery boundary that preserves host ownership and repository history.

## Decision

`@belveth/legacy` exposes `bv-legacy`. Tools stay in the installed package; users or Agents manually copy selected rules, Skills, templates and configuration. The [full design](../../../../migration/designs/completed/2026_09_23-03-Legacy独立包与手动接入设计.md) owns delivery, commands, paths and acceptance.

Package resources are separate from host content, writes and Git operations. Existing configuration formats and tool behavior remain supported. Runtime dependencies and executable artifacts ship in the package; repository Notes and migration evidence do not. The CLI runs without legacy, while repository maintenance uses it through the workspace.

Bilingual history belongs to authored package files. Generated root documentation aliases are excluded from pairing maintenance, while source pairing and Markdown link checks remain enabled. Root Skills and Notes rules are manually synchronized host material copies; actual Notes and frozen archives retain their root ownership.

This decision partially supersedes source-location and delivery-shape clauses in the [script responsibility decision](../process/2026-09-22-script-responsibility-layout.md) and [maintenance ownership decision](../process/2026-09-21-capability-maintenance-ownership.md). Their independent responsibility, provenance and lifecycle rationale remains active. The [headless framework proposal](../../proposed/process/2026-09-22-open-knowledge-headless-reuse.md) owns a separate integration direction; packaging legacy does not implement its plugins or merge tools into `bv`. No existing Note is fully superseded or eligible for archival.

Reusable instructions invoke tools through `bv-legacy`; the project entry binds aggregate checks through `pnpm run`. Configuration and actual Notes belong to the host. Delivered source links point into `node_modules/@belveth/legacy`, while repository implementation records link to `packages/legacy` or `migration`. Pairing examples name the host copy after material generation. Author changes in the package, then build and manually synchronize the root copies; sealed history retains its original text.

Host manifests live in `.belveth/legacy/`, with paths still relative to the host root and no fallback to former locations. Installed tool guides and fixtures remain in the package; adopting legacy does not require a host `scripts/` directory. The [host configuration design](../../../../migration/designs/completed/2026_09_23-06-Legacy宿主配置与根scripts移除设计.md) owns this boundary.

The root workspace declares only its own tool dependency and migration toolchain: `@belveth/legacy`, `tsx`, `typescript` and `@types/node`. Package parsing and test dependencies belong to their consuming packages. Root TypeScript options are independent of legacy, and package acceptance aliases delegate to package commands. Capability exit preflight keeps the caller working directory so relative host arguments retain their meaning.

DSH provenance is a completed source import. NOTICE and licenses retain upstream identity and adopted commits; frozen migration entries retain the original evidence. Current legacy and workspace files no longer have to match DSH target hashes or regenerate adaptation patches. Git history, decisions and tests own subsequent development; deliberate future upstream imports record their own provenance. This partially supersedes the ongoing target-tracking duties in the [migration organization](../process/2026-09-17-migration-material-organization.md) and [maintenance ownership](../process/2026-09-21-capability-maintenance-ownership.md) decisions. Their historical preservation and ownership rationale remains active. CLI/OpenKnowledge provenance is unchanged.

## Alternatives considered

**Historical archive only:** does not preserve operational use.

**Execution only inside the seed checkout:** does not provide independent installation.

**Copy tools and materials into every host:** permits source ownership but makes tool upgrades and dependency maintenance manual. Installed tools better fit independent reuse.

**Automated adoption commands:** require selection, write and conflict semantics outside independent packaging. Manual adoption preserves module selection.

## Verification

[Package and lifecycle evidence](../../../../migration/records/legacy-package/20260923-acceptance.md) records independent installation, manual adoption, language variants and failure cases. The [final integration record](../../../../migration/records/legacy-package/20260923-final-acceptance.md) verifies source pairing and historical recovery in a real clone that preserves generated aliases and does not inherit private snapshot refs.

[Host configuration acceptance](../../../../migration/records/legacy-package/20260923-host-config.md) records the new manifest locations, installed guide links and adoption without a host scripts directory.

## Consequences

Changing paths requires coordinated updates to source and copied materials; completed DSH provenance stays frozen. Workspace-only checks cannot establish that runtime dependencies and resources reach installed users; tarball and clone checks protect that boundary. Runtime commands leave the installed package unchanged. Historical evidence and frozen Notes remain protected. Copied host materials require manual review and merging when tool versions change.
