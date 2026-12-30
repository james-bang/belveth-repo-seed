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

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

const POSTMORTEM_README_STARTER = `# Postmortems

Record production bugs, regressions, and escaped defects separately from architectural decision notes.
Every postmortem must explain why existing checks missed the bug and what mechanical guard now prevents recurrence.

## Template (\`YYYY-MM-DD-<slug>.md\`)

\`\`\`markdown
# Postmortem: <Short Title>

## Incident
Observable failure, impact, and detection trigger.

## Root Cause
First point where the system violated its invariant.

## Why Existing Checks Missed It
Which test, lint, or review gap let the bug ship.

## Regression Guard
Concrete automated test, lint rule, or type invariant added to block recurrence.
\`\`\`
`;

/**
 * Verify postmortems under `docs/postmortem/` capture root cause and a concrete prevention/guard section.
 */
export function checkPostmortemStructure(ctx: CheckContext): SeedCheckResult {
  const dir = resolve(ctx.repoRoot, ctx.profile.host.existing_homes.postmortem ?? 'docs/postmortem');
  if (!existsSync(dir)) {
    return {
      checkId: 'postmortem-structure',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: 'No postmortem directory present',
    };
  }

  const baseRel = ctx.profile.host.existing_homes.postmortem ?? 'docs/postmortem';
  const files = globSync(['**/*.md'], { cwd: dir })
    .map((m) => m.split(sep).join('/'))
    .filter((f) => f !== 'README.md' && !f.endsWith('/README.md') && f !== 'AGENTS.md' && !f.endsWith('/AGENTS.md'))
    .sort();

function stripFencedCode(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  let fence: string | undefined;
  const kept: string[] = [];
  for (const line of lines) {
    const trimmed = line.trimStart();
    if (!fence) {
      const m = /^(`{3,}|~{3,})/.exec(trimmed);
      if (m) {
        fence = m[1]![0]!.repeat(m[1]!.length);
        continue;
      }
      kept.push(line);
    } else if (trimmed.startsWith(fence)) {
      fence = undefined;
    }
  }
  return kept.join('\n');
}

  const diagnostics: CheckDiagnostic[] = [];
  for (const rel of files) {
    const repoRel = `${baseRel}/${rel}`;
    const content = stripFencedCode(readFileSync(resolve(ctx.repoRoot, repoRel), 'utf8'));
    if (!/^##\s+Root Cause\b/im.test(content)) {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'postmortem/missing-root-cause',
        message: 'Postmortem must include a "## Root Cause" section',
      });
    }
    if (!/^##\s+(?:Regression Guard|Prevention|Action Items)\b/im.test(content)) {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'postmortem/missing-regression-guard',
        message: 'Postmortem must include a "## Regression Guard" (or Prevention / Action Items) section',
      });
    }
  }

  return {
    checkId: 'postmortem-structure',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: files.length,
    diagnostics,
  };
}

export const memoryPostmortemPackage: SeedPackage = {
  id: 'memory/postmortem',
  title: 'Postmortem records & bug-to-guard feedback loop',
  summary: 'Postmortem template separated from design notes, plus postmortem-structure verifier.',
  default: false,
  upstreamSyncedSha: SYNCED_SHA,
  render(_ctx: RenderContext): readonly SeedArtifact[] {
    return [
      {
        zone: 'host-owned',
        path: 'docs/postmortem/README.md',
        content: POSTMORTEM_README_STARTER,
        skipIfExistsHome: 'postmortem',
      },
    ];
  },
  checks: [{ id: 'postmortem-structure', run: checkPostmortemStructure }],
};
