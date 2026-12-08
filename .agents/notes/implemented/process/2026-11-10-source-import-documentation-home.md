---
type: Decision
title: "Source-import documentation ownership"
decision_status: implemented
---

English | [中文](2026-11-10-source-import-documentation-home.zh.md)

## Problem

Completed imports leave ledgers, historical designs and a separate root documentation entrance after their working-tree evidence has retired. Deleting these documents without checking their decisions would strand rationale or erase acceptance obligations; moving every historical plan into current product designs would imply authority it does not have.

## Decision

[Source-import records](../../../../docs/records/source-import/README.md) own one bilingual historical entrance. The root migration directory is absent. Ledgers and the 21-design completed collection retain exact bytes at 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23; original source, patches and reports remain at 511e68abda0a203c1a57ac2e425d5220eb2a220f. Historical citations retain their exact revision, original path and fragment, with current relative navigation to the shared archive entrance. Ordinary clones retain both ancestors.

The [per-design audit](../../../../docs/records/source-import/decision-audit.json) identifies active owners for reusable methods, host ownership, Notes lifecycle, language scope, safe exit, Pack resources and installation/test boundaries. The [unified CLI decision](../architecture/2026-11-09-unified-knowledge-cli.md) also owns the delivered extraction choices previously concentrated in the plugin proposal. Detailed historical mappings, alternatives and results remain readable at their recorded revisions; current rationale is maintained in Notes and delivered contracts.

The [prerelease cleanup decision](../simplification/2026-11-12-prerelease-cleanup.md) retires working-tree designs and two obsolete proposals at af8e917. Current behavior belongs to README, architecture, source and active decisions. Real-Agent acceptance gaps in old plans remain historical facts; deleting plans does not mark them complete. The project is unpublished, without old-user upgrade or old-version support obligations.

This partially supersedes the working-tree placement clauses in [evidence retirement](2026-11-10-migration-evidence-retirement.md), [material organization](2026-09-17-migration-material-organization.md), [source-import closure](2026-11-09-source-import-closure.md) and [project documentation ownership](2026-11-09-project-documentation-ownership.md). They retain independently useful archive access, topic grouping, attribution, cutoff and project-versus-delivery rationale. None is fully superseded or eligible for archival. No active Note is deleted or archived; sealed Notes, their paths and seals remain unchanged.

The [prerelease cleanup decision](../simplification/2026-11-12-prerelease-cleanup.md) owns removal of completed plans and old-version upgrade procedures. This record retains its independent architecture, host-ownership and history rationale.

## Alternatives considered

**Keep the root migration directory:** offers direct reading of old plans and ledgers but keeps a second documentation home after the import has closed.

**Move the entire directory under docs:** removes a root entry but retains obsolete ledgers and completed plans as maintained documents, without distinguishing current decisions or open obligations.

**Delete plans without checking their surviving decisions:** removes more files quickly but can leave current choices explained only in history or imply that missing acceptance has completed. Fixed Git access and explicit current owners preserve both kinds of evidence.

## Consequences

Project documents, decision links, scan manifests and workspace acceptance use the new entrance. Historical paths inside archived content and raw results remain version-specific. Shallow checkouts need the pinned history, and a smaller checkout does not imply a proportionally smaller full clone. Source licenses, NOTICE and attribution remain delivered obligations; Notes retains its separate trusted-baseline and lifecycle checks. New imports use separately identified project records rather than reopening old ledgers.

The [execution record](../../../../docs/records/source-import/acceptance.md) owns PDCA, preservation, archive restoration, focused checks and independent review. Existing unrelated work is excluded from this change.
