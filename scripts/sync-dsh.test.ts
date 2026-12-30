import { describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runGit } from '../packages/util/git/src/index.ts';
import {
  analyzeUpstreamDiff,
  extractRelativeMarkdownLinks,
  loadWatchlist,
  verifyWatchlistAgainstDsh,
} from './sync-dsh.ts';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const WATCHLIST_PATH = resolve(SCRIPT_DIR, 'dsh-watchlist.yaml');
const LOCAL_DSH_DIR = '/data/externals/deepseek-harness';

function writeTree(root: string, files: Record<string, string>): void {
  for (const [rel, content] of Object.entries(files)) {
    const full = join(root, rel);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content, 'utf8');
  }
}

function commitAll(root: string, message: string): string {
  runGit(root, ['add', '-A'], 'git add');
  runGit(
    root,
    ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-m', message],
    'git commit',
  );
  return runGit(root, ['rev-parse', 'HEAD'], 'rev-parse HEAD').toString('utf8').trim();
}

describe('scripts/dsh-watchlist.yaml', () => {
  it('parses strictly and matches the audited 230-row DSH inventory counts', () => {
    const watchlist = loadWatchlist(WATCHLIST_PATH);
    expect(watchlist.packages).toHaveLength(18);
    expect(watchlist.instructions).toHaveLength(18);
    expect(watchlist.skills).toHaveLength(23);
    expect(watchlist.templates).toHaveLength(8);
    expect(watchlist.hooks).toHaveLength(3);
    expect(watchlist.gate_modes).toHaveLength(24);
    expect(watchlist.check_ids).toHaveLength(108);
    expect(watchlist.workflows).toHaveLength(48);

    const trackedSkills = watchlist.skills.filter((s) => s.disposition === 'track');
    expect(trackedSkills).toHaveLength(19);
    for (const skill of trackedSkills) {
      const expectedSuffix = skill.upstream_name.replace(/^dsh-/, '');
      expect(skill.seed_name).toBe(`seed-${expectedSuffix}`);
    }
  });
});

describe('extractRelativeMarkdownLinks', () => {
  it('resolves repo-relative links and ignores external URLs and anchors', () => {
    const md = [
      'Read [tool design](../../../packages/preset/agent-preset/skills/dsh-doc/references/tool-design.md#top).',
      'Also [external](https://example.com/a) and [anchor](#local).',
    ].join('\n');
    const links = extractRelativeMarkdownLinks(md, '.agents/skills/agent-experience/SKILL.md');
    expect(links).toEqual(['packages/preset/agent-preset/skills/dsh-doc/references/tool-design.md']);
  });
});

