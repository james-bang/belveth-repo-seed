---
description: "Describe current system composition, local contracts and behavior. Use this contract to create, update and review the reference types the project needs."
---

# Reference SCHEMA

English | [中文](SCHEMA.zh.md)

## Summary

Describe current system composition, local contracts and behavior. Use this contract to create, update and review the reference types the project needs.

## Table of Contents

- [Scope and ownership](#section-1)
- [Read before writing](#section-2)
- [Required information and conditions](#section-3)
- [Organization and templates](#section-4)
- [Maintenance and completion](#section-5)

<a id="section-1"></a>

## Scope and ownership

Follow the [document standard](../AGENTS.md), [evidence review](../../.agents/skills/dsh-doc/references/review.md), and [prose standard](../../.agents/skills/dsh-prose-standard/SKILL.md). This SCHEMA is a writing and review contract for people and LLMs, not a machine-parsed format. The [project entry](../../../AGENTS.md) identifies actual source, operations, tests, decision ownership, language scope and checks. Use source and tests for behavior; report missing rationale instead of inventing a record. Apply translation and pairing only within the declared bilingual scope.

Write a reference when callers need to look up a subsystem’s responsibilities, interfaces or constraints. Assign the page to the component that declares the contract, not every component that uses it. Callers link to that owner; keep cross-system composition in architecture and design trade-offs with the host’s decision records.

Before adding a page, check the existing reference and module navigation. Update the existing owner if it still fits. A new public interface requires an explicit documentation decision even if no existing excerpt changed; internal implementation details do not need an exhaustive catalog.


Use this module for an overall architecture, local subsystem contracts or behavior lookup; create only the document types the project needs. For an overview, use the [architecture template](architecture.md): define purpose, users, external boundaries, components, one real cross-component flow including failure and ownership transfer, extension points and constraints. Keep detailed interfaces with their local owner and rationale with the project decision owner. Update the overview when composition changes.

For lookup, the [reference template](reference-template.md) captures configuration, behavior, choice conditions and limits. Configuration precedence needs selection semantics and examples, not invented steps. State supported and unsupported cases, which source wins, when conditions match, invalid-input failure and diagnosis; examples do not exhaust supported behavior. Link existing task instructions for initial setup when useful, without requiring Guide adoption.

Apply the local-interface requirements below when documenting local contracts. An overview does not require an API catalog or a separate subsystem page; use the selected document type’s requirements above and verify its relevant behavior.

<a id="section-2"></a>

## Read before writing

Read the declaring source entry, public interfaces and comments, runtime implementation, relevant tests, current reference and navigation. Use interface declarations for shape, runtime code for behavior and tests for the paths actually exercised. Resolve disagreements against the current implementation; do not treat an old page as stronger evidence.

Identify the reader and the boundary before selecting excerpts. Record critical unknowns explicitly for investigation; do not infer a guarantee from a method name or a neighboring subsystem. A page with unresolved caller-critical guarantees is not complete.


<a id="section-3"></a>

## Required information and conditions

Explain purpose, excluded responsibilities, consumers, public interfaces and their source, key behavior, limitations and supported extension points. Describe inputs and outputs sufficiently for use, then explain the consequences a caller cannot safely infer from the signature.

Where relevant, cover errors and partial effects, data and resource ownership, timing and ordering, cancellation and lifecycle, concurrency and durability. These are required information when applicable, not mandatory empty headings. A pure calculation need not have a durability chapter. Explicitly state an absent capability when readers might otherwise assume it.

For example, a write operation may need to define what success means, whether failure leaves partial changes, whether callers must serialize requests, and who releases a returned resource. Check each applicable claim against its own evidence; “writes data” alone does not answer these questions.


<a id="section-4"></a>

## Organization and templates

Start with purpose and boundaries, then group contracts by the reader’s lookup needs. Use the [template](template.md) as a starting point; choose headings that fit the subsystem. Link an authoritative explanation instead of copying another owner’s catalog or architecture.

Keep necessary comments with interface excerpts so failure, ownership and timing are not lost. Clearly separate generated and handwritten regions. If the host has a generator, regenerate from its source and use its freshness check; do not hand-edit generated output. This method does not prescribe a programming language or generator.


<a id="section-5"></a>

## Maintenance and completion

Update the owning page in the same change as its contract. Assess new interfaces as well as changed ones. Moving or splitting a page also updates navigation, inbound links and applicable language versions. Checking old excerpts against source cannot detect an interface never documented.

Review whether readers can identify the correct owner and use the interface without guessing guarantees. Verify claims, examples, failure behavior and limits using the host’s applicable checks. Follow the project-selected document checks and in-scope pairing checks, and record any remaining verification gaps. Passing those checks proves neither completeness nor semantic accuracy.

## Dev Note

None.
