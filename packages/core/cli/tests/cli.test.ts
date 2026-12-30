import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runGit } from '../../../util/git/src/index.ts';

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

      // Host customizes local review rules, then runs upgrade -> preserved without conflict
      writeFileSync(join(dir, '.agents/local/review-rules.md'), '# Host Rules\n- Never return exit 0 on CLI parse error.\n');
      const upgRes = runBuiltCli(['upgrade', '--json'], dir);
      expect(upgRes.status).toBe(0);
      expect(readFileSync(join(dir, '.agents/local/review-rules.md'), 'utf8')).toContain('Never return exit 0');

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
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
