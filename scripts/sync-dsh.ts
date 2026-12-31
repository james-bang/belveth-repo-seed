import { readFileSync } from 'node:fs';
import { dirname, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Command } from 'commander';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfm } from 'micromark-extension-gfm';
import picomatch from 'picomatch';
import { parse as parseYaml } from 'yaml';
import { runGit } from '../packages/util/git/src/index.ts';
import { DshWatchlistSchema, type DshWatchlist } from './watchlist-schema.ts';

export type ChangeKind =
  | 'added'
  | 'modified'
  | 'deleted'
  | 'renamed'
  | 'transitive-link-added'
  | 'transitive-link-modified';

export interface RoutedChange {
  readonly kind: ChangeKind;
  readonly path: string;
  readonly previousPath?: string;
  readonly linkedFrom?: string;
  readonly ownerPackage: string;
  readonly matchedRule: string;
}

export interface UnmappedChange {
  readonly kind: ChangeKind;
  readonly path: string;
  readonly previousPath?: string;
  readonly linkedFrom?: string;
}

export interface SyncDiffReport {
  readonly upstreamRepo: string;
  readonly fromSha: string;
  readonly toSha: string;
  readonly totalDiffFiles: number;
  readonly routedByPackage: Readonly<Record<string, readonly RoutedChange[]>>;
  readonly unmapped: readonly UnmappedChange[];
  readonly skippedCount: number;
  readonly skippedSample: readonly string[];
}

export interface WatchlistVerificationReport {
  readonly ok: boolean;
  readonly baselineSha: string;
  readonly counts: {
    readonly packages: number;
    readonly instructions: number;
    readonly skills: number;
    readonly templates: number;
    readonly hooks: number;
    readonly gateModes: number;
    readonly checkIds: number;
    readonly workflows: number;
  };
  readonly issues: readonly string[];
}

interface RawGitDiffEntry {
  readonly kind: 'added' | 'modified' | 'deleted' | 'renamed';
  readonly path: string;
  readonly previousPath?: string;
}

interface RouteMatcher {
  readonly disposition: 'track' | 'skip';
  readonly ownerPackage?: string;
  readonly label: string;
  readonly test: (relPath: string) => boolean;
}

export function loadWatchlist(watchlistPath: string): DshWatchlist {
  const raw: unknown = parseYaml(readFileSync(watchlistPath, 'utf8'));
  return DshWatchlistSchema.parse(raw);
}

/**
 * Parse a Markdown document with mdast+GFM and return normalized repo-relative paths
 * referenced by local links (ignoring external URLs, anchors, and links escaping the repo).
 */
export function extractRelativeMarkdownLinks(markdown: string, sourceRelPath: string): string[] {
  const tree = fromMarkdown(markdown, {
    extensions: [gfm()],
  });
  const baseDir = posix.dirname(sourceRelPath);
  const found = new Set<string>();

  const walk = (node: unknown): void => {
    if (!node || typeof node !== 'object') return;
    const record = node as { type?: unknown; url?: unknown; children?: unknown };
    if ((record.type === 'link' || record.type === 'definition') && typeof record.url === 'string') {
      const cleaned = record.url.trim().split('#')[0]?.split('?')[0] ?? '';
      if (cleaned && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(cleaned) && !cleaned.startsWith('/')) {
        const normalized = posix.normalize(posix.join(baseDir, cleaned));
        if (normalized && normalized !== '.' && !normalized.startsWith('..')) {
          found.add(normalized);
        }
      }
    }
    if (Array.isArray(record.children)) {
      for (const child of record.children) walk(child);
    }
  };

  walk(tree);
  return [...found].sort();
}

function readGitBlobIfExists(dshDir: string, sha: string, relPath: string): string | undefined {
  try {
    return runGit(dshDir, ['show', `${sha}:${relPath}`], `read ${sha}:${relPath}`).toString('utf8');
  } catch {
    return undefined;
  }
}

function listGitTreePaths(dshDir: string, sha: string): Set<string> {
  const out = runGit(dshDir, ['ls-tree', '-r', '--name-only', '-z', sha], `list tree ${sha}`).toString('utf8');
  return new Set(out.split('\0').filter(Boolean));
}

