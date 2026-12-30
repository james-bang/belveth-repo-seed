import { existsSync, globSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import type {
  CheckContext,
  CheckDiagnostic,
  RenderContext,
  SeedArtifact,
  SeedCheckResult,
  SeedPackage,
} from '../../../core/adoption/src/index.ts';

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

const WORKSPACE_RULES_STARTER = `# Local Workspace & Monorepo Rules

Host-owned monorepo conventions. Repo Seed never overwrites this file on upgrade.

## Package layout
- Keep \`packages/<group>/\` as pure container directories with only \`README.md\`.
- Place concrete packages strictly at \`packages/<group>/<pkg>/\`.
- Register every top-level group in \`packages/README.md\`.

## Subsystems
- For cross-cutting behavior spanning multiple packages, keep one architecture page under \`docs/subsystems/<name>.md\` and link it from \`docs/subsystems/README.md\`.
`;

const PACKAGE_GROUP_TEMPLATE = `---
kind: package-group
description: "Index of packages in the <group> domain."
---

# <Group> Packages

| Package | Role |
|---|---|
| [\`<pkg>/\`](<pkg>/README.md) | One-sentence summary of ownership |
`;

const PACKAGE_REFERENCE_TEMPLATE = `---
kind: package-reference
description: "Reference documentation for <package-name>."
---

# <Package Name>

## Summary
State what this package owns, who consumes it, and what it intentionally does not own.

## Table of Contents
- [Public API](#public-api)
- [Configuration](#configuration)
- [Dev Note](#dev-note)

## Public API
Document exported entrypoints, inputs, outputs, and failure modes.

## Configuration
List required environment variables or options with defaults.

## Dev Note
Link owning tests, fixtures, and related subsystem pages.
`;

const PACKAGE_LIBRARY_TEMPLATE = `---
kind: package-library
description: "Plain module library reference for <package-name>."
---

# <Package Name>

## Summary
Plain library exports with no runtime side effects or global singleton registration.

## Table of Contents
- [Exports](#exports)
- [Invariants](#invariants)
- [Dev Note](#dev-note)

## Exports
List exported pure functions and types.

## Invariants
State key preconditions, error semantics, and performance bounds.

## Dev Note
Explain why this package stays a plain library and link its tests.
`;

const PACKAGE_BUNDLE_TEMPLATE = `---
kind: package-bundle
description: "Composable install bundle <bundle-name>."
---

# <Bundle Name>

## Summary
Lists the capability packages activated together by this bundle and the host profile it targets.

## Table of Contents
- [Included Packages](#included-packages)
- [Activation](#activation)
- [Dev Note](#dev-note)

## Included Packages
Enumerate included packages and any default options enabled.

## Activation
Show the exact CLI install command.

## Dev Note
Document overlap rules with other bundles.
`;

function listSubdirs(absDir: string): string[] {
  if (!existsSync(absDir)) return [];
  return readdirSync(absDir)
    .filter((name) => !name.startsWith('.') && name !== 'node_modules')
    .filter((name) => {
      try {
        return statSync(join(absDir, name)).isDirectory();
      } catch {
        return false;
      }
    })
    .sort();
}

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const ALLOWED_GROUP_FILES = new Set(['README.md', 'README.zh.md', 'README.i18n.yaml']);

function listUnexpectedGroupFiles(absDir: string): string[] {
  if (!existsSync(absDir)) return [];
  return readdirSync(absDir)
    .filter((name) => !name.startsWith('.') && name !== 'node_modules')
    .filter((name) => {
      try {
        return statSync(join(absDir, name)).isFile() && !ALLOWED_GROUP_FILES.has(name);
      } catch {
        return false;
      }
    })
    .sort();
}

/**
 * Enforce two-level `packages/<group>/<pkg>/` pure-container structure
 * (DSH `verify-package-paths.ts` / `packages/AGENTS.md` equivalent).
 */
export function checkPackagePaths(ctx: CheckContext): SeedCheckResult {
  const packagesRoot = resolve(ctx.repoRoot, 'packages');
  if (!existsSync(packagesRoot)) {
    return {
      checkId: 'package-paths',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: 'No packages/ directory present',
    };
  }

  const diagnostics: CheckDiagnostic[] = [];
  const groups = listSubdirs(packagesRoot);
  let filesChecked = 0;

  for (const group of groups) {
    const groupRel = `packages/${group}`;
    const groupAbs = join(packagesRoot, group);
    filesChecked += 1;

    if (!existsSync(join(groupAbs, 'README.md'))) {
      diagnostics.push({
        file: `${groupRel}/README.md`,
        line: 1,
        column: 1,
        code: 'workspace/group-missing-readme',
        message: `Container group ${groupRel}/ must include a README.md index`,
      });
    }

    const unexpectedFiles = listUnexpectedGroupFiles(groupAbs);
    if (existsSync(join(groupAbs, 'src')) || unexpectedFiles.length > 0) {
      diagnostics.push({
        file: groupRel,
        line: 1,
        column: 1,
        code: 'workspace/group-not-pure-container',
        message: `${groupRel}/ must be a pure container with only README.md (found ${[
          ...(existsSync(join(groupAbs, 'src')) ? ['src/'] : []),
          ...unexpectedFiles,
        ].join(', ')})`,
      });
    }

    const pkgs = listSubdirs(groupAbs);
    for (const pkg of pkgs) {
      const pkgRel = `${groupRel}/${pkg}`;
      const pkgAbs = join(groupAbs, pkg);
      filesChecked += 1;
      if (!existsSync(join(pkgAbs, 'package.json')) && !existsSync(join(pkgAbs, 'README.md'))) {
        diagnostics.push({
          file: pkgRel,
          line: 1,
          column: 1,
          code: 'workspace/empty-package-dir',
          message: `Package directory ${pkgRel}/ must contain package.json or README.md`,
        });
      }
    }
  }

  return {
    checkId: 'package-paths',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked,
    diagnostics,
  };
}

/**
 * Verify `packages/README.md` indexes every `packages/<group>/` container
 * (DSH `verify-doc-ownership.ts` equivalent).
 */
export function checkDocOwnership(ctx: CheckContext): SeedCheckResult {
  const packagesRoot = resolve(ctx.repoRoot, 'packages');
  if (!existsSync(packagesRoot)) {
    return {
      checkId: 'doc-ownership',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: 'No packages/ directory present',
    };
  }

  const indexAbs = join(packagesRoot, 'README.md');
  const diagnostics: CheckDiagnostic[] = [];
  if (!existsSync(indexAbs)) {
    return {
      checkId: 'doc-ownership',
      status: 'findings',
      filesChecked: 0,
      diagnostics: [
        {
          file: 'packages/README.md',
          line: 1,
          column: 1,
          code: 'workspace/missing-packages-index',
          message: 'Monorepo with packages/ must maintain packages/README.md indexing all package groups',
        },
      ],
    };
  }

  const indexText = readFileSync(indexAbs, 'utf8');
  const groups = listSubdirs(packagesRoot);
  for (const group of groups) {
    const esc = escapeRegex(group);
    const groupRe = new RegExp(`(?:\`${esc}/\`|\\(${esc}/|(?:^|[^A-Za-z0-9_-])packages/${esc}(?=/|$|[^A-Za-z0-9_-]))`);
    if (!groupRe.test(indexText)) {
      diagnostics.push({
        file: 'packages/README.md',
        line: 1,
        column: 1,
        code: 'workspace/unindexed-group',
        message: `Package group "${group}/" is not indexed in packages/README.md`,
      });
    }
  }

  return {
    checkId: 'doc-ownership',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: 1,
    diagnostics,
  };
}

/**
 * Verify every subsystem document under a host's `docs/subsystems/` directory is linked
 * from its subsystem README index (DSH `verify-subsystem-pages.ts` equivalent; skipped when absent).
 */
export function checkSubsystemPages(ctx: CheckContext): SeedCheckResult {
  const subDir = resolve(ctx.repoRoot, 'docs/subsystems');
  if (!existsSync(subDir)) {
    return {
      checkId: 'subsystem-pages',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: 'No docs/subsystems/ directory present',
    };
  }

  const pages = globSync(['*.md'], { cwd: subDir })
    .map((m) => m.split(sep).join('/'))
    .filter((f) => f !== 'README.md' && !f.endsWith('.zh.md'))
    .sort();
  const indexAbs = join(subDir, 'README.md');
  const diagnostics: CheckDiagnostic[] = [];

  if (!existsSync(indexAbs)) {
    diagnostics.push({
      file: 'docs/subsystems/README.md',
      line: 1,
      column: 1,
      code: 'workspace/missing-subsystems-index',
      message: 'docs/subsystems/ must include README.md indexing all subsystem pages',
    });
  } else {
    const indexText = readFileSync(indexAbs, 'utf8');
    for (const page of pages) {
      const pageRe = new RegExp(`(?:^|[^A-Za-z0-9._/-])${escapeRegex(page)}(?=$|[)#\\s\`"'])`);
      if (!pageRe.test(indexText)) {
        diagnostics.push({
          file: 'docs/subsystems/README.md',
          line: 1,
          column: 1,
          code: 'workspace/unindexed-subsystem-page',
          message: `Subsystem page docs/subsystems/${page} is not linked from docs/subsystems/README.md`,
        });
      }
    }
  }

  return {
    checkId: 'subsystem-pages',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: pages.length + (existsSync(indexAbs) ? 1 : 0),
    diagnostics,
  };
}

/**
 * Verify every workspace package manifest declares a license matching the repository root license
 * when root `package.json` declares one (DSH `verify-dsh-package-licenses.ts` equivalent).
 */
export function checkPackageLicenses(ctx: CheckContext): SeedCheckResult {
  const manifests = globSync(['packages/*/*/package.json'], {
    cwd: ctx.repoRoot,
    exclude: ['**/node_modules/**'],
  })
    .map((m) => m.split(sep).join('/'))
    .sort();

  if (manifests.length === 0) {
    return {
      checkId: 'package-licenses',
      status: 'skipped',
      filesChecked: 0,
      diagnostics: [],
      summary: 'No packages/*/*/package.json manifests found',
    };
  }

  let rootLicense: string | undefined;
  const diagnostics: CheckDiagnostic[] = [];
  const rootPkgAbs = resolve(ctx.repoRoot, 'package.json');
  if (existsSync(rootPkgAbs)) {
    try {
      const parsed = JSON.parse(readFileSync(rootPkgAbs, 'utf8')) as { license?: unknown };
      if (typeof parsed.license === 'string' && parsed.license.trim()) {
        rootLicense = parsed.license.trim();
      }
    } catch (error) {
      diagnostics.push({
        file: 'package.json',
        line: 1,
        column: 1,
        code: 'workspace/invalid-root-manifest',
        message: `Invalid root package.json: ${error instanceof Error ? error.message : String(error)}`,
      });
    }
  }

  for (const rel of manifests) {
    try {
      const parsed = JSON.parse(readFileSync(resolve(ctx.repoRoot, rel), 'utf8')) as { license?: unknown };
      if (typeof parsed.license !== 'string' || parsed.license.trim().length === 0) {
        diagnostics.push({
          file: rel,
          line: 1,
          column: 1,
          code: 'workspace/missing-license',
          message: `Workspace package ${rel} must declare a "license" field`,
        });
      } else if (rootLicense && parsed.license.trim() !== rootLicense) {
        diagnostics.push({
          file: rel,
          line: 1,
          column: 1,
          code: 'workspace/license-mismatch',
          message: `Workspace package ${rel} declares license "${parsed.license.trim()}", expected "${rootLicense}"`,
        });
      }
    } catch (error) {
      diagnostics.push({
        file: rel,
        line: 1,
        column: 1,
        code: 'workspace/invalid-manifest',
        message: `Invalid JSON in ${rel}: ${error instanceof Error ? error.message : String(error)}`,
      });
    }
  }

  return {
    checkId: 'package-licenses',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked: manifests.length,
    diagnostics,
  };
}

export const monorepoWorkspacePackage: SeedPackage = {
  id: 'monorepo/workspace',
  title: 'Monorepo package layout, templates & ownership checks',
  summary: 'Two-level packages/<group>/<pkg>/ rules, 4 package README templates, subsystem index, doc-ownership and license checks.',
  default: false,
  upstreamSyncedSha: SYNCED_SHA,
  render(_ctx: RenderContext): readonly SeedArtifact[] {
    return [
      {
        zone: 'host-owned',
        path: '.agents/local/workspace-rules.md',
        content: WORKSPACE_RULES_STARTER,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-doc-writing/templates/package-group.md',
        content: PACKAGE_GROUP_TEMPLATE,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-doc-writing/templates/package-reference.md',
        content: PACKAGE_REFERENCE_TEMPLATE,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-doc-writing/templates/package-library.md',
        content: PACKAGE_LIBRARY_TEMPLATE,
      },
      {
        zone: 'managed',
        path: '.agents/skills/seed-doc-writing/templates/package-bundle.md',
        content: PACKAGE_BUNDLE_TEMPLATE,
      },
    ];
  },
  checks: [
    { id: 'package-paths', run: checkPackagePaths },
    { id: 'doc-ownership', run: checkDocOwnership },
    { id: 'subsystem-pages', run: checkSubsystemPages },
    { id: 'package-licenses', run: checkPackageLicenses },
  ],
};
