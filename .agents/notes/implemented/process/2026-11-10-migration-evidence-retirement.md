# Agent Note: Retire working-tree migration evidence

Status: implemented

English | [中文](2026-11-10-migration-evidence-retirement.zh.md)

## Problem

Completed source imports leave 891 originals, adaptation patches and acceptance artifacts in the working tree. They occupy 91,228,550 bytes and require a separate hash-verification workflow even though current CLI behavior does not consume them. Removing the copies without retaining their revision and repairing citations would lose practical access to the evidence.

## Decision

Retain all three trees in commit 511e68abda0a203c1a57ac2e425d5220eb2a220f and remove migration/upstream, migration/patches and migration/records from the current working tree. The [migration entrance](../../../../docs/records/source-import/README.md#archive) owns local reading, temporary export and historical-link metadata. Every historical citation retains its fixed revision, original repository path and original fragment where present. Git history is retained without rewriting it.

The old verify-migration command, implementation and working-tree mutation acceptance are retired together. Current source development needs no import hashes or refreshed patches. Source licenses, NOTICE, attribution, delivered resources and current CLI behavior remain unchanged. The [workspace acceptance](../../../../packages/repo-seed/tests/workspace-acceptance.ts) makes the archive commit a real ancestor and checks historical citations and readable originals, patches and reports after an ordinary clone. Its local output belongs to the CLI test artifacts directory.

Notes retain their separate current archive manifest, trusted-baseline verification and lifecycle acceptance. No sealed Note is changed, moved or deleted. The [source-history decision](2026-11-10-source-import-documentation-home.md) owns the entrance and two retained designs under docs/records/source-import, and Git-only storage of ledgers and completed designs at 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23. Dates, status, historical bytes and coverage limits retain their meaning. The original three trees remain pinned to 511e68abda0a203c1a57ac2e425d5220eb2a220f. New engineering evidence belongs in [project records](../../../../docs/records/README.md).

This decision partially supersedes working-tree evidence storage and checking in [source-import closure](2026-11-09-source-import-closure.md), [material organization](2026-09-17-migration-material-organization.md) and [project documentation ownership](2026-11-09-project-documentation-ownership.md). Their source cutoff, attribution, topic grouping, acceptance limits and project-versus-delivery ownership remain useful. All three stay active and cross-linked; no Note qualifies for archival or consolidation.

## Alternatives considered

**Keep frozen working-tree copies:** preserves direct filesystem access but retains a large corpus and its dedicated maintenance after the import is complete.

**Delete the material and its checks without an archive entrance:** removes the files while breaking citations and leaving readers unable to identify or recover the evidence used by existing decisions.

**Introduce a separate compressed archive and restoration tool:** retains another stored representation and a custom retrieval workflow. Existing Git history already supplies immutable objects and standard reading and export commands.

## Consequences

The checkout loses the three trees and their dedicated checker. Historical access requires the pinned commit to be available; shallow checkouts must obtain that history before reading it. Full-history clones preserve the archive through ancestry. The deletion does not imply a proportional reduction in Git clone size. The [acceptance record](../../../../docs/records/migration-retirement/acceptance.md) owns PDCA, full-byte export comparison, reference checks, preservation and independent review evidence. Existing unrelated work is excluded from the commit.
