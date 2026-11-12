# Review criteria

## Summary

Review documentation by whether a reader completes an outcome, not by whether every template heading exists. Verify prose against code and tests, preserve exact contracts, and keep package READMEs useful to consumers while exposing enough implementation detail for maintainers. Run current repository gates. Use the neutral example below to calibrate structure.

## Table of Contents

- [Newcomer test](#newcomer-test)
- [Evidence review](#evidence-review)
- [Package README review](#package-readme-review)
- [Reference example](#reference-example)
- [Verification](#verification)
- [Dev Note](#dev-note)

## Newcomer test

A professional engineer with no repository context should answer the following after three to five linked pages: what the product or feature does, how to run or use it safely, where its state lives, which component owns it, how it fails, and where to change it. If the reader must inspect source merely to discover the public flow, restore the missing explanation. If the reader must absorb unrelated internals, move those details deeper.

## Evidence review

Check each material statement against its strongest owner. Use package metadata for names and entry points, public types and JSDoc for API contracts, runtime code for behavior, tests for exercised failure paths, generated catalogs for exhaustive inventories, and the project’s current decision records for rationale. Never treat a prior README, discussion, or report as stronger than current code and tests.

For every operational claim — a CLI command, a config snippet, a default value, an error message, a platform difference — the evidence is running it, not reading it. Execute the exact command or mount the exact configuration against the current checkout before the page may state its behavior; quote only observed output, warnings, and failures. Claims that depend on unavailable keys or networks name their verification owner instead of asserting behavior. For pre-existing pages, compare against the configured review baseline and re-verify stale statements against code.

Classify the component by its manifest, entry point, loading mechanism, and current consumer calls. Distinguish dependency installation from activation: a library exposes calls, a loaded extension has a verified loading path, and a configuration layer has real application and removal semantics. Reject setup guidance for another shape.

Retain a statement only when it helps the target reader act, reason, or avoid misuse. Move rationale, history, test walkthroughs, duplicate catalogs, and unrelated package detail to their owners.

## Package README review

Require the following without forcing one universal internal heading set:

- metadata required by the owning format, with a precise retrieval description where supported;
- a three-to-five-sentence English Summary that says what the subject DOES for its user or agent reader, with a linked Table of Contents;
- controlled English with explicit actors, stable terms, direct verbs, separated instructions and conditions, and unchanged modality;
- when to choose or avoid the package;
- a smallest safe configuration or usage path when one exists — for a configuration layer, verified install and activation; for a library, the callable entry point; no setup path for a shape that does not support it;
- observable behavior, failures, durability, security, and performance limits relevant to consumers;
- developer-facing ownership and data/lifecycle design at concept level — overall design, architecture, hand-waving dataflow — that cannot be recovered cheaply from public types, with code links for exact detail;
- current limitations, maintainer traps, and applicable effects on users or automated consumers; quote stable visible text the component owns and link generated text to its owner;
- newcomer-facing Further Exploration where adjacent docs materially help;
- a final non-authoritative Dev Note as the only home for partial ideas, scratches, and undecided directions.

Do not restate JSDoc or generated catalogs. Link the owner and explain only the decision or relationship needed locally. A package Summary describes reader-visible capability rather than registrations or internal components, and it omits source identifiers unless readers directly use them in configuration, commands, or a public API. Reject any user-facing section that narrates internals (function subjects, event streams, data flow) and any fold that enumerates APIs instead of explaining the concept.

## Persisted format changes

Use the host’s reader, writer and declared support window to distinguish three documents. A change record explains the compatibility decision, predecessor and schema change. A release comparison reconstructs the delta between two actual tags, including the generated schema evidence for each. A historical format reference identifies every reachable type from the released roots and links the versioned schema. Run the owning generator or verifier for that document, and exercise supported old data through the real reader before claiming compatibility. A host without the corresponding tags, schema or consumer can document its own guarantees without maintaining a DSH Session catalog.

## Reference example

Consider a hypothetical audit-log library; this example is a writing model, not a shipped capability. Its Summary says readers can append and inspect audit records and names its persistence boundary. The use section explains when to choose it, the smallest verified caller example, storage location, flush behavior, and recovery from a write failure. A separate developer fold explains buffer ownership and lifecycle, linking implementation for exact detail instead of copying every function. Limitations stay visible to callers; adjacent references and a non-authoritative Dev Note follow the owning format. Before using any of those claims for a real library, execute its real entry and failure paths.

## Verification

Read the project entry for the actual commands and required check owners. Run the smallest focused checks while iterating, then the configured documentation aggregate and `git diff --check`. Tool changes also run the project’s required type/lint and tool tests; skill changes run its applicable invocation-metadata check. Report unavailable required commands or environments as verification gaps. Re-read the final diff once for factual completeness and once for brevity, navigation, and ownership.

## Dev Note

None.
