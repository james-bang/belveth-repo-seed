import type { RenderContext, SeedArtifact, SeedPackage } from '../../../core/adoption/src/index.ts';

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

const SEED_AGENT_EXPERIENCE_SKILL = `---
name: seed-agent-experience
description: "Design, review, or refine LLM-facing tools, prompts, error messages, and skills for clear schema boundaries, minimal token overhead, and actionable failure diagnostics."
---

# Agent Experience & Tool Design

Design every tool, prompt, and CLI surface from the vantage of a coding agent reading only the tool schema and returned output. Consult [references/tool-design.md](references/tool-design.md) and root/local \`AGENTS.md\`.

## Core principles
1. **Self-describing schemas**: make parameter names, enums, and defaults unambiguous so callers do not guess undocumented string formats.
2. **Bounded, actionable outputs**: cap large payloads, return machine-readable structured errors with the failing input and concrete recovery action.
3. **Composable primitives**: prefer few orthogonal tools with clear ownership over overlapping single-purpose wrappers.
4. **Prompt discipline**: separate static instructions from dynamic context, keep examples minimal and truthful, and verify every cited tool name and flag against shipped code.
`;

const TOOL_DESIGN_REFERENCE = `# Tool Design Reference

Companion reference for \`seed-agent-experience\`.

## Schema & return contract checklist
- **Inputs**: validate at the boundary with explicit schema errors; reject unknown keys or mutually exclusive flags loudly.
- **Outputs**: distinguish empty results, partial results, and hard failures; never return exit code 0 or \`ok: true\` on silent truncation or unexecuted checks.
- **Idempotency**: make read/plan/apply operations safe to retry after interruption.
- **Token budget**: avoid dumping unfiltered logs or entire lockfiles when a structured summary + file pointer suffices.
`;

export const engineeringAgentToolsPackage: SeedPackage = {
  id: 'engineering/agent-tools',
  title: 'Agent tool, skill & prompt design guidance',
  summary: 'seed-agent-experience skill with tool-design.md companion reference.',
  default: false,
  upstreamSyncedSha: SYNCED_SHA,
  render(_ctx: RenderContext): readonly SeedArtifact[] {
    return [
      {
        zone: 'managed',
        path: '.agents/skills/seed-agent-experience/SKILL.md',
        content: SEED_AGENT_EXPERIENCE_SKILL,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-agent-experience/references/tool-design.md',
        content: TOOL_DESIGN_REFERENCE,
      },
    ];
  },
};
