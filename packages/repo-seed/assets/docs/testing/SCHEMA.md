# Testing SCHEMA

English | [中文](SCHEMA.zh.md)

Define what evidence supports a change, its required conditions and its limits. Use the [project entry](../../../AGENTS.md) for actual facts and the [document standard](../AGENTS.md) for writing. Do not import another project’s stack, thresholds or CI behavior.

## Policy and evidence

Describe applicable test tiers, their scope and entry points, and which changes require them. State when real implementations and actual public entry points are required, when mocks are appropriate, and what mocks cannot prove. Explain required regression evidence: choose a test that fails for the defect and passes after the repair. Documentation, type checks and business behavior provide different evidence.

## Isolation and recovery

Name setup and cleanup owners, external services, credentials, resource allocation, synchronization and persistent state where applicable. Preserve failure diagnostics, reproduce the defect and verify recovery. An environmental explanation needs evidence; stale successful runs do not validate changed code.

## Coverage and maintenance

Link authoritative suites and CI definitions rather than maintaining duplicate inventories. State compatibility obligations, required failure paths, manual or semantic review, unavailable environments and untested platforms. A test count is not a coverage percentage. Update the policy when accepted evidence or constraints change.

Use the [template](testing.md) for verified project facts. The project owns policy; shared skills select current checks, and task guides explain concrete operations. Keep each rule at one owner. Missing commands, facts or evidence remain explicit gaps; neither an unfilled template nor passing format checks establish completeness.
