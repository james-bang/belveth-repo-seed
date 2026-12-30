import { globSync, lstatSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import picomatch from 'picomatch';
import type {
  CheckContext,
  CheckDiagnostic,
  RenderContext,
  SeedArtifact,
  SeedCheckResult,
  SeedPackage,
} from '../../../core/adoption/src/index.ts';

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

const DOCS_SITE_LOCAL_STARTER = `# Local Documentation Website & Generated Reference Rules

Host-owned docs-site conventions. Repo Seed never overwrites this file on upgrade.

## Rules
- Keep source documentation in repository Markdown and project it into the docs site build rather than maintaining duplicate copies.
- Verify generated references (\`cli-help\`, catalogs, API docs) with \`--check\` in CI so checked-in references never drift from code.
- Validate Mermaid diagrams and site build output before deploying.
`;

const SUPPORTED_MERMAID_HEADERS = [
  'flowchart',
  'graph',
  'sequenceDiagram',
  'stateDiagram',
  'stateDiagram-v2',
  'classDiagram',
  'erDiagram',
  'gantt',
  'pie',
  'xychart-beta',
  'mindmap',
  'timeline',
  'gitGraph',
  'journey',
  'quadrantChart',
  'requirementDiagram',
  'C4Context',
  'block-beta',
] as const;

/**
 * Validate fenced `mermaid` code blocks in documentation Markdown files
 * (portable static Mermaid hygiene check aligned with DSH `mermaid` gate).
 */
export function checkMermaidBlocks(ctx: CheckContext): SeedCheckResult {
  const ignoreMatch = picomatch([...ctx.profile.checks.docs_ignore], { dot: true });
  const files = globSync([...ctx.profile.checks.docs_include], {
    cwd: ctx.repoRoot,
    exclude: [...ctx.profile.checks.docs_ignore, '**/node_modules/**', '**/.git/**'],
  })
    .map((m) => m.split(sep).join('/'))
    .filter((p) => p.endsWith('.md') && !ignoreMatch(p))
    .sort();

  const diagnostics: CheckDiagnostic[] = [];
  let filesChecked = 0;

  for (const rel of files) {
    const abs = resolve(ctx.repoRoot, rel);
    const stat = lstatSync(abs, { throwIfNoEntry: false });
    if (!stat || stat.isSymbolicLink() || !stat.isFile()) continue;
    filesChecked += 1;

    const lines = readFileSync(abs, 'utf8').split(/\r?\n/);
    let fenceClose: string | undefined;
    let startLine = 0;
    let blockLines: string[] = [];

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i] ?? '';
      const trimmed = line.trim();
      if (!fenceClose) {
        const openMatch = /^(`{3,}|~{3,})mermaid\s*$/i.exec(trimmed);
        if (openMatch) {
          fenceClose = openMatch[1]![0]!.repeat(openMatch[1]!.length);
          startLine = i + 1;
          blockLines = [];
        }
      } else if (trimmed === fenceClose || (trimmed.startsWith(fenceClose) && trimmed.replaceAll(fenceClose[0]!, '').length === 0)) {
        const meaningful = blockLines
          .map((l) => l.trim())
          .filter((l) => l.length > 0 && !l.startsWith('%%'));
        if (meaningful.length === 0) {
          diagnostics.push({
            file: rel,
            line: startLine,
            column: 1,
            code: 'docs-site/empty-mermaid',
            message: 'Mermaid diagram block is empty',
          });
        } else {
          const firstToken = meaningful[0]!.split(/\s+/)[0] ?? '';
          if (!SUPPORTED_MERMAID_HEADERS.includes(firstToken as (typeof SUPPORTED_MERMAID_HEADERS)[number])) {
            diagnostics.push({
              file: rel,
              line: startLine + 1,
              column: 1,
              code: 'docs-site/invalid-mermaid-type',
              message: `Unsupported or malformed Mermaid diagram header "${firstToken}"`,
            });
          }
          if (blockLines.some((l) => /<script\b/i.test(l))) {
            diagnostics.push({
              file: rel,
              line: startLine,
              column: 1,
              code: 'docs-site/unsafe-mermaid-html',
              message: 'Mermaid diagram block must not contain raw <script> tags',
            });
          }
        }
        fenceClose = undefined;
      } else {
        blockLines.push(line);
      }
    }

    if (fenceClose) {
      diagnostics.push({
        file: rel,
        line: startLine,
        column: 1,
        code: 'docs-site/unclosed-mermaid',
        message: `Unclosed ${fenceClose}mermaid code block`,
      });
    }
  }

  return {
    checkId: 'mermaid',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked,
    diagnostics,
  };
}

export const docsSitePackage: SeedPackage = {
  id: 'docs/site',
  title: 'Docs website projection, catalogs & Mermaid checks',
  summary: 'Documentation website projection guidelines and Mermaid diagram syntax/safety verifier.',
  default: false,
  upstreamSyncedSha: SYNCED_SHA,
  render(_ctx: RenderContext): readonly SeedArtifact[] {
    return [
      {
        zone: 'host-owned',
        path: '.agents/local/docs-site-rules.md',
        content: DOCS_SITE_LOCAL_STARTER,
      },
    ];
  },
  checks: [{ id: 'mermaid', run: checkMermaidBlocks }],
};