describe('analyzeUpstreamDiff on synthetic Git history', () => {
  it('detects skill renames, transitive link body edits, and unmapped harness files', () => {
    const dir = mkdtempSync(join(tmpdir(), 'sync-dsh-synthetic-'));
    try {
      runGit(dir, ['init'], 'git init');
      writeTree(dir, {
        'AGENTS.md': '# Root\n',
        '.agents/skills/dsh-doc/SKILL.md': '# Doc writing v1\n',
        '.agents/skills/agent-experience/SKILL.md': '# Inline v1\n',
        'packages/preset/agent-preset/skills/dsh-doc/references/tool-design.md': '# Tool Design v1\n',
      });
      const baseSha = commitAll(dir, 'base');

      // Rename dsh-doc -> dsh-doc-writing, convert agent-experience to link pointer, add unmapped skill
      runGit(dir, ['mv', '.agents/skills/dsh-doc', '.agents/skills/dsh-doc-writing'], 'git mv skill');
      writeTree(dir, {
        '.agents/skills/agent-experience/SKILL.md':
          'See [tool-design](../../../packages/preset/agent-preset/skills/dsh-doc/references/tool-design.md).\n',
        'packages/preset/agent-preset/skills/dsh-doc/references/tool-design.md': '# Tool Design v2\n',
        '.agents/skills/dsh-brand-new/SKILL.md': '# New skill\n',
      });
      const headSha = commitAll(dir, 'head');

      const watchlist = loadWatchlist(WATCHLIST_PATH);
      const report = analyzeUpstreamDiff({ dshDir: dir, watchlist, fromSha: baseSha, toSha: headSha });

      expect(report.routedByPackage['docs/conventions']).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: 'renamed',
            previousPath: '.agents/skills/dsh-doc/SKILL.md',
            path: '.agents/skills/dsh-doc-writing/SKILL.md',
          }),
        ]),
      );

      expect(report.routedByPackage['engineering/agent-tools']).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: 'transitive-link-added',
            path: 'packages/preset/agent-preset/skills/dsh-doc/references/tool-design.md',
            linkedFrom: '.agents/skills/agent-experience/SKILL.md',
          }),
        ]),
      );

      expect(report.unmapped).toEqual([
        expect.objectContaining({
          kind: 'added',
          path: '.agents/skills/dsh-brand-new/SKILL.md',
        }),
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe.runIf(existsSync(join(LOCAL_DSH_DIR, '.git')))('live verification against local DSH checkout', () => {
  it('matches 100% of instructions, skills, templates, and workflows at baseline a27af8b272', () => {
    const watchlist = loadWatchlist(WATCHLIST_PATH);
    const result = verifyWatchlistAgainstDsh(LOCAL_DSH_DIR, watchlist);
    expect(result.issues).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it('catches dsh-doc rename, agent-experience transitive link, and dsh-public-content-check across fcc0ad46..a27af8b272', () => {
    const watchlist = loadWatchlist(WATCHLIST_PATH);
    const report = analyzeUpstreamDiff({
      dshDir: LOCAL_DSH_DIR,
      watchlist,
      fromSha: 'fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159',
      toSha: watchlist.baseline_sha,
    });

    const docsChanges = report.routedByPackage['docs/conventions'] ?? [];
    expect(docsChanges).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'renamed',
          previousPath: '.agents/skills/dsh-doc/SKILL.md',
          path: '.agents/skills/dsh-doc-writing/SKILL.md',
        }),
        expect.objectContaining({
          kind: 'added',
          path: '.agents/skills/dsh-public-content-check/SKILL.md',
        }),
      ]),
    );

    const agentToolsChanges = report.routedByPackage['engineering/agent-tools'] ?? [];
    expect(agentToolsChanges).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: 'packages/preset/agent-preset/skills/dsh-doc/references/tool-design.md',
          linkedFrom: '.agents/skills/agent-experience/SKILL.md',
        }),
      ]),
    );

    // Templates under dsh-doc-writing/templates/ route to their specific package, not docs/conventions
    const monorepoChanges = report.routedByPackage['monorepo/workspace'] ?? [];
    expect(monorepoChanges).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'renamed',
          previousPath: '.agents/skills/dsh-doc/templates/package-bundle.md',
          path: '.agents/skills/dsh-doc-writing/templates/package-bundle.md',
        }),
      ]),
    );

    // scripts/verify-typed-errors.ts routes to engineering/guidelines via check_id:typed-errors
    const guidelinesChanges = report.routedByPackage['engineering/guidelines'] ?? [];
    expect(guidelinesChanges).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: 'scripts/verify-typed-errors.ts',
          matchedRule: 'check_id:typed-errors',
        }),
      ]),
    );
  });

  it('rejects mode names substituted as check_ids, missing check_ids, and missing hook stages', () => {
    const watchlist = loadWatchlist(WATCHLIST_PATH);

    // Substituting mode name `ci-primary` for real check ID `typed-errors` must fail
    const modeAsId = {
      ...watchlist,
      check_ids: watchlist.check_ids.map((c) =>
        c.id === 'typed-errors' ? { ...c, id: 'ci-primary' } : c,
      ),
    };
    const modeRes = verifyWatchlistAgainstDsh(LOCAL_DSH_DIR, modeAsId);
    expect(modeRes.ok).toBe(false);
    expect(modeRes.issues.some((i) => i.includes('ci-primary'))).toBe(true);
    expect(modeRes.issues.some((i) => i.includes('typed-errors'))).toBe(true);

    // Dropping pre-push hook must fail bidirectional lefthook check
    const missingHook = {
      ...watchlist,
      hooks: watchlist.hooks.filter((h) => h.stage !== 'pre-push'),
    };
    const hookRes = verifyWatchlistAgainstDsh(LOCAL_DSH_DIR, missingHook);
    expect(hookRes.ok).toBe(false);
    expect(hookRes.issues.some((i) => i.includes('pre-push'))).toBe(true);
  });
});
