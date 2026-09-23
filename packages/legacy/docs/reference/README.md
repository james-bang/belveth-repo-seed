# Reference

English | [中文](README.zh.md)

Describe the system’s current composition, interfaces, behavior and constraints. Adopt this module by requiring this entry in the project AGENTS. It requires only the [public documentation rules](../AGENTS.md); existing facts keep their owners and language scope.

<a id="section-1"></a>

## Choose the document

Read the [SCHEMA](SCHEMA.md) before writing or reviewing. Create only what the project needs:

- [Architecture](architecture.md): components, cross-component flows and boundaries.
- [Subsystem reference](template.md): local interfaces, guarantees and limits.
- [Behavior reference](reference-template.md): configuration, selection semantics and examples.

An overview links local contracts instead of copying them. Small projects may need only an overview. Existing source, tests and documents remain valid fact owners; templates cannot overwrite them or supply unverified facts.

<a id="section-2"></a>

## Maintenance

Update the owning document when composition or contracts change. The project entry binds real sources, commands, navigation and checks. Report unknowns and unexecuted examples. No other content module is required.

<a id="section-3"></a>

## Shared methods

Use [documentation organization](../../.agents/skills/dsh-doc/SKILL.md), [evidence review](../../.agents/skills/dsh-doc/references/review.md) and [prose standards](../../.agents/skills/dsh-prose-standard/SKILL.md) for the current task. Supplied bilingual materials do not impose translation duties on project content.
