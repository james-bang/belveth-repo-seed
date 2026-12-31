import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_BUNDLES, ALL_PACKAGES } from '../../../bundle/default/src/index.ts';
import {
  checkDocOwnership,
  checkPackageLicenses,
  checkPackagePaths,
} from '../../../monorepo/workspace/src/index.ts';
import { checkPackedManifest } from '../../../release/packaging/src/index.ts';
import { probeHost } from '../../adoption/src/index.ts';
import { runGit } from '../../../util/git/src/index.ts';
import { parseFrontmatter } from '../../../util/markdown/src/index.ts';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const DIST_CLI = resolve(REPO_ROOT, 'dist/cli.js');

function runBuiltCli(args: readonly string[], cwd: string) {
  return spawnSync(process.execPath, [DIST_CLI, ...args], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

describe('@belveth/seed-core-cli end-to-end (built dist/cli.js)', () => {
  it('initializes, lints, doctors, upgrades, and runs change-scope on a single-package Python CLI repo', () => {
    expect(existsSync(DIST_CLI)).toBe(true);
    const dir = mkdtempSync(join(tmpdir(), 'seed-e2e-py-'));
    try {
      runGit(dir, ['init', '-b', 'main'], 'git init');
      mkdirSync(join(dir, 'docs/adr'), { recursive: true });
      mkdirSync(join(dir, 'tests'), { recursive: true });
      writeFileSync(join(dir, 'docs/adr/0001-cli-exit-codes.md'), '# ADR 0001\n');
      writeFileSync(
        join(dir, 'pyproject.toml'),
        '[project]\nname = "pytool"\n[project.scripts]\npytool = "pytool:main"\n[tool.ruff]\n[tool.pytest.ini_options]\n',
      );
      writeFileSync(join(dir, 'README.md'), '# pytool\n\nSee [ADR 0001](docs/adr/0001-cli-exit-codes.md).\n');
      runGit(dir, ['add', '-A'], 'git add');
      runGit(dir, ['-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-m', 'init'], 'commit');

      const initRes = runBuiltCli(['init', '--json'], dir);
      expect(initRes.status).toBe(0);

      // Verify zero node/pnpm noise, existing ADR reused, Claude symlink created, skills routed
      const agentsMd = readFileSync(join(dir, 'AGENTS.md'), 'utf8');
      expect(agentsMd).toContain('ruff check .');
      expect(agentsMd).toContain('pytest');
      expect(agentsMd).not.toContain('pnpm');
      expect(agentsMd).toContain('docs/adr');
      expect(agentsMd).toContain('seed-code-review');
      expect(agentsMd).toContain('seed-pre-push-checks');
      expect(existsSync(join(dir, '.agents/notes/README.md'))).toBe(false);
      expect(lstatSync(join(dir, 'CLAUDE.md')).isSymbolicLink()).toBe(true);

      // Lint passes cleanly
      const lintRes = runBuiltCli(['lint', '--json'], dir);
      expect(lintRes.status).toBe(0);
      const lintJson = JSON.parse(lintRes.stdout) as { status: string };
      expect(lintJson.status).toBe('passed');

      // Doctor passes (with warning only for unconfigured verify_entry)
      const docRes = runBuiltCli(['doctor', '--json'], dir);
      expect(docRes.status).toBe(0);
      const docJson = JSON.parse(docRes.stdout) as { ok: boolean; issues: Array<{ code: string }> };
      expect(docJson.ok).toBe(true);
      expect(docJson.issues.some((i) => i.code === 'UNCONFIGURED_COMMAND')).toBe(true);

      // No parallel .agents/local/ or .agents/references/ directories are created
      expect(existsSync(join(dir, '.agents/local'))).toBe(false);
      expect(existsSync(join(dir, '.agents/references'))).toBe(false);
      expect(existsSync(join(dir, '.agents/skills/seed-code-review/references/maintaining.md'))).toBe(true);

      // Host customizes standing rules outside the managed slot in AGENTS.md, then runs upgrade -> preserved without conflict
      writeFileSync(
        join(dir, 'AGENTS.md'),
        `${readFileSync(join(dir, 'AGENTS.md'), 'utf8')}\n## Host Rules\n- Never return exit 0 on CLI parse error.\n`,
      );
      const upgRes = runBuiltCli(['upgrade', '--json'], dir);
      expect(upgRes.status).toBe(0);
      expect(readFileSync(join(dir, 'AGENTS.md'), 'utf8')).toContain('Never return exit 0');

      // change-scope works against main
      const scopeRes = runBuiltCli(['change-scope', '--base', 'main'], dir);
      expect(scopeRes.status).toBe(0);
      const scopeJson = JSON.parse(scopeRes.stdout) as { untracked: string[] };
      expect(scopeJson.untracked).toContain('AGENTS.md');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('catches broken Markdown links on a Rust crate via real CLI exit code 1 and passes after fix', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-e2e-rs-'));
    try {
      mkdirSync(join(dir, 'src'), { recursive: true });
      writeFileSync(join(dir, 'Cargo.toml'), '[package]\nname = "rscli"\nversion = "0.1.0"\n');
      writeFileSync(join(dir, 'src/main.rs'), 'fn main() {}\n');
      writeFileSync(join(dir, 'README.md'), '# rscli\n\nBroken [guide](docs/missing.md).\n');

      const initRes = runBuiltCli(['init'], dir);
      expect(initRes.status).toBe(0);
      const agentsMd = readFileSync(join(dir, 'AGENTS.md'), 'utf8');
      expect(agentsMd).toContain('cargo clippy --all-targets');
      expect(agentsMd).toContain('cargo test');

      // Broken link -> exit code 1 with exact coordinates
      const failLint = runBuiltCli(['lint'], dir);
      expect(failLint.status).toBe(1);
      expect(failLint.stdout).toContain('README.md:3:8 markdown-links/broken');

      // Fix link -> exit code 0
      writeFileSync(join(dir, 'README.md'), '# rscli\n\nSee [entry](AGENTS.md).\n');
      const passLint = runBuiltCli(['lint'], dir);
      expect(passLint.status).toBe(0);
      expect(passLint.stdout).toContain('passed:');

      // lint . must scan files (not 0 files) and catch broken links
      writeFileSync(join(dir, 'README.md'), '# rscli\n\nBroken [guide](docs/missing.md).\n');
      const dotLint = runBuiltCli(['lint', '.'], dir);
      expect(dotLint.status).toBe(1);
      expect(dotLint.stdout).toContain('README.md:3:8 markdown-links/broken');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('runs cleanly when invoked through an npm-style .bin symlink', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-e2e-bin-'));
    try {
      const binDir = join(dir, 'node_modules/.bin');
      mkdirSync(binDir, { recursive: true });
      const binLink = join(binDir, 'repo-seed');
      symlinkSync(DIST_CLI, binLink);

      const ver = spawnSync(binLink, ['--version'], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      expect(ver.status).toBe(0);
      expect(ver.stdout.trim()).toMatch(/^\d+\.\d+\.\d+/);

      const workDir = join(dir, 'app');
      mkdirSync(workDir, { recursive: true });
      const initRes = spawnSync(binLink, ['init', '--packages', 'instructions/root'], {
        cwd: workDir,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      expect(initRes.status).toBe(0);
      expect(existsSync(join(workDir, 'AGENTS.md'))).toBe(true);
      // Single instructions/root install must NOT leave a dangling .claude/skills symlink
      expect(lstatSync(join(workDir, '.claude/skills'), { throwIfNoEntry: false })).toBeUndefined();
      const docRes = spawnSync(binLink, ['doctor'], { cwd: workDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      expect(docRes.status).toBe(0);

      // Repeated init with conflicting --packages must fail loudly (exit 2)
      const dupInit = spawnSync(binLink, ['init', '--packages', 'docs/conventions'], {
        cwd: workDir,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      expect(dupInit.status).toBe(2);
      expect(dupInit.stderr).toContain('repo-seed add');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('renders valid YAML frontmatter for every skill and zero broken links on partial package subsets', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-e2e-subset-'));
    try {
      // Check every rendered SKILL.md parses cleanly with parseFrontmatter
      const fullProfile = probeHost(dir, {
        bundles: ['default'],
        packages: ALL_PACKAGES.map((p) => p.id),
      });
      const enabledAll = new Set(fullProfile.packages);
      for (const pkg of ALL_PACKAGES) {
        for (const artifact of pkg.render({ repoRoot: dir, profile: fullProfile, enabledPackages: enabledAll })) {
          if (artifact.path.endsWith('/SKILL.md')) {
            const parsed = parseFrontmatter(artifact.content);
            expect(typeof parsed.data?.name).toBe('string');
            expect(typeof parsed.data?.description).toBe('string');
          }
        }
      }

      // Partial subset: engineering/review + docs/conventions only must pass markdown-links cleanly
      const initRes = runBuiltCli(['init', '--packages', 'docs/conventions,engineering/review'], dir);
      expect(initRes.status).toBe(0);
      const lintRes = runBuiltCli(['lint'], dir);
      expect(lintRes.status).toBe(0);

      // lint . must also scan dot-directories like .agents/skills/ even without a root README.md
      const skillPath = join(dir, '.agents/skills/seed-doc-writing/SKILL.md');
      writeFileSync(skillPath, `${readFileSync(skillPath, 'utf8')}\nBroken [gone](gone.md).\n`);
      const dotLint = runBuiltCli(['lint', '.'], dir);
      expect(dotLint.status).toBe(1);
      expect(dotLint.stdout).toContain('markdown-links/broken');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('ignores inherited GIT_DIR and GIT_WORK_TREE from another repo in change-scope', () => {
    const repoA = mkdtempSync(join(tmpdir(), 'seed-git-a-'));
    const repoB = mkdtempSync(join(tmpdir(), 'seed-git-b-'));
    try {
      for (const [dir, name] of [[repoA, 'a.txt'], [repoB, 'b.txt']] as const) {
        runGit(dir, ['init', '-b', 'main'], 'git init');
        writeFileSync(join(dir, name), `${name}\n`);
        runGit(dir, ['add', '-A'], 'git add');
        runGit(dir, ['-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-m', name], 'commit');
      }
      const shaB = runGit(repoB, ['rev-parse', 'HEAD'], 'head B').toString('utf8').trim();
      const res = spawnSync(process.execPath, [DIST_CLI, 'change-scope', '--base', 'HEAD'], {
        cwd: repoB,
        encoding: 'utf8',
        env: {
          ...process.env,
          GIT_DIR: join(repoA, '.git'),
          GIT_WORK_TREE: repoA,
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      expect(res.status).toBe(0);
      const parsed = JSON.parse(res.stdout) as { headSha: string };
      expect(parsed.headSha).toBe(shaB);
    } finally {
      rmSync(repoA, { recursive: true, force: true });
      rmSync(repoB, { recursive: true, force: true });
    }
  });

  it('runs repo-seed gates and repo-seed wire end-to-end via built dist/cli.js', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-e2e-gates-wire-'));
    try {
      runGit(dir, ['init', '-b', 'main'], 'git init');
      writeFileSync(
        join(dir, 'package.json'),
        JSON.stringify({
          name: 'demo-app',
          scripts: {
            lint: 'node -e "process.stdout.write(\'host-lint-pass\')"',
            test: 'node -e "process.stdout.write(\'host-test-pass\')"',
          },
        }),
      );
      writeFileSync(join(dir, 'README.md'), '# Demo\n');
      runGit(dir, ['add', '-A'], 'git add');
      runGit(dir, ['-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-m', 'init'], 'commit');

      expect(runBuiltCli(['init'], dir).status).toBe(0);
      runGit(dir, ['add', '-A'], 'git add adopted');
      runGit(dir, ['-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-m', 'adopt'], 'commit adopted');

      // gates --mode full runs built-in checks (7 total in default bundle) + host lint & test
      const gatesRes = runBuiltCli(['gates', '--mode', 'full', '--json'], dir);
      expect(gatesRes.status).toBe(0);
      const gatesJson = JSON.parse(gatesRes.stdout) as {
        status: string;
        steps: Array<{ id: string; status: string }>;
      };
      expect(gatesJson.status).toBe('passed');
      expect(gatesJson.steps.some((s) => s.id === 'doc-refs' && s.status === 'passed')).toBe(true);
      expect(gatesJson.steps.some((s) => s.id === 'doc-standard-tests' && s.status === 'passed')).toBe(true);
      expect(gatesJson.steps.some((s) => s.id === 'agent-note-format' && s.status === 'passed')).toBe(true);
      expect(gatesJson.steps.some((s) => s.id === 'host:lint' && s.status === 'passed')).toBe(true);
      expect(gatesJson.steps.some((s) => s.id === 'host:test_unit' && s.status === 'passed')).toBe(true);

      // wire hooks + ci creates lefthook.yml and .github/workflows/repo-seed.yml
      const wireRes = runBuiltCli(['wire', '--json'], dir);
      expect(wireRes.status).toBe(0);
      expect(existsSync(join(dir, 'lefthook.yml'))).toBe(true);
      expect(existsSync(join(dir, '.github/workflows/repo-seed.yml'))).toBe(true);

      // Re-running wire is clean and idempotent
      const wireAgain = runBuiltCli(['wire', '--json'], dir);
      expect(wireAgain.status).toBe(0);
      const wireJson = JSON.parse(wireAgain.stdout) as { plan: { operations: Array<{ action: string }> } };
      expect(wireJson.plan.operations.every((op) => op.action === 'preserve')).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('installs all 4 bundles and all 18 capability packages cleanly with zero broken links and all 19 skills valid', () => {
    expect(ALL_PACKAGES).toHaveLength(18);
    expect(ALL_BUNDLES).toHaveLength(4);
    const dir = mkdtempSync(join(tmpdir(), 'seed-e2e-all18-'));
    try {
      runGit(dir, ['init', '-b', 'main'], 'git init');
      writeFileSync(
        join(dir, 'package.json'),
        JSON.stringify({ name: 'all-bundles', license: 'MIT', files: ['dist/cli.js'], bin: { app: 'dist/cli.js' } }),
      );
      writeFileSync(join(dir, 'README.md'), '# All 18 packages\n');
      runGit(dir, ['add', '-A'], 'git add');
      runGit(dir, ['-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-m', 'init'], 'commit');

      const initRes = runBuiltCli(
        [
          'init',
          '--bundle',
          'default,monorepo,web,oss-release',
          '--packages',
          'memory/postmortem,docs/i18n,docs/site,engineering/agent-tools,engineering/persistence,verification/benchmarks,release/vendor',
        ],
        dir,
      );
      expect(initRes.status).toBe(0);

      // Verify oss-release enabled public_content -> seed-public-content-check installed
      expect(existsSync(join(dir, '.agents/skills/seed-public-content-check/SKILL.md'))).toBe(true);
      expect(existsSync(join(dir, '.agents/skills/seed-agent-experience/references/tool-design.md'))).toBe(true);
      expect(existsSync(join(dir, '.github/pull_request_template.md'))).toBe(true);

      // All built-in checks across all 18 packages pass with 0 findings
      const lintRes = runBuiltCli(['lint', '--json'], dir);
      expect(lintRes.status).toBe(0);
      const lintJson = JSON.parse(lintRes.stdout) as { status: string; results: Array<{ checkId: string }> };
      expect(lintJson.status).toBe('passed');
      expect(lintJson.results.length).toBeGreaterThanOrEqual(15);

      // Wire hooks & CI aggregates contributions across memory/notes, verification/gates, docs/i18n, release/vendor
      const wireRes = runBuiltCli(['wire'], dir);
      expect(wireRes.status).toBe(0);
      const lefthookText = readFileSync(join(dir, 'lefthook.yml'), 'utf8');
      expect(lefthookText).toContain('translation pairing');
      expect(lefthookText).toContain('vendor manifest guard');
      expect(lefthookText).toContain('repo-seed fast gates');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('dogfoods monorepo/workspace, release/packaging, and full repo-seed init + lint on belveth-repo-seed itself', () => {
    const profile = probeHost(REPO_ROOT, {
      bundles: ['default', 'monorepo', 'oss-release'],
      packages: ['monorepo/workspace', 'release/packaging'],
    });
    expect(checkPackagePaths({ repoRoot: REPO_ROOT, profile }).status).toBe('passed');
    expect(checkDocOwnership({ repoRoot: REPO_ROOT, profile }).status).toBe('passed');
    expect(checkPackageLicenses({ repoRoot: REPO_ROOT, profile }).status).toBe('passed');
    expect(checkPackedManifest({ repoRoot: REPO_ROOT, profile }).status).toBe('passed');

    // Run real init + lint against a clean working-tree copy of belveth-repo-seed itself -> 0 findings
    const copyDir = mkdtempSync(join(tmpdir(), 'seed-self-dogfood-'));
    try {
      const tracked = runGit(REPO_ROOT, ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], 'list repo files')
        .toString('utf8')
        .split('\0')
        .filter(Boolean);
      for (const rel of tracked) {
        const src = join(REPO_ROOT, rel);
        if (!existsSync(src)) continue;
        const stat = lstatSync(src);
        if (stat.isSymbolicLink() || !stat.isFile()) continue;
        const dst = join(copyDir, rel);
        mkdirSync(dirname(dst), { recursive: true });
        writeFileSync(dst, readFileSync(src));
      }

      const initRes = runBuiltCli(['init'], copyDir);
      expect(initRes.status).toBe(0);
      const lintRes = runBuiltCli(['lint', '--json'], copyDir);
      expect(lintRes.status).toBe(0);
      const lintJson = JSON.parse(lintRes.stdout) as { status: string };
      expect(lintJson.status).toBe('passed');
    } finally {
      rmSync(copyDir, { recursive: true, force: true });
    }
  });
});
