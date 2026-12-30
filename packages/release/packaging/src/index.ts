import { existsSync, globSync, readFileSync } from 'node:fs';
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
import { parseFrontmatter } from '../../../util/markdown/src/index.ts';

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

const SEED_CREATE_UPGRADE_GUIDE_SKILL = `---
name: seed-create-upgrade-guide
description: "Create a concrete, user-facing upgrade guide under docs/upgrade-guide/ when shipping breaking changes, deprecated defaults, or migration steps."
---

# Creating an Upgrade Guide

Write an upgrade guide whenever an external user must change code, config, CLI flags, or stored data to upgrade cleanly.

## Workflow
1. Place the guide under \`docs/upgrade-guide/<version-or-slug>.md\` using the template at \`.agents/skills/seed-doc-writing/templates/upgrade-guide.md\`.
2. Declare YAML frontmatter with \`kind: upgrade-guide\` and a concise one-line \`description\`.
3. State **who is affected**, **what changed**, **exact before/after migration steps**, and **how to verify the migration succeeded**.
4. Verify every migration command and code snippet on the current checkout; run \`repo-seed lint\` to verify upgrade-guide metadata and links.
`;

const UPGRADE_GUIDE_TEMPLATE = `---
kind: upgrade-guide
description: "Migrate from <old-behavior> to <new-behavior>."
---

# Upgrade Guide: <Change Title>

## Summary
State what changed, which users or integrations are affected, and in which release this takes effect.

## Breaking changes
- Describe the exact behavioral or API/CLI change.

## Migration
1. Exact step or command to update existing code or config.
2. How to verify the upgrade succeeded.
`;

const RELEASE_CHECKLIST_LOCAL = `# Local Release & Packaging Checklist

Host-owned release verification guide. Repo Seed never overwrites this file on upgrade.

## Before tagging a release
1. Run \`repo-seed gates --mode full\`.
2. Build and pack the distribution artifact (for example \`npm pack --dry-run\`, \`cargo package --list\`, or \`python -m build\`).
3. Install the packed artifact into a clean isolated directory and execute its real user entrypoint (\`--version\` and a core command).
4. Add an upgrade guide under \`docs/upgrade-guide/\` for any breaking change.
`;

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
export function checkUpgradeGuides(ctx: CheckContext): SeedCheckResult {
  const dir = resolve(ctx.repoRoot, 'docs/upgrade-guide');
  if (!existsSync(dir)) {
    return {
      checkId: 'upgrade-guides',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: 'No docs/upgrade-guide/ directory present',
    };
  }

  const files = globSync(['**/*.md'], { cwd: dir })
    .map((m) => m.split(sep).join('/'))
    .filter((f) => f !== 'README.md' && !f.endsWith('/README.md'))
    .sort();

  const diagnostics: CheckDiagnostic[] = [];
  for (const rel of files) {
    const repoRel = `docs/upgrade-guide/${rel}`;
    const raw = readFileSync(resolve(ctx.repoRoot, repoRel), 'utf8');
    let parsed: ReturnType<typeof parseFrontmatter>;
    try {
      parsed = parseFrontmatter(raw);
    } catch (error) {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'release/invalid-frontmatter',
        message: `Malformed YAML frontmatter: ${error instanceof Error ? error.message : String(error)}`,
      });
      continue;
    }

    if (!parsed.data || parsed.data.kind !== 'upgrade-guide') {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'release/upgrade-guide-kind',
        message: 'Upgrade guide must declare frontmatter "kind: upgrade-guide"',
      });
    }
    if (typeof parsed.data?.description !== 'string' || parsed.data.description.trim().length === 0) {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'release/upgrade-guide-description',
        message: 'Upgrade guide must declare a non-empty "description" string',
      });
    }
    if (!/^##\s+(?:Migration|Breaking changes)\b/im.test(stripFencedCode(parsed.body))) {
      diagnostics.push({
        file: repoRel,
        line: 1,
        column: 1,
        code: 'release/upgrade-guide-missing-migration',
        message: 'Upgrade guide must include a "## Migration" or "## Breaking changes" section',
      });
    }
  }

  return {
    checkId: 'upgrade-guides',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: files.length,
    diagnostics,
  };
}

