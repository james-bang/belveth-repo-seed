import { globSync, lstatSync, readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import type {
  CheckContext,
  CheckDiagnostic,
  RenderContext,
  SeedArtifact,
  SeedCheckResult,
  SeedPackage,
} from '../../../core/adoption/src/index.ts';

const SYNCED_SHA = 'c66d0951286d8351e85186dc50d660ae2703ba4c';

const SEED_CLIENT_UI_UX_SKILL = `---
name: seed-client-ui-ux
description: "Design, implement, and review web or desktop client UI changes with real browser verification, accessible semantics, theme token discipline, scoped style recalculation, and zero visual regressions."
---

# Client UI & UX Discipline

Verify every visible change in a real running app or browser, never by inspecting static source alone. Read root/local \`AGENTS.md\` (such as \`packages/client/AGENTS.md\`) and \`docs/web-styling.md\` when present.

## Rules
1. **Verify against the real rendered app**: confirm route identity (\`/healthz\` or target DOM marker), zero console/runtime errors, and live interaction states.
2. **Use design tokens**: reference semantic CSS custom properties instead of scattering hardcoded colors or magic z-index values.
3. **Limit style recalculation to what the interaction changes** (DSH F.2): mark state directly on the styled element via explicit classes or \`data-*\` / \`aria-*\` attributes instead of broad ancestor \`:has(...)\`, unkeyed sibling combinators, or wide inherited custom properties. Use \`gap\` for uniform spacing, explicit relation attributes for neighbor-dependent spacing, and \`@property { inherits: false }\` where non-inheriting custom properties avoid subtree restyles.
4. **Preserve accessibility**: keep interactive controls keyboard-reachable, visible focus rings intact, and semantic landmarks/labels accurate.
5. **Keep layout changes scoped**: verify both desktop and narrow mobile viewports using \`seed-responsive-ui\`.
`;

const SEED_RESPONSIVE_UI_SKILL = `---
name: seed-responsive-ui
description: "Audit and fix responsive layouts across mobile (375px), tablet, and desktop viewports to prevent horizontal overflow, clipped controls, and broken wrapping."
---

# Responsive UI Verification

Ensure layouts remain usable with zero unintended horizontal overflow across mobile (\`<= 480px\`, test at \`375px\`), tablet, and desktop viewports.

## Checklist
1. Never apply a fixed \`min-width\` greater than \`480px\` to mobile-applicable selectors (in CSS, \`min-width\` overrides \`max-width\`); scope wide \`min-width\` inside \`@media (min-width: ...)\` or use \`width: min(900px, 100%)\`.
2. Allow toolbars and action rows to wrap (\`flex-wrap: wrap\`) on narrow viewports so primary actions never clip off-screen.
3. Verify \`document.documentElement.scrollWidth <= window.innerWidth\` at \`375px\` width on the real running app.
4. Run \`repo-seed lint\` to execute the built-in \`css-selectors\` layout guard.
`;

const SEED_RECORD_BROWSER_GIF_SKILL = `---
name: seed-record-browser-gif
description: "Capture short, reproducible browser recordings or screenshots of UI changes with scrubbed synthetic data for PR review and release notes."
---

# Recording Browser Demos

Capture concise visual evidence of interactive UI behavior before requesting review.

## Workflow
1. Start the real local application against synthetic/fixture data (never personal accounts or internal hosts).
2. Record a focused sequence covering initial state, user action, and resulting state (keep clips short and legible at standard viewport sizes).
3. If the repository is public, audit every frame and caption with \`seed-public-content-check\` before attaching or committing.
`;

const CSS_EXCLUDES = [
  '**/node_modules/**',
  '**/.git/**',
  '**/dist/**',
  '**/build/**',
  'externals/**',
  '**/vendor/**',
] as const;

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ' '));
}

function mediaAppliesToMobile(prelude: string): boolean {
  return prelude
    .split(',')
    .map((q) => q.trim())
    .some((q) => {
      const m = /\(\s*min-width\s*:\s*(\d+)px\s*\)/i.exec(q);
      return !m || Number(m[1]) <= 375;
    });
}

function lineNumberAt(text: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i += 1) {
    if (text[i] === '\n') line += 1;
  }
  return line;
}

/**
 * Scan repository CSS files for high-signal responsive and token hazards:
 * - Uncapped mobile-applicable `min-width > 480px` without `max-width: 100%`
 * - `!important` inside CSS custom property (`--*`) declarations
 */
