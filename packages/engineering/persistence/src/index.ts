import { existsSync, globSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import type {
  CheckContext,
  CheckDiagnostic,
  RenderContext,
  SeedArtifact,
  SeedCheckResult,
  SeedPackage,
} from '../../../core/adoption/src/index.ts';
import { parseFrontmatter } from '../../../util/markdown/src/index.ts';

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

const PERSISTENCE_CHANGE_TEMPLATE = `---
kind: persistence-change
description: "Transition record from format v<N> to v<N+1>."
---

# Persistence Change: v<N> to v<N+1>

## Summary
State what stored schema, file layout, or wire codec changed and why.

## Compatibility & Migration
- Backward compatibility (reading v<N> with v<N+1> code):
- Forward compatibility / rollback behavior:
- Deterministic migration or backfill steps:

## Verification
Link round-trip fixture tests covering old-format reads and new-format writes.
`;

const PERSISTENCE_FORMAT_TEMPLATE = `---
kind: persistence-format
description: "Historical format specification for persisted schema v<N>."
---

# Persisted Format v<N>

## Schema
Document exact record layout, field types, defaults, and invariants.

## Writer & Reader Versions
Record the first and last release tags that produced this format.
`;

const PERSISTENCE_RELEASE_TEMPLATE = `---
kind: persistence-release
description: "Retrospective storage compatibility comparison for release <tag>."
---

# Persistence Release Record: <tag>

## Format Bounds
State the latest released format version and the tagged writer source path.

## Changes Since Previous Release
Enumerate every persistence-change record included in this release.
`;

const PERSISTENCE_LOCAL_STARTER = `# Local Persistence & Schema Evolution Rules

Host-owned storage compatibility rules. Repo Seed never overwrites this file on upgrade.

## Rules
- Never mutate a released persisted format in place without bumping the format version and adding a \`docs/persistence-changes/\` transition record.
- Keep golden fixtures for every still-supported historical format version.
`;

/**
 * Verify persistence change, historical format, and release records under `docs/persistence-changes/`
 * carry the expected `kind` and non-empty `description` frontmatter.
 */
export function checkPersistenceChanges(ctx: CheckContext): SeedCheckResult {
  const dir = resolve(ctx.repoRoot, 'docs/persistence-changes');
  if (!existsSync(dir)) {
    return {
      checkId: 'persistence-changes',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: 'No docs/persistence-changes/ directory present',
    };
  }

  const files = globSync(['**/*.md'], { cwd: dir })
    .map((m) => m.split(sep).join('/'))
    .filter((f) => !/(?:^|\/)README(?:\.zh)?\.md$/.test(f))
    .sort();

  const diagnostics: CheckDiagnostic[] = [];
  for (const rel of files) {
    const repoRel = `docs/persistence-changes/${rel}`;
    const expectedKind = rel.startsWith('historical-formats/')
      ? 'persistence-format'
      : rel.startsWith('releases/')
        ? 'persistence-release'
        : 'persistence-change';

    let parsed: ReturnType<typeof parseFrontmatter>;
    try {
      parsed = parseFrontmatter(readFileSync(resolve(ctx.repoRoot, repoRel), 'utf8'));
    } catch (error) {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'persistence/invalid-frontmatter',
        message: `Malformed YAML frontmatter: ${error instanceof Error ? error.message : String(error)}`,
      });
      continue;
    }

    if (!parsed.data || parsed.data.kind !== expectedKind) {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'persistence/kind-mismatch',
        message: `Expected frontmatter "kind: ${expectedKind}" (got ${String(parsed.data?.kind)})`,
      });
    }
    if (typeof parsed.data?.description !== 'string' || parsed.data.description.trim().length === 0) {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'persistence/missing-description',
        message: 'Persistence record must declare a non-empty "description" string',
      });
    }
  }

  return {
    checkId: 'persistence-changes',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: files.length,
    diagnostics,
  };
}

export const engineeringPersistencePackage: SeedPackage = {
  id: 'engineering/persistence',
  title: 'Persistence format evolution templates & checks',
  summary: 'persistence-change, persistence-format, and persistence-release templates plus persistence-changes verifier.',
  default: false,
  upstreamSyncedSha: SYNCED_SHA,
  render(_ctx: RenderContext): readonly SeedArtifact[] {
    return [
      {
        zone: 'managed',
        path: '.agents/skills/seed-doc-writing/templates/persistence-change.md',
        content: PERSISTENCE_CHANGE_TEMPLATE,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-doc-writing/templates/persistence-format.md',
        content: PERSISTENCE_FORMAT_TEMPLATE,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-doc-writing/templates/persistence-release.md',
        content: PERSISTENCE_RELEASE_TEMPLATE,
      },
      {
        zone: 'host-owned',
        path: '.agents/local/persistence-rules.md',
        content: PERSISTENCE_LOCAL_STARTER,
      },
    ];
  },
  checks: [{ id: 'persistence-changes', run: checkPersistenceChanges }],
};