function parseGitDiffNameStatusZ(output: string): RawGitDiffEntry[] {
  const tokens = output.split('\0');
  const entries: RawGitDiffEntry[] = [];
  let i = 0;
  while (i < tokens.length) {
    const status = tokens[i];
    if (!status) {
      i += 1;
      continue;
    }
    const code = status[0];
    if (code === 'R' || code === 'C') {
      const oldPath = tokens[i + 1];
      const newPath = tokens[i + 2];
      if (oldPath && newPath) {
        entries.push({ kind: 'renamed', previousPath: oldPath, path: newPath });
      }
      i += 3;
      continue;
    }
    const filePath = tokens[i + 1];
    if (filePath) {
      const kind = code === 'A' ? 'added' : code === 'D' ? 'deleted' : 'modified';
      entries.push({ kind, path: filePath });
    }
    i += 2;
  }
  return entries;
}

function buildRouteMatchers(watchlist: DshWatchlist): RouteMatcher[] {
  const matchers: RouteMatcher[] = [];

  // Exact-file matchers first so templates under dsh-doc-writing/templates/ route to
  // their specific owning packages instead of being swallowed by the parent skill prefix.
  for (const item of watchlist.templates) {
    matchers.push({
      disposition: item.disposition,
      ownerPackage: item.disposition === 'track' ? item.package : undefined,
      label: `template:${item.name}`,
      test: (p) => p === item.path,
    });
  }

  for (const item of watchlist.instructions) {
    matchers.push({
      disposition: item.disposition,
      ownerPackage: item.disposition === 'track' ? item.package : undefined,
      label: `instruction:${item.path}`,
      test: (p) => p === item.path,
    });
  }

  for (const item of watchlist.workflows) {
    matchers.push({
      disposition: item.disposition,
      ownerPackage: item.disposition === 'track' ? item.package : undefined,
      label: `workflow:${item.name}`,
      test: (p) => p === item.path,
    });
  }

  // Route scripts/verify-<check_id>.* and scripts/gen-<check_id>.* directly from declared check_ids
  for (const item of watchlist.check_ids) {
    const prefixes = [`scripts/verify-${item.id}.`, `scripts/gen-${item.id}.`];
    matchers.push({
      disposition: item.disposition,
      ownerPackage: item.disposition === 'track' ? item.package : undefined,
      label: `check_id:${item.id}`,
      test: (p) => prefixes.some((prefix) => p.startsWith(prefix)),
    });
  }

  // lefthook.yml is tracked by the pre-commit hook owner (verification/gates)
  const hookOwner = watchlist.hooks.find((h) => h.disposition === 'track');
  if (hookOwner && hookOwner.disposition === 'track') {
    matchers.push({
      disposition: 'track',
      ownerPackage: hookOwner.package,
      label: 'hook:lefthook.yml',
      test: (p) => p === 'lefthook.yml',
    });
  }

  for (const item of watchlist.skills) {
    const skillDir = posix.dirname(item.path);
    const prefix = `${skillDir}/`;
    const transitive = new Set(item.transitive_sources);
    matchers.push({
      disposition: item.disposition,
      ownerPackage: item.disposition === 'track' ? item.package : undefined,
      label: `skill:${item.upstream_name}`,
      test: (p) => p === item.path || p.startsWith(prefix) || transitive.has(p),
    });
  }

  for (const item of watchlist.supplementary_routes) {
    const match = picomatch(item.pattern, { dot: true });
    matchers.push({
      disposition: item.disposition,
      ownerPackage: item.disposition === 'track' ? item.package : undefined,
      label: `route:${item.pattern}`,
      test: (p) => match(p),
    });
  }

  return matchers;
}

/** True when a path sits in a repo-harness area whose unmapped changes deserve maintainer triage. */
function isCandidateHarnessPath(relPath: string): boolean {
  if (relPath.startsWith('snapshots/')) return false;
  if (relPath === 'AGENTS.md' || relPath.endsWith('/AGENTS.md')) return true;
  if (relPath.startsWith('.agents/skills/')) return true;
  if (relPath.startsWith('.github/workflows/') && relPath.endsWith('.yml')) return true;
  if (relPath === 'lefthook.yml' || relPath === '.gitlab-ci.yml') return true;
  if (relPath.startsWith('docs/core-guidelines/') || relPath.startsWith('docs/defensive-patterns/')) return true;
  if (relPath.startsWith('docs/postmortem/')) return true;
  if (relPath.startsWith('scripts/verify-') || relPath === 'scripts/run-gates.ts' || relPath === 'scripts/change-scope.ts') {
    return true;
  }
  return false;
}

