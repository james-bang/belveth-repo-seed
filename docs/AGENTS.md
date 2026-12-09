# Repo Seed project documentation

This directory owns Repo Seed's current explanations; start at the [README](README.md). Follow the [shared documentation standard](../modules/writing/assets/references/documentation-standard.md). Edit rules and templates delivered to other projects in their source asset directories.

- Ground current explanations in source and executed results, and maintain the bilingual scope declared at the root. The [CLI README](../README.md) owns quick installation and the [guide](user/README.md) owns command contracts.
- Current architecture belongs in architecture.md. Detailed interfaces and persisted state belong in subsystems/. Completed plans remain in Git history; implementation and acceptance claims require source and executed evidence.
- Historical reports, source imports and completed plans remain in Git. The [documentation decision](../.agents/notes/implemented/process/2026-12-09-project-documentation-taxonomy.md) owns evidence retention. Preserve revision, original path and fragment in retained citations. Do not recreate a report archive under docs or rewrite Git history or sealed Notes. Routine runs remain in ignored .artifacts directories; lasting verification conclusions belong with their decision or PR. Current decision rationale belongs in root .agents/notes.
- A move updates valid links, check scope and pairing records together. The [project entry](../AGENTS.md) owns commands and required validation.

## Content ownership

Use the nearest owner and link shared rules instead of copying them. These are this project's documents, not additional init resources.

| Directory | Owns |
|---|---|
| [user/](user/README.md) | Installation, configuration and public command contracts |
| [cookbook/](cookbook/README.md) | Ordered task recipes with observable results |
| [core-guidelines/](core-guidelines/README.md) | Design rules for changing Repo Seed |
| [defensive-patterns/](defensive-patterns/README.md) | Artifact-specific defect checks used in review |
| [subsystems/](subsystems/README.md) | Interface semantics and current persisted formats |
| [persistence-changes/](persistence-changes/README.md) | Actual format changes and compatibility evidence |
| [upgrade-guide/](upgrade-guide/README.md) | Version-specific actions required of existing users |
| [postmortem/](postmortem/README.md) | Observed incidents, causes, detection gaps and prevention |

Upgrade pages use the selected `kind: upgrade-guide` format rather than the ordinary Summary/Contents wrapper. Incident reports keep incident-specific headings and evidence chronology. Their navigation pages use the shared documentation structure. Do not fabricate format changes or incidents to populate a directory. Decision rationale remains in Agent Notes.