export function checkCssSelectors(ctx: CheckContext): SeedCheckResult {
  let files: string[];
  if (ctx.targetPath) {
    const absTarget = resolve(ctx.repoRoot, ctx.targetPath);
    const relToRoot = relative(ctx.repoRoot, absTarget).split(sep).join('/');
    if (relToRoot === '..' || relToRoot.startsWith('../')) {
      return {
        checkId: 'css-selectors',
        status: 'findings',
        filesChecked: 0,
        diagnostics: [
          {
            file: ctx.targetPath,
            line: 1,
            column: 1,
            code: 'css-selectors/outside-repo',
            message: `Requested lint scope escapes repository root: ${ctx.targetPath}`,
          },
        ],
      };
    }
    const stat = lstatSync(absTarget, { throwIfNoEntry: false });
    if (!stat) {
      return {
        checkId: 'css-selectors',
        status: 'findings',
        filesChecked: 0,
        diagnostics: [
          {
            file: ctx.targetPath,
            line: 1,
            column: 1,
            code: 'css-selectors/missing-target',
            message: `Requested lint path does not exist: ${ctx.targetPath}`,
          },
        ],
      };
    }
    if (stat.isFile()) {
      files = relToRoot.endsWith('.css') ? [relToRoot] : [];
    } else {
      const prefix = relToRoot === '' || relToRoot === '.' ? '' : relToRoot;
      files = globSync(['**/*.css'], {
        cwd: absTarget,
        exclude: [...CSS_EXCLUDES, ...ctx.profile.checks.docs_ignore],
      })
        .map((m) => {
          const normalized = m.split(sep).join('/');
          return prefix ? `${prefix}/${normalized}` : normalized;
        })
        .sort();
    }
  } else {
    files = globSync(['**/*.css'], {
      cwd: ctx.repoRoot,
      exclude: [...CSS_EXCLUDES, ...ctx.profile.checks.docs_ignore],
    })
      .map((m) => m.split(sep).join('/'))
      .sort();
  }

  if (files.length === 0) {
    return {
      checkId: 'css-selectors',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: 'No CSS files present',
    };
  }

  const diagnostics: CheckDiagnostic[] = [];
  let filesChecked = 0;

  for (const rel of files) {
    const abs = resolve(ctx.repoRoot, rel);
    const stat = lstatSync(abs, { throwIfNoEntry: false });
    if (!stat || stat.isSymbolicLink() || !stat.isFile()) continue;
    filesChecked += 1;

    const clean = stripCssComments(readFileSync(abs, 'utf8'));

    // Check `!important` on custom property definitions
    const propImportantRe = /(--[A-Za-z0-9_-]+)\s*:[^;{}]*!important\b/gi;
    let propMatch: RegExpExecArray | null;
    while ((propMatch = propImportantRe.exec(clean)) !== null) {
      diagnostics.push({
        file: rel,
        line: lineNumberAt(clean, propMatch.index),
        column: 1,
        code: 'ui/token-important',
        message: `Avoid "!important" on CSS custom property ${propMatch[1] ?? ''}; layer theme tokens cleanly instead`,
      });
    }

    // Walk rule blocks tracking whether enclosing @media applies to mobile (<= 375px)
    const walk = (src: string, baseOffset: number, appliesToMobile: boolean): void => {
      let i = 0;
      while (i < src.length) {
        const open = src.indexOf('{', i);
        if (open === -1) break;
        const prelude = src.slice(i, open).trim();
        let depth = 1;
        let j = open + 1;
        while (j < src.length && depth > 0) {
          if (src[j] === '{') depth += 1;
          else if (src[j] === '}') depth -= 1;
          j += 1;
        }
        const body = src.slice(open + 1, j - 1);
        if (/^@media\b/i.test(prelude)) {
          walk(body, baseOffset + open + 1, appliesToMobile && mediaAppliesToMobile(prelude));
        } else if (prelude.startsWith('@')) {
          walk(body, baseOffset + open + 1, appliesToMobile);
        } else if (appliesToMobile) {
          // In CSS, min-width overrides max-width, so a mobile-applicable fixed min-width > 480px
          // always overflows narrow viewports unless scoped inside @media (min-width: ...).
          const minWRe = /\bmin-width\s*:\s*(\d+)px\b/gi;
          let m: RegExpExecArray | null;
          while ((m = minWRe.exec(body)) !== null) {
            const px = Number(m[1]);
            if (px > 480) {
              diagnostics.push({
                file: rel,
                line: lineNumberAt(clean, baseOffset + open + 1 + m.index),
                column: 1,
                code: 'ui/mobile-min-width-overflow',
                message: `Mobile-applicable selector "${prelude}" sets min-width: ${String(px)}px (> 480px); scope inside @media (min-width: ...) or use min(${String(px)}px, 100%)`,
              });
            }
          }
        }
        i = j;
      }
    };

    walk(clean, 0, true);
  }

  return {
    checkId: 'css-selectors',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked,
    diagnostics,
  };
}

export const uiClientUxPackage: SeedPackage = {
  id: 'ui/client-ux',
  title: 'Client UI/UX, responsive checks & browser recording',
  summary: 'seed-client-ui-ux, seed-responsive-ui, seed-record-browser-gif, and css-selectors check.',
  default: false,
  upstreamSyncedSha: SYNCED_SHA,
  render(_ctx: RenderContext): readonly SeedArtifact[] {
    return [
      {
        zone: 'managed',
        path: '.agents/skills/seed-client-ui-ux/SKILL.md',
        content: SEED_CLIENT_UI_UX_SKILL,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-responsive-ui/SKILL.md',
        content: SEED_RESPONSIVE_UI_SKILL,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-record-browser-gif/SKILL.md',
        content: SEED_RECORD_BROWSER_GIF_SKILL,
      },
    ];
  },
  checks: [{ id: 'css-selectors', run: checkCssSelectors }],
};