export function verifyWatchlistAgainstDsh(
  dshDir: string,
  watchlist: DshWatchlist,
  targetRef?: string,
): WatchlistVerificationReport {
  const issues: string[] = [];
  const checkRef = targetRef
    ? runGit(dshDir, ['rev-parse', '--verify', `${targetRef}^{commit}`], `resolve ${targetRef}`).toString('utf8').trim()
    : watchlist.baseline_sha;
  const treePaths = listGitTreePaths(dshDir, checkRef);

  const declaredInstructions = new Set(watchlist.instructions.map((e) => e.path));
  const actualInstructions = [...treePaths].filter(
    (p) => (p === 'AGENTS.md' || p.endsWith('/AGENTS.md')) && !p.startsWith('snapshots/'),
  );
  for (const actual of actualInstructions) {
    if (!declaredInstructions.has(actual)) issues.push(`Uncataloged AGENTS.md at baseline: ${actual}`);
  }
  for (const declared of declaredInstructions) {
    if (!treePaths.has(declared)) issues.push(`Declared AGENTS.md missing at baseline: ${declared}`);
  }

  const declaredSkills = new Set(watchlist.skills.map((e) => e.path));
  const actualSkills = [...treePaths].filter((p) => /^\.agents\/skills\/[^/]+\/SKILL\.md$/.test(p));
  for (const actual of actualSkills) {
    if (!declaredSkills.has(actual)) issues.push(`Uncataloged skill at baseline: ${actual}`);
  }
  for (const skill of watchlist.skills) {
    if (!treePaths.has(skill.path)) issues.push(`Declared skill missing at baseline: ${skill.path}`);
    for (const transitive of skill.transitive_sources) {
      if (!treePaths.has(transitive)) {
        issues.push(`Declared transitive_source missing at baseline: ${transitive} (from ${skill.upstream_name})`);
      }
    }
  }

  const declaredTemplates = new Set(watchlist.templates.map((e) => e.path));
  const actualTemplates = [...treePaths].filter((p) =>
    /^\.agents\/skills\/dsh-doc-writing\/templates\/[^/]+\.md$/.test(p),
  );
  for (const actual of actualTemplates) {
    if (!declaredTemplates.has(actual)) issues.push(`Uncataloged writing template at baseline: ${actual}`);
  }
  for (const declared of declaredTemplates) {
    if (!treePaths.has(declared)) issues.push(`Declared template missing at baseline: ${declared}`);
  }

  const declaredWorkflows = new Set(watchlist.workflows.map((e) => e.path));
  const actualWorkflows = [...treePaths].filter(
    (p) => /^\.github\/workflows\/[^/]+\.ya?ml$/.test(p) || p === '.gitlab-ci.yml',
  );
  for (const actual of actualWorkflows) {
    if (!declaredWorkflows.has(actual)) issues.push(`Uncataloged workflow at baseline: ${actual}`);
  }
  for (const declared of declaredWorkflows) {
    if (!treePaths.has(declared)) issues.push(`Declared workflow missing at baseline: ${declared}`);
  }

  // Verify hooks bidirectionally against lefthook.yml
  const lefthookText = readGitBlobIfExists(dshDir, checkRef, 'lefthook.yml');
  if (!lefthookText) {
    issues.push('Missing lefthook.yml at baseline');
  } else {
    const parsedLefthook: unknown = parseYaml(lefthookText);
    const actualStages =
      parsedLefthook !== null && typeof parsedLefthook === 'object' && !Array.isArray(parsedLefthook)
        ? new Set(
            Object.entries(parsedLefthook as Record<string, unknown>)
              .filter(([key, val]) => key.startsWith('pre-') && val !== null && typeof val === 'object')
              .map(([key]) => key),
          )
        : new Set<string>();
    const declaredStages = new Set<string>(watchlist.hooks.map((h) => h.stage));
    for (const actual of actualStages) {
      if (!declaredStages.has(actual)) {
        issues.push(`Uncataloged hook stage in lefthook.yml at baseline: ${actual}`);
      }
    }
    for (const hook of watchlist.hooks) {
      if (!actualStages.has(hook.stage)) {
        issues.push(`Declared hook stage missing from lefthook.yml at baseline: ${hook.stage}`);
      }
    }
  }

  const rootPkgText = readGitBlobIfExists(dshDir, checkRef, 'package.json');
  const runGatesText = readGitBlobIfExists(dshDir, checkRef, 'scripts/run-gates.ts');
  if (!rootPkgText) {
    issues.push('Missing package.json at baseline');
  } else {
    const parsedPkg = JSON.parse(rootPkgText) as { scripts?: Record<string, string> };
    const scripts = parsedPkg.scripts ?? {};
    const actualGateScripts = new Set(
      Object.entries(scripts)
        .filter(([, cmd]) => cmd.includes('scripts/run-gates.ts'))
        .map(([name]) => name),
    );
    const declaredGateModes = new Set(watchlist.gate_modes.map((m) => m.mode));
    for (const actual of actualGateScripts) {
      if (!declaredGateModes.has(actual)) {
        issues.push(`Uncataloged run-gates script in package.json at baseline: ${actual}`);
      }
    }
    for (const mode of watchlist.gate_modes) {
      if (!actualGateScripts.has(mode.mode)) {
        issues.push(`Declared gate_mode not found as a run-gates script in package.json at baseline: ${mode.mode}`);
      }
    }
  }

  if (!runGatesText) {
    issues.push('Missing scripts/run-gates.ts at baseline');
  } else {
    // Extract real gate IDs from gate constructors in scripts/run-gates.ts (not mode names like ci-primary).
    const actualCheckIds = new Set<string>();
    for (const m of runGatesText.matchAll(
      /(?:pnpmScript|pnpmExec|ciBuildGate|gate|docGate|scriptGate)\(\s*['"]([a-z0-9:_-]+)['"]/g,
    )) {
      if (m[1]) actualCheckIds.add(m[1]);
    }
    for (const m of runGatesText.matchAll(/\bid:\s*['"]([a-z0-9:_-]+)['"]/g)) {
      if (m[1]) actualCheckIds.add(m[1]);
    }
    const declaredCheckIds = new Set(watchlist.check_ids.map((c) => c.id));
    for (const actual of actualCheckIds) {
      if (!declaredCheckIds.has(actual)) {
        issues.push(`Uncataloged check_id in scripts/run-gates.ts at baseline: ${actual}`);
      }
    }
    for (const check of watchlist.check_ids) {
      if (!actualCheckIds.has(check.id)) {
        issues.push(`Declared check_id not found as a gate in scripts/run-gates.ts at baseline: ${check.id}`);
      }
    }
  }

  return {
    ok: issues.length === 0,
    baselineSha: checkRef,
    counts: {
      packages: watchlist.packages.length,
      instructions: watchlist.instructions.length,
      skills: watchlist.skills.length,
      templates: watchlist.templates.length,
      hooks: watchlist.hooks.length,
      gateModes: watchlist.gate_modes.length,
      checkIds: watchlist.check_ids.length,
      workflows: watchlist.workflows.length,
    },
    issues,
  };
}

export function analyzeUpstreamDiff(options: {
  readonly dshDir: string;
  readonly watchlist: DshWatchlist;
  readonly fromSha: string;
  readonly toSha: string;
}): SyncDiffReport {
  const { dshDir, watchlist, fromSha, toSha } = options;
  const resolvedFrom = runGit(dshDir, ['rev-parse', `${fromSha}^{commit}`], `resolve ${fromSha}`)
    .toString('utf8')
    .trim();
  const resolvedTo = runGit(dshDir, ['rev-parse', `${toSha}^{commit}`], `resolve ${toSha}`).toString('utf8').trim();

  const rawDiff = runGit(
    dshDir,
    ['-c', 'diff.renameLimit=25000', 'diff', '--name-status', '-M', '-z', resolvedFrom, resolvedTo],
    `diff ${resolvedFrom}..${resolvedTo}`,
  ).toString('utf8');
  const diffEntries = parseGitDiffNameStatusZ(rawDiff);
  const diffByPath = new Map<string, RawGitDiffEntry>();
  for (const entry of diffEntries) {
    diffByPath.set(entry.path, entry);
  }

  const matchers = buildRouteMatchers(watchlist);
  const matchPath = (relPath: string): RouteMatcher | undefined => matchers.find((m) => m.test(relPath));

  const routedByPackage = new Map<string, RoutedChange[]>();
  const routedKeySet = new Set<string>();
  const unmapped: UnmappedChange[] = [];
  const skippedPaths: string[] = [];

  const pushRouted = (change: RoutedChange): void => {
    const key = `${change.ownerPackage}::${change.kind}::${change.path}::${change.linkedFrom ?? ''}`;
    if (routedKeySet.has(key)) return;
    routedKeySet.add(key);
    const list = routedByPackage.get(change.ownerPackage) ?? [];
    list.push(change);
    routedByPackage.set(change.ownerPackage, list);
  };

  for (const entry of diffEntries) {
    const matched = matchPath(entry.path) ?? (entry.previousPath ? matchPath(entry.previousPath) : undefined);
    if (matched) {
      if (matched.disposition === 'skip') {
        skippedPaths.push(entry.path);
      } else if (matched.ownerPackage) {
        pushRouted({
          kind: entry.kind,
          path: entry.path,
          previousPath: entry.previousPath,
          ownerPackage: matched.ownerPackage,
          matchedRule: matched.label,
        });
      }
      continue;
    }

    if (isCandidateHarnessPath(entry.path)) {
      unmapped.push({
        kind: entry.kind,
        path: entry.path,
        previousPath: entry.previousPath,
      });
    }
  }

  // Follow relative Markdown links inside tracked skills at toSha to catch externalized
  // bodies living outside watched harness paths (such as agent-experience -> tool-design.md).
  if (watchlist.follow_markdown_links) {
    const trackedSkills = watchlist.skills.filter(
      (s): s is Extract<typeof s, { disposition: 'track' }> => s.disposition === 'track',
    );

    for (const skill of trackedSkills) {
      const toContent = readGitBlobIfExists(dshDir, resolvedTo, skill.path);
      if (!toContent) continue;
      const fromContent = readGitBlobIfExists(dshDir, resolvedFrom, skill.path);
      const fromLinks = new Set(fromContent ? extractRelativeMarkdownLinks(fromContent, skill.path) : []);
      const toLinks = extractRelativeMarkdownLinks(toContent, skill.path);
      const declaredTransitive = new Set(skill.transitive_sources);

      for (const targetPath of toLinks) {
        const targetWasAddedAsLink = !fromLinks.has(targetPath);
        const targetDiff = diffByPath.get(targetPath);
        if (!targetWasAddedAsLink && !targetDiff) continue;
        // Skip links that stay inside the same skill folder or target files already owned by another route,
        // unless explicitly declared in this skill's transitive_sources.
        if (targetPath.startsWith(`${posix.dirname(skill.path)}/`)) continue;
        const alreadyRouted = matchPath(targetPath);
        if (alreadyRouted && !declaredTransitive.has(targetPath)) continue;

        pushRouted({
          kind: targetWasAddedAsLink ? 'transitive-link-added' : 'transitive-link-modified',
          path: targetPath,
          linkedFrom: skill.path,
          ownerPackage: skill.package,
          matchedRule: `skill:${skill.upstream_name}:transitive-link`,
        });
      }
    }
  }

  const sortedRouted: Record<string, readonly RoutedChange[]> = {};
  for (const pkg of [...routedByPackage.keys()].sort()) {
    const items = routedByPackage.get(pkg) ?? [];
    sortedRouted[pkg] = [...items].sort((a, b) => a.path.localeCompare(b.path));
  }

  return {
    upstreamRepo: watchlist.upstream_repo,
    fromSha: resolvedFrom,
    toSha: resolvedTo,
    totalDiffFiles: diffEntries.length,
    routedByPackage: sortedRouted,
    unmapped: [...unmapped].sort((a, b) => a.path.localeCompare(b.path)),
    skippedCount: skippedPaths.length,
    skippedSample: skippedPaths.slice(0, 15),
  };
}

function formatDiffReportMarkdown(report: SyncDiffReport): string {
  const lines: string[] = [
    `# DSH Upstream Sync Report`,
    '',
    `- Repo: \`${report.upstreamRepo}\``,
    `- Range: \`${report.fromSha.slice(0, 10)}\` -> \`${report.toSha.slice(0, 10)}\``,
    `- Total changed files in DSH: ${String(report.totalDiffFiles)}`,
    `- Routed packages affected: ${String(Object.keys(report.routedByPackage).length)}`,
    `- Unmapped harness candidates: ${String(report.unmapped.length)}`,
    `- Skipped (excluded DSH-only paths): ${String(report.skippedCount)}`,
    '',
  ];

  for (const [pkg, changes] of Object.entries(report.routedByPackage)) {
    lines.push(`## \`packages/${pkg}\` (${String(changes.length)})`);
    for (const c of changes) {
      const extra =
        c.kind === 'renamed' && c.previousPath
          ? ` (from \`${c.previousPath}\`)`
          : c.linkedFrom
            ? ` (linked from \`${c.linkedFrom}\`)`
            : '';
      lines.push(`- [${c.kind}] \`${c.path}\`${extra} — via \`${c.matchedRule}\``);
    }
    lines.push('');
  }

  if (report.unmapped.length > 0) {
    lines.push(`## Unmapped harness candidates (${String(report.unmapped.length)})`);
    for (const u of report.unmapped) {
      const extra = u.previousPath ? ` (from \`${u.previousPath}\`)` : '';
      lines.push(`- [${u.kind}] \`${u.path}\`${extra}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

function main(): void {
  process.stdout.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EPIPE') process.exit(0);
    throw error;
  });

  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const defaultWatchlist = resolve(scriptDir, 'dsh-watchlist.yaml');

  const program = new Command()
    .name('sync-dsh')
    .description('Validate the DSH upstream watchlist and analyze changes between two DSH commits')
    .option('--watchlist <path>', 'Path to dsh-watchlist.yaml', defaultWatchlist)
    .option('--dsh-dir <dir>', 'Path to a local deepseek-harness Git checkout')
    .option('--check-watchlist', 'Validate watchlist schema (and live DSH completeness when --dsh-dir is provided)')
    .option('--ref <ref>', 'Git ref/commit in --dsh-dir to validate against (defaults to watchlist baseline_sha)')
    .option('--from <ref>', 'Base DSH commit or ref')
    .option('--to <ref>', 'Target DSH commit or ref', 'HEAD')
    .option('--json', 'Emit machine-readable JSON');

  program.parse();
  const opts = program.opts<{
    watchlist: string;
    dshDir?: string;
    checkWatchlist?: boolean;
    ref?: string;
    from?: string;
    to: string;
    json?: boolean;
  }>();

  const watchlist = loadWatchlist(opts.watchlist);

  if (opts.checkWatchlist) {
    if (!opts.dshDir) {
      const summary = {
        ok: true,
        baselineSha: watchlist.baseline_sha,
        counts: {
          packages: watchlist.packages.length,
          instructions: watchlist.instructions.length,
          skills: watchlist.skills.length,
          templates: watchlist.templates.length,
          hooks: watchlist.hooks.length,
          gateModes: watchlist.gate_modes.length,
          checkIds: watchlist.check_ids.length,
          workflows: watchlist.workflows.length,
        },
        issues: [] as string[],
      };
      process.stdout.write(opts.json ? `${JSON.stringify(summary, null, 2)}\n` : `Watchlist schema OK (${String(summary.counts.packages)} packages, ${String(summary.counts.skills)} skills, ${String(summary.counts.checkIds)} check IDs, ${String(summary.counts.workflows)} workflows)\n`);
      return;
    }

    const report = verifyWatchlistAgainstDsh(resolve(opts.dshDir), watchlist, opts.ref);
    if (opts.json) {
      process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    } else if (report.ok) {
      process.stdout.write(
        `Watchlist verified against DSH ${report.baselineSha.slice(0, 10)}: ` +
          `${String(report.counts.instructions)} instructions, ${String(report.counts.skills)} skills, ` +
          `${String(report.counts.templates)} templates, ${String(report.counts.workflows)} workflows, ` +
          `${String(report.counts.gateModes)} gate modes, ${String(report.counts.checkIds)} check IDs.\n`,
      );
    } else {
      for (const issue of report.issues) {
        process.stderr.write(`ERROR: ${issue}\n`);
      }
    }
    if (!report.ok) process.exitCode = 1;
    return;
  }

  if (!opts.dshDir || !opts.from) {
    process.stderr.write('Error: provide --check-watchlist or both --dsh-dir and --from.\n');
    process.exitCode = 2;
    return;
  }

  const report = analyzeUpstreamDiff({
    dshDir: resolve(opts.dshDir),
    watchlist,
    fromSha: opts.from,
    toSha: opts.to,
  });
  process.stdout.write(opts.json ? `${JSON.stringify(report, null, 2)}\n` : `${formatDiffReportMarkdown(report)}\n`);
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : '';
if (invokedPath === resolve(fileURLToPath(import.meta.url))) {
  main();
}
