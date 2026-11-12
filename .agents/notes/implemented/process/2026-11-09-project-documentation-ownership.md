# Agent Note: Project documentation and delivered rules

Status: implemented

English | [中文](2026-11-09-project-documentation-ownership.zh.md)

The [evidence retirement decision](2026-11-10-migration-evidence-retirement.md) owns current storage of historical source artifacts in Git; this decision retains project-versus-delivery ownership.

## Problem

Root docs aliases CLI rule assets, so the apparent project documentation directory actually edits material delivered to other projects. The MVP product design also lives among source-import designs. Briefing's fixed terminology path requires that alias even though terminology and project pages have different owners.

## Decision

[Root docs](../../../../docs/README.md) is a real directory for BelVeth's implemented architecture and product designs. [CLI assets](../../../../packages/repo-seed/assets) remain the editable source of delivered rules and templates. The [source-import entrance](../../../../docs/records/source-import/README.md) links two retained historical designs and version-specific Git evidence; the [source-history decision](2026-11-10-source-import-documentation-home.md) owns that storage boundary. The [MVP design](../../../../docs/designs/2026_10_16-01-BelVeth-MVP知识维护设计.md) keeps its original content, accepted-design status and implementation limits; navigation follows its new location. Its existing Chinese-only format has an explicit pairing exemption. The [MVP proposal](../../proposed/architecture/2026-10-16-belveth-mvp-integration.md) remains proposed.

The unified configuration explicitly selects terminology and template inputs through i18n.terminology and i18n.prompt. Without overrides, Agents and tools read .agents/references/i18n/terminology.md and .agents/references/i18n/translation-prompt.md. Briefs read only the selected terminology; prompt checks read both. Selected read-only inputs may use project-internal aliases; missing, external, dangling and cyclic paths fail without replacement. Configuration and resource writes still reject symlinks. The [shared-ownership decision](../architecture/2026-11-12-shared-assets-ownership.md) owns this confinement and the local aliases. Input selection does not change seed destinations. The separate repository delivery check materializes package assets at their host paths and checks that temporary host. The [shared i18n resource decision](../architecture/2026-11-11-i18n-resource-ownership.md) owns these input/default-path clauses and their migration; this decision retains project-versus-delivery ownership.

The shared documentation standard ships under .agents/references/documentation-standard.md so the host can use docs/AGENTS.md for its own subtree instructions. The host root links the shared standard and identifies local rules.

Project pages and delivered sources have separate Markdown and bilingual scope entries. Root project rules and the preserved Chinese design are explicit format exemptions. Clone recovery checks real project docs and its confirmed history; it does not depend on a docs directory alias.

This decision limits the [migration organization decision](2026-09-17-migration-material-organization.md) to source-import designs and migration evidence. Its topic grouping, historical preservation and version-bound validation remain useful. The [unified CLI decision](../architecture/2026-11-09-unified-knowledge-cli.md) retains resource ownership and host protection. Neither Note is fully superseded or eligible for archival.

## Alternatives considered

**Copy all delivered rules into project docs:** this preserves the ownership ambiguity and duplicates maintained prose.

**Keep the directory alias and put project pages elsewhere:** the conventional documentation entry still presents templates as this project's explanation.

**Introduce general resource relocation configuration:** this adds delivery and link-rewriting policy beyond selected terminology/template inputs. Exact input fields and the existing project selector cover these consumers.

## Consequences

Maintainers can edit project explanations without changing host templates. Direct consumers of the old alias must use canonical assets or real project pages. Hosts using old i18n defaults must follow the [CLI migration instructions](../../../../packages/repo-seed/README.md#i18n-materials); explicit fields can retain customized old inputs. Frozen sources, historical patches, sealed Notes and raw evidence keep their bytes. The [execution record](../../../../docs/records/source-import/README.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fdocumentation-ownership%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/documentation-ownership/acceptance.md") owns PDCA, independent review and executed results.