/**
 * Verify publishable Node package manifests declare license, explicit `files` allowlist,
 * and include declared `bin` targets in `files` (portable static half of `verify-packed-install`).
 */
export function checkPackedManifest(ctx: CheckContext): SeedCheckResult {
  const pkgAbs = resolve(ctx.repoRoot, 'package.json');
  if (!existsSync(pkgAbs)) {
    return {
      checkId: 'packed-manifest',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: 'No root package.json present',
    };
  }

  let manifest: {
    private?: unknown;
    license?: unknown;
    files?: unknown;
    bin?: unknown;
  };
  try {
    manifest = JSON.parse(readFileSync(pkgAbs, 'utf8')) as typeof manifest;
  } catch (error) {
    return {
      checkId: 'packed-manifest',
      status: 'findings',
      filesChecked: 1,
      diagnostics: [
        {
          file: 'package.json',
          line: 1,
          column: 1,
          code: 'release/invalid-package-json',
          message: `Invalid package.json: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
    };
  }

  if (manifest.private === true) {
    return {
      checkId: 'packed-manifest',
      status: 'skipped',
      filesChecked: 1,
      diagnostics: [],
      summary: 'Root package.json is private',
    };
  }

  const diagnostics: CheckDiagnostic[] = [];
  if (typeof manifest.license !== 'string' || manifest.license.trim().length === 0) {
    diagnostics.push({
      file: 'package.json',
      line: 1,
      column: 1,
      code: 'release/missing-license',
      message: 'Publishable package.json must declare a non-empty "license"',
    });
  }
  const filesList = Array.isArray(manifest.files)
    ? manifest.files.filter((x): x is string => typeof x === 'string')
    : undefined;
  if (!filesList || filesList.length === 0) {
    diagnostics.push({
      file: 'package.json',
      line: 1,
      column: 1,
      code: 'release/missing-files-allowlist',
      message: 'Publishable package.json should declare an explicit "files" allowlist to avoid leaking dev/test artifacts',
    });
  } else if (manifest.bin) {
    const binPaths =
      typeof manifest.bin === 'string'
        ? [manifest.bin]
        : typeof manifest.bin === 'object'
          ? Object.values(manifest.bin as Record<string, unknown>).filter((v): v is string => typeof v === 'string')
          : [];
    for (const rawBin of binPaths) {
      const normalizedBin = rawBin.replace(/^\.\//, '');
      const covered = filesList.some((entry) => {
        const norm = entry.replace(/^\.\//, '').replace(/\/$/, '');
        if (normalizedBin === norm || normalizedBin.startsWith(`${norm}/`)) return true;
        return picomatch(norm, { dot: true })(normalizedBin);
      });
      if (!covered) {
        diagnostics.push({
          file: 'package.json',
          line: 1,
          column: 1,
          code: 'release/bin-not-in-files',
          message: `Declared bin target "${rawBin}" is not covered by package.json "files" allowlist`,
        });
      }
    }
  }

  return {
    checkId: 'packed-manifest',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: 1,
    diagnostics,
  };
}

export const releasePackagingPackage: SeedPackage = {
  id: 'release/packaging',
  title: 'Upgrade guides, publishable manifests & release verification',
  summary: 'seed-create-upgrade-guide, upgrade-guide template, release checklist, upgrade-guides and packed-manifest checks.',
  default: false,
  upstreamSyncedSha: SYNCED_SHA,
  render(_ctx: RenderContext): readonly SeedArtifact[] {
    return [
      {
        zone: 'managed',
        path: '.agents/skills/seed-create-upgrade-guide/SKILL.md',
        content: SEED_CREATE_UPGRADE_GUIDE_SKILL,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-doc-writing/templates/upgrade-guide.md',
        content: UPGRADE_GUIDE_TEMPLATE,
      },
      {
        zone: 'host-owned',
        path: '.agents/local/release-checklist.md',
        content: RELEASE_CHECKLIST_LOCAL,
      },
    ];
  },
  checks: [
    { id: 'upgrade-guides', run: checkUpgradeGuides },
    { id: 'packed-manifest', run: checkPackedManifest },
  ],
};
